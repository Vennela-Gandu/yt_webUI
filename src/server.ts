import { CommonEngine } from '@angular/ssr/node';
import express from 'express';
import { join } from 'path';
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
// NOTE: IIS serves real files straight off disk (see plesk-web.config), so any
// sitemap*.xml left in httpdocs would win before this handler is ever reached.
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
// In production IIS serves these files straight off disk (see
// plesk-web.config) and this never runs — but it must agree with that config
// so local runs and any request IIS does hand over behave the same way.
//
// Hashed bundles are immutable: a change produces a new filename. Everything
// else keeps its name when edited, so it gets a short life instead.
const IMMUTABLE = /-[A-Z0-9]{8}\.(?:js|css|mjs)$/;

app.use(express.static(distBrowser, {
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
}));

// 🔥 fix static routing manually
// app.get('/:file', (req, res, next) => {
//   res.sendFile(join(distBrowser, req.params.file), err => {
//     if (err) next();
//   });
// });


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
  return { html, ok: stats.failedRequests === 0 };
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