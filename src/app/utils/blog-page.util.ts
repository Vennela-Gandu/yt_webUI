/**
 * Pages of the blog list live in the URL — /blog?page=2, /blog/youtube?page=3 —
 * so a crawler following a pagination link gets that page's posts in the
 * server-rendered HTML. The resolver, the blog page and the canonical tag all
 * read the number through here, so they always agree on which page is shown.
 */

/** The page number in a blog list URL. Missing or invalid is page 1. */
export function blogPageFrom(value: any): number {
  const page = parseInt(value, 10);
  return Number.isFinite(page) && page > 1 ? page : 1;
}

/**
 * The search term in a list URL (?q=youtube), trimmed; '' when there is none.
 * A search lives in the URL, like a page number, so paging through results,
 * Back, refresh and a shared link all keep it until it is cleared.
 */
export function searchTermFrom(value: any): string {
  return String(value ?? '').trim();
}

/** The search term a router URL carries, on any page; '' when none. */
export function searchTermOf(routerUrl: string): string {
  const query = (routerUrl || '').split('#')[0].split('?')[1];
  return searchTermFrom(new URLSearchParams(query || '').get('q'));
}

/**
 * One view of the blog list — a category (none for every post), a page and
 * a search — as a key. The resolver stamps its result with it, so the page
 * can tell whether the resolved list is the one it is about to show.
 */
export function blogViewKey(slug: string | undefined, page: number, search = ''): string {
  return `${slug || ''}|${page}|${search}`;
}

/** /blog or /blog/<category> — the paginated lists, not an article. */
export function isBlogListPath(path: string): boolean {
  return /^\/?blog(\/[^/]+)?\/?$/.test(path);
}

/**
 * The list page a router URL shows: its ?page number on a blog list, and 1
 * for every other page (where a ?page parameter means nothing).
 */
export function blogListPageOf(routerUrl: string): number {
  const [path, query] = (routerUrl || '').split('#')[0].split('?');
  return isBlogListPath(path)
    ? blogPageFrom(new URLSearchParams(query || '').get('page'))
    : 1;
}
