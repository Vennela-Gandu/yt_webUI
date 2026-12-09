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

// Retired and malformed URLs.
//
// When duplicate articles are merged, the old URL answers 301 to the kept one
// (or 410 when the page is gone for good) instead of an empty page with status
// 200. The rows live in the database (yt_webAPI Data/Sql/UrlRedirect.sql) and
// come from GET /api/redirects, which also lists each published post's title
// and the blog categories. With those, three more kinds of URL are corrected:
//   - /blog/<old-title>/<id>: an article is loaded by its ID, so any title
//     renders it, and the canonical follows the URL. Each would be a duplicate
//     page; they move to the article's current URL.
//   - /blog/<id>: an old link format, which rendered as an unknown category
//     listing every post. It moves to the article.
//   - /blog/<anything else that is not a category>: the same unknown-category
//     page, reached through truncated links (/blog/youtube-automatic-?page=3).
//     It moves to the one article whose URL starts that way, else to /blog.
const REDIRECTS_TTL_MS = 5 * 60 * 1000;

interface RedirectRule { to: string | null; status: number; }
interface RedirectTable {
  exact: Map<string, RedirectRule>;
  byPostId: Map<number, RedirectRule>;
  postSlugs: Map<number, string>;
  categories: Set<string>;
}

let redirectTable: RedirectTable | null = null;
let redirectsLoadedAt = 0;
let redirectsLoading: Promise<void> | null = null;

const BLOG_ARTICLE = /^\/blog\/([^/]+)\/(\d+)$/;
const BLOG_SEGMENT = /^\/blog\/([^/]+)$/;

async function loadRedirects(): Promise<void> {
  try {
    const res = await fetch(`${apiBase}/api/redirects`, {
      headers: { 'User-Agent': 'ytcreator-ssr/1.0', 'Accept': 'application/json' },
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();

    const exact = new Map<string, RedirectRule>();
    const byPostId = new Map<number, RedirectRule>();
    for (const r of body.redirects ?? []) {
      const rule = { to: r.toUrl ?? null, status: r.statusCode };
      const from = String(r.fromPath).toLowerCase();
      exact.set(from, rule);
      // A row for one URL of an article applies to every URL with its ID,
      // unless it points at that same ID (a title change, handled below).
      const m = from.match(BLOG_ARTICLE);
      if (m && !(rule.to && rule.to.endsWith('/' + m[2]))) byPostId.set(+m[2], rule);
    }
    redirectTable = {
      exact,
      byPostId,
      postSlugs: new Map((body.posts ?? []).map((p: any) => [p.postID, toSlug(p.title)])),
      categories: new Set(['trending', ...(body.blogCategories ?? []).map((n: string) => toSlug(n))])
    };
    redirectsLoadedAt = Date.now();
  } catch (err) {
    // Keep serving with the last table (or none): a slow API must not take
    // pages down with it.
    console.error('REDIRECTS LOAD FAILED:', err);
    redirectsLoadedAt = Date.now() - REDIRECTS_TTL_MS + 30_000;
  }
}

function redirectsReady(): Promise<void> {
  if (Date.now() - redirectsLoadedAt < REDIRECTS_TTL_MS) return Promise.resolve();
  redirectsLoading ??= loadRedirects().finally(() => { redirectsLoading = null; });
  // Only the very first request waits; later ones use the table they have
  // while it refreshes.
  return redirectTable ? Promise.resolve() : redirectsLoading;
}

/** Where a URL should go instead, or null to serve it as it is. */
function resolveRedirect(path: string, t: RedirectTable): RedirectRule | null {
  const hit = t.exact.get(path);
  if (hit) return hit;

  let m = path.match(BLOG_ARTICLE);
  if (m) {
    const id = +m[2];
    const rule = t.byPostId.get(id);
    if (rule) return rule;
    const slug = t.postSlugs.get(id);
    return slug && slug !== m[1] ? { to: `/blog/${slug}/${id}`, status: 301 } : null;
  }

  m = path.match(BLOG_SEGMENT);
  if (m && !t.categories.has(m[1])) {
    const seg = m[1];
    if (/^\d+$/.test(seg)) {
      const id = +seg;
      const slug = t.postSlugs.get(id);
      return t.byPostId.get(id)
        ?? { to: slug ? `/blog/${slug}/${id}` : '/blog', status: 301 };
    }
    const matches = seg.length >= 8
      ? [...t.postSlugs].filter(([, s]) => s.startsWith(seg))
      : [];
    return {
      to: matches.length === 1 ? `/blog/${matches[0][1]}/${matches[0][0]}` : '/blog',
      status: 301
    };
  }
  return null;
}

function toSlug(text: string): string {
  // Same as src/app/utils/slug.util.ts, which builds the links.
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

app.use(async (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.startsWith(BUNDLE_PATH)) return next();
  try {
    await redirectsReady();
    if (!redirectTable) return next();

    let path = req.path.toLowerCase();
    try { path = decodeURIComponent(path); } catch { /* keep it encoded */ }
    if (path.length > 1) path = path.replace(/\/+$/, '');

    const rule = resolveRedirect(path, redirectTable);
    if (!rule) return next();

    if (rule.status === 301 && rule.to) {
      // The query is dropped: on these URLs it is ?page= junk or a tracking
      // tag, and keeping ?page would land on a page of a list.
      return res.redirect(301, rule.to);
    }
    // 410: the page is gone for good. Still a proper page for a visitor who
    // follows an old link (the article shows as not found).
    res.status(410).send((await renderPage(req.url)).html);
  } catch (err) {
    console.error('REDIRECT ERROR:', req.path, err);
    next();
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
const rendered = new Map<string, { html: string; status: number; at: number }>();
const rendering = new Map<string, Promise<{ html: string; ok: boolean; status: number }>>();

async function renderPage(url: string): Promise<{ html: string; ok: boolean; status: number }> {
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
    ok: stats.failedRequests === 0,
    // 404 when the page found nothing to show (an unknown URL, a missing
    // article or guide): see NotFoundStatus.
    status: stats.status ?? 200
  };
}

async function renderCached(url: string): Promise<{ html: string; status: number }> {
  if (NO_CACHE.test(url)) return renderPage(url);

  const hit = rendered.get(url);
  if (hit && Date.now() - hit.at < RENDER_TTL_MS) return hit;

  // Visitors arriving while a page renders share that one render.
  let pending = rendering.get(url);
  if (!pending) {
    pending = renderPage(url).finally(() => rendering.delete(url));
    rendering.set(url, pending);
  }
  const { html, ok, status } = await pending;

  if (ok) {
    // Oldest first: Map keeps insertion order, and a refresh re-inserts.
    rendered.delete(url);
    rendered.set(url, { html, status, at: Date.now() });
    if (rendered.size > RENDER_CACHE_MAX) {
      rendered.delete(rendered.keys().next().value!);
    }
  }
  return { html, status };
}

// SSR
app.get('*', async (req, res) => {
  try {
    const page = await renderCached(req.url);
    res.status(page.status).send(page.html);

  } catch (err) {
    console.error('SSR ERROR:', err);
    res.sendFile(join(distBrowser, 'index.csr.html'));
  }
});

const port = process.env["PORT"] || 3000;

app.listen(port, () => {
  console.log(`SSR running on http://localhost:${port}`);
});