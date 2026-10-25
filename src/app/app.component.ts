import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, DOCUMENT } from '@angular/common';
import { ContentResponse } from './models/content.model';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { SeoService } from './services/seo.service';
import { filter } from 'rxjs';
import { DEFAULT_PAGE_META, keywordsText, pageMetaFor } from './utils/page-meta';
import { AuthorService } from './services/author.service';
import { blogListPageOf, blogViewKey, searchTermOf } from './utils/blog-page.util';
import {
  SITE_URL, aboutPageSchema, articleSchema, authorPageUrl, blogSchema, breadcrumbSchema,
  contactPageSchema, faqSchema, homePageSchema, pageUrlFor,
  webApplicationSchema, webPageSchema
} from './utils/schema';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: false
})

export class AppComponent implements OnInit {

  constructor(private router: Router,
    private route: ActivatedRoute,
    private seo: SeoService,
    private authorService: AuthorService,
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document) { }

  ngOnInit() {
    // Handle initial route immediately (necessary for SSR to inject the title,
    // description and schema into the server-rendered HTML)
    this.applyPageMeta();
    this.handleRoute(this.route.root);

    // Also update them on client-side navigation
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        this.applyPageMeta();
        this.handleRoute(this.route.root);
      });

    // Browser only — GTM touches `window`, which does not exist during SSR.
    if (isPlatformBrowser(this.platformId)) {
      this.injectGTM();
    }
  }

  /**
   * Loads the GTM container, which is the single place tags are configured.
   *
   * GA4 is NOT loaded here as well: the container already carries the Google
   * tag for G-TECC7B1N4L, so injecting gtag.js directly fetched a second copy
   * of the same 161 KiB script and configured the property twice — duplicating
   * page views as well as the download.
   *
   * The container is fetched once the browser is idle. It is ~370 KB and
   * nothing on screen depends on it, so it has no business competing with the
   * page's own resources for bandwidth during first paint.
   */
  private injectGTM() {
    if (this.document.getElementById('gtm-script')) return;

    const dataLayerName = 'dataLayer';
    (window as any)[dataLayerName] = (window as any)[dataLayerName] || [];
    (window as any)[dataLayerName].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

    const load = () => {
      if (this.document.getElementById('gtm-script')) return;
      const script = this.document.createElement('script');
      script.id = 'gtm-script';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TBHBSX7F';
      this.document.head.appendChild(script);
    };

    // Wait for the page to finish loading before even looking for idle time.
    // requestIdleCallback alone can fire while the page is still rendering,
    // and on a mid-range phone the container is heavy enough to show up as a
    // long main-thread task competing with first paint.
    const whenIdle = () => {
      const idle = (window as any).requestIdleCallback;
      if (typeof idle === 'function') {
        // Cap the wait so the container still loads on a busy page.
        idle(load, { timeout: 4000 });
      } else {
        // Safari and older browsers have no idle callback; yield a tick.
        setTimeout(load, 1200);
      }
    };

    if (this.document.readyState === 'complete') {
      whenIdle();
    } else {
      window.addEventListener('load', whenIdle, { once: true });
    }
  }

  /**
   * Applies the page title and meta description for the route just navigated
   * to, then its JSON-LD. Pages built from a record (a post, an equipment
   * guide, an author) are not in the table and overwrite these with their own
   * once the record loads.
   */
  private applyPageMeta() {
    const meta = pageMetaFor(this.router.url) || DEFAULT_PAGE_META;

    // Routes marked meta: 'component' (a blog category) set their own title
    // and description, and can do so before this runs — the category list is
    // already cached by the route resolver — so setting them here would
    // overwrite the page's own.
    const data = this.deepestRoute().snapshot.data;
    if (data['meta'] !== 'component') {
      // Page 2 onwards of the blog list says so, so each page has its own title.
      const page = blogListPageOf(this.router.url);
      this.seo.setPageMeta(page > 1 ? `${meta.title} – Page ${page}` : meta.title,
        meta.description);
    }

    // A search result page (?q=) stays out of search engines, as Google asks
    // of a site's own search results; the pages it lists are indexed anyway.
    this.seo.setNoIndex(!!meta.noindex || !!searchTermOf(this.router.url));
    this.seo.setShareType(data['ogType'] || 'website');
    this.seo.setKeywords(keywordsText(meta.keywords));
    this.seo.setCanonical(this.canonicalUrl());

    // Cleared on every navigation so a previous article's picture is not
    // still attached when the next page is shared. An article page sets
    // its own once its record loads.
    this.seo.setShareImage(null);
  }

  /**
   * The absolute URL for the route just navigated to.
   *
   * Set here rather than per page because a canonical follows the route, not
   * the record a page loads — so the pages that publish their own title and
   * description (a post, an equipment guide, an author) need nothing extra.
   */
  private canonicalUrl(): string {
    return pageUrlFor(this.router.url);
  }

  /** The route that rendered the page, whose data describes it. */
  private deepestRoute(): ActivatedRoute {
    let route = this.route.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route;
  }

  /**
   * The JSON-LD for pages whose data the route provides.
   *
   * Routes marked schema: 'component' (the equipment list and guides, an author) load
   * their own record and publish their own JSON-LD with
   * SeoService.setPageSchema. They are skipped here: in the browser their
   * record can arrive from the server's transfer cache before this runs, and
   * setting the site-wide schema now would overwrite theirs.
   */
  handleRoute(current: ActivatedRoute) {

    if (current.firstChild) {
      this.handleRoute(current.firstChild);
      return;
    }

    const type = current.snapshot.data['schema'];
    if (type === 'component') return;

    // The resolved blog list, only when it is the view this URL shows: after
    // a page change in the browser the resolver does not run again, and the
    // route still holds the previous page's posts.
    const blogs = current.snapshot.data['blogs'];
    const currentBlogs = blogs?.view ===
      blogViewKey(current.snapshot.params['slug'], blogListPageOf(this.router.url),
        searchTermOf(this.router.url)) ? blogs : null;

    let pageEntities: any[] = [];

    // The page's own title and description, as the head shows them.
    const title = this.seo.pageTitle();
    const description = this.seo.pageDescription();

    switch (type) {
      case 'home':
        pageEntities = homePageSchema(title, this.canonicalUrl(), description);
        break;

      case 'about':
        pageEntities = aboutPageSchema(title, this.canonicalUrl(), description);
        break;

      case 'contact':
        pageEntities = contactPageSchema(title, this.canonicalUrl(), description);
        break;

      case 'bloglist':
        // Named after the page's own title, which a category page sets to
        // its category ("YouTube Articles & Guides").
        pageEntities = blogSchema(title, this.canonicalUrl(), description,
          currentBlogs?.posts || [], keywordsText(pageMetaFor(this.router.url)?.keywords));
        break;

      case 'tool':
        pageEntities = webApplicationSchema(current.snapshot.data['toolName'],
          this.canonicalUrl(), description, current.snapshot.data['toolCategory'],
          keywordsText(pageMetaFor(this.router.url)?.keywords));
        break;

      case 'post':
        const post = current.snapshot.data['post'];
        if (!post) break;

        pageEntities = [
          ...articleSchema(post, this.canonicalUrl(),
            post.authorName ? authorPageUrl(this.authorService.slugFor(post.authorName)) : null,
            // The categories the article shows in its byline.
            (post.categories || []).map((c: any) => c.name)),
          // The same trail the article shows above its title.
          ...breadcrumbSchema([
            { name: 'Home', url: SITE_URL },
            { name: 'Blog', url: `${SITE_URL}blog` },
            { name: post.title }
          ])
        ];
        break;

      case 'faq':
        // Resolver can return different shapes depending on implementation.
        const rawFaqs = current.snapshot.data['faqs'];
        let faqsArray: any[] = [];
        if (Array.isArray(rawFaqs)) {
          faqsArray = rawFaqs;
        } else if (rawFaqs && Array.isArray(rawFaqs.faqs)) {
          faqsArray = rawFaqs.faqs;
        } else if (rawFaqs && Array.isArray(rawFaqs.items)) {
          faqsArray = rawFaqs.items;
        }

        pageEntities = faqSchema(faqsArray);
        break;
    }

    if (type === 'faq') {
      // The FAQ section is an FAQPage and nothing else — not even the
      // site-wide Organization and WebSite, which every other page carries.
      // A category with no questions yet publishes nothing: an FAQPage
      // without questions is invalid, and the page is noindex below.
      this.seo.setSchema(pageEntities);
    } else {
      // Every other page — the home page, the legal and company pages, a
      // missing article — is a plain WebPage.
      if (!pageEntities.length) {
        pageEntities = webPageSchema(title, this.canonicalUrl(), description);
      }

      this.seo.setPageSchema(pageEntities);
    }

    // A listing that loaded and came back empty — a blog or FAQ category
    // with nothing in it yet — is a placeholder page: kept out of search
    // results until it has content. Set here, after applyPageMeta has
    // written this page's robots tag. A failed load is not treated as empty.
    const listing = currentBlogs || current.snapshot.data['faqs'];
    const rows = listing?.posts ?? listing?.faqs;
    if (listing && !listing.failed && Array.isArray(rows) && rows.length === 0) {
      this.seo.setNoIndex(true);
    }
  }

}
