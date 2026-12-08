import { CommonEngine } from '@angular/ssr/node';
import express from 'express';
import { join } from 'path';
import { readdirSync } from 'fs';
import AppServerModule from './main.server';
import { RENDER_STATS, RenderStats } from './app/services/render-stats';

const app = express();

// Default to the Angular build output. In production (Plesk/cPanel) where the
// browser bundle is copied to `httpdocs/`, set BROWSER_DIST=httpdocs at runtime.
const distBrowser = join(process.cwd(), process.env['BROWSER_DIST'] || 'dist/Frontend/browser');
const distServer = join(process.cwd(), process.env['SERVER_DIST'] || 'dist/Frontend/server');

const engine = new CommonEngine();

// Sitemaps are built from live DB content by the API, so proxy them through on
// every request rather than shipping a build-time snapshot. Registered ahead of
// express.static so a stale sitemap*.xml in the bundle can never shadow it.
// NOTE: on the live host every request reaches this app (see plesk-web.config),
// so a stale sitemap*.xml in the browser folder could only win if this
// handler were registered after express.static.
const apiBase = process.env['API_BASE'] || 'https://api.ytcreator.in';

app.get(/^\/sitemap(-[a-z]+)?\.xml$/, async (req, res) => {
  try {
    // fetch() sends no User-Agent by default, which Cloudflare's bot protection
    // treats as suspicious and answers with 403. Identify ourselves explicitly.
    const upstream = await fetch(`${apiBase}${req.path}`, {
      headers: {
        'User-Agent': 'ytcreator-ssr/1.0',
        'Accept': 'application/xml'
      }
    });
    if (!upstream.ok) {
      // IIS replaces our error body with its own page, so the reason only ever
      // reaches us through the iisnode log — record enough to act on.
      const body = (await upstream.text()).slice(0, 300).replace(/\s+/g, ' ');
      console.error(`SITEMAP UPSTREAM ${upstream.status} for ${apiBase}${req.path} :: ${body}`);
      res.status(upstream.status).type('text/plain').send('Sitemap unavailable');
    } else {
      res.type('application/xml')
         .set('Cache-Control', 'public, max-age=3600')
         .send(await upstream.text());
    }
  } catch (err) {
    console.error(`SITEMAP ERROR: ${req.path}`, err);
    res.status(502).type('text/plain').send('Sitemap temporarily unavailable');
  }
});

// ✅ serve static
//
// This serves every JS, CSS and image file in production too: the Plesk host
// answers plain files with 404 when IIS serves them itself, so
// plesk-web.config sends every request here instead.
//
// Hashed bundles are immutable: a change produces a new filename. Everything
// else keeps its name when edited, so it gets a short life instead.
const IMMUTABLE = /-[A-Z0-9]{8}\.(?:js|css|mjs)$/;

const staticFiles = express.static(distBrowser, {
  index: false,
  setHeaders: (res, filePath) => {
    res.setHeader(
      'Cache-Control',
      IMMUTABLE.test(filePath)
        ? 'public, max-age=31536000, immutable'
        // Everything else keeps its name when its contents change, so it must
        // be revalidated rather than trusted for a day. A dev build emits
        // unhashed bundles and renames its lazy chunks every time: a cached
        // main.js then asks for a chunk that no longer exists, and the lazy
        // route it points at silently fails to load. ETags make the
        // revalidation a cheap 304.
        : 'public, no-cache'
    );
  }
});

// The production build links its bundles under BUNDLE_PATH (angular.json
// "deployUrl"), served from the same folder. During the December 2026 outage
// every bundle URL answered 404 with a month-long browser cache header, and
// files whose content did not change since (polyfills, the shared helper
// chunk) keep their name - so visitors from that week would load the cached
// 404 and the app would never start. A new path is a URL no browser has
// cached. Change it again if that ever needs repeating.
const BUNDLE_PATH = '/b2/';
app.use(BUNDLE_PATH, staticFiles);
app.use(staticFiles);

// 🔥 fix static routing manually
// app.get('/:file', (req, res, next) => {
//   res.sendFile(join(distBrowser, req.params.file), err => {
//     if (err) next();
//   });
// });


// Each section of the site is a lazily loaded module (app-routing.module.ts).
// The rendered page only links the code every page needs, so the browser
// would discover the section's module only after running that code — one more
// round trip before the page responds to taps. A modulepreload hint lets it
// fetch the module alongside the rest. Built with namedChunks, so the files
// are e.g. contentideas.module-M75BWO6A.js. A URL with no match (the home
// page, the standalone pages) gets no hint: their code is linked already.
const SECTION_MODULES: [RegExp, string][] = [
  [/^\/learninghub\/faqs(\/|\?|$)/, 'faqs.module'],
  [/^\/youtubeseo(\/|\?|$)/, 'ytseo.module'],
  [/^\/socialmedia(\/|\?|$)/, 'socialmedia.module'],
  [/^\/competitoranalysis(\/|\?|$)/, 'competitoranalysis.module'],
  [/^\/content-ideas(\/|\?|$)/, 'contentideas.module'],
  [/^\/learninghub(\/|\?|$)/, 'learninghub.module'],
  [/^\/equipment-detail(\/|\?|$)/, 'equipment-detail.module'],
  [/^\/equipment(\/|\?|$)/, 'equipment.module'],
  [/^\/analysis(\/|\?|$)/, 'analysis.module'],
  [/^\/blog(\/|\?|$)/, 'blog.module'],
];

const chunkFiles: string[] = (() => {
  try { return readdirSync(distBrowser).filter(f => f.endsWith('.js')); }
  catch { return []; }
})();

function sectionPreloads(url: string): string {
  // Every match, not just the first: /learninghub/faqs needs both the
  // Learning Hub module and the FAQ module inside it.
  return SECTION_MODULES.filter(([re]) => re.test(url)).map(([, name]) => name)
    .map(name => chunkFiles.find(f => f.startsWith(name + '-')))
    .filter((f): f is string => !!f)
    .map(f => `<link rel="modulepreload" href="${BUNDLE_PATH}${f}">`)
    .join('');
}

// Rendered pages are kept for a few minutes. Rendering waits on the API (about
// a second per page on the live host), and the HTML depends only on the URL:
// nothing here reads cookies or the request, and sign-in happens in the browser.
// So every visitor after the first gets the page without that wait, and a new
// post or guide shows up within RENDER_TTL_MS. Admin and sign-in pages are
// never cached, and nor is a render in which any API request failed: pages
// turn those into empty lists, which must not be served to everyone.
const RENDER_TTL_MS = 5 * 60 * 1000;
const RENDER_CACHE_MAX = 500;
const NO_CACHE = /^\/(admin|login|register)(\/|\?|$)/;
const rendered = new Map<string, { html: string; at: number }>();
const rendering = new Map<string, Promise<{ html: string; ok: boolean }>>();

async function renderPage(url: string): Promise<{ html: string; ok: boolean }> {
  const stats: RenderStats = { failedRequests: 0 };
  const html = await engine.render({
    bootstrap: AppServerModule,
    url,
    documentFilePath: join(distServer, 'index.server.html'),
    // Where the stylesheets the document links actually live. Without it the
    // engine resolves them against the server folder, fails to find them, and
    // silently skips inlining the critical CSS.
    publicPath: distBrowser,
    providers: [{ provide: RENDER_STATS, useValue: stats }],
  });
  const preloads = sectionPreloads(url);
  return {
    html: preloads ? html.replace('</head>', preloads + '</head>') : html,
    ok: stats.failedRequests === 0
  };
}

async function renderCached(url: string): Promise<string> {
  if (NO_CACHE.test(url)) return (await renderPage(url)).html;

  const hit = rendered.get(url);
  if (hit && Date.now() - hit.at < RENDER_TTL_MS) return hit.html;

  // Visitors arriving while a page renders share that one render.
  let pending = rendering.get(url);
  if (!pending) {
    pending = renderPage(url).finally(() => rendering.delete(url));
    rendering.set(url, pending);
  }
  const { html, ok } = await pending;

  if (ok) {
    // Oldest first: Map keeps insertion order, and a refresh re-inserts.
    rendered.delete(url);
    rendered.set(url, { html, at: Date.now() });
    if (rendered.size > RENDER_CACHE_MAX) {
      rendered.delete(rendered.keys().next().value!);
    }
  }
  return html;
}

// SSR
app.get('*', async (req, res) => {
  try {
    res.send(await renderCached(req.url));

  } catch (err) {
    console.error('SSR ERROR:', err);
    res.sendFile(join(distBrowser, 'index.csr.html'));
  }
});

const port = process.env["PORT"] || 3000;

app.listen(port, () => {
  console.log(`SSR running on http://localhost:${port}`);
});