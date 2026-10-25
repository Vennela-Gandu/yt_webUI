import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformServer } from '@angular/common';
import { Title } from '@angular/platform-browser';

/** Shown beside a shared link when the page has no picture of its own. */
const SITE_SHARE_IMAGE = 'https://www.ytcreator.in/assets/Yt%20Creator%20Icon.png';

@Injectable({ providedIn: 'root' })
export class SeoService {

  constructor(
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: Object,
    private titleService: Title
  ) { }

  /**
   * Sets the page title — the text search results use as the headline and the
   * browser shows in the tab. Angular's Title service is used rather than
   * document.title so the value is present in the server-rendered HTML.
   */
  setTitle(title: string) {
    if (!title) return;
    this.titleService.setTitle(title);
  }

  /**
   * Publishes the description search engines read. Content pages feed this
   * from their short description, so it is written once and serves both the
   * listing card and the meta tag.
   */
  setMetaDescription(description: string) {
    if (!description) return;

    // Strip any markup the editor left in the summary — a meta description is
    // plain text, and tags would show up verbatim in search results. Line
    // breaks from a multi-paragraph summary are collapsed to spaces.
    const text = description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    if (!text) return;

    let tag = this.document.querySelector('meta[name="description"]');

    if (!tag) {
      tag = this.document.createElement('meta');
      tag.setAttribute('name', 'description');
      this.document.head.appendChild(tag);
    }

    tag.setAttribute('content', text);

    // The same text under a shared link.
    this.upsertMeta('property', 'og:description', text);
    this.upsertMeta('name', 'twitter:description', text);
  }

  /**
   * The title a social platform shows next to a shared link.
   *
   * Facebook, LinkedIn and WhatsApp read og:title when someone shares a URL —
   * their share dialogs accept no title of their own, so without this the post
   * appears as a bare link.
   */
  setShareTitle(title: string) {
    if (!title) return;

    const text = title.replace(/<[^>]*>/g, '').trim();
    if (!text) return;

    // og: uses the property attribute, twitter: uses name.
    this.upsertMeta('property', 'og:title', text);
    this.upsertMeta('name', 'twitter:title', text);
  }

  /**
   * Declares the single URL that represents this page.
   *
   * The site answers on both www and non-www, and any route can be reached
   * with a tracking or filter query string appended. To a crawler each of
   * those is a separate page, which splits the ranking signals for one piece
   * of content across duplicates; this tag names the one that counts.
   */
  setCanonical(url: string) {
    if (!url) return;

    let tag = this.document.querySelector('link[rel="canonical"]');

    if (!tag) {
      tag = this.document.createElement('link');
      tag.setAttribute('rel', 'canonical');
      this.document.head.appendChild(tag);
    }

    tag.setAttribute('href', url);

    // A shared link names the same URL, so shares of a tracking or filter
    // variant still count toward the page itself.
    this.upsertMeta('property', 'og:url', url);
  }

  /**
   * The keywords meta tag, for a page that lists search phrases
   * (PageMeta.keywords); removed on every other page, so it never carries
   * over on navigation. Google ignores this tag for ranking; some other
   * engines and SEO tools read it.
   */
  setKeywords(keywords: string) {
    if (keywords) {
      this.upsertMeta('name', 'keywords', keywords);
    } else {
      this.removeMeta('name', 'keywords');
    }
  }

  /**
   * What a shared link is: 'article' for a post or a guide, 'website' for
   * everything else.
   */
  setShareType(type: 'article' | 'website') {
    this.upsertMeta('property', 'og:type', type);
  }

  /**
   * The picture a platform shows beside a shared link.
   *
   * Passing null falls back to the site logo, which matters in a single-page
   * app: the head persists across navigation, so without resetting it the
   * previous article's image would stay attached to the next page shared.
   *
   * The URL must be absolute — a crawler has no page to resolve a relative
   * path against.
   */
  setShareImage(url: string | null) {
    if (!url) {
      this.upsertMeta('property', 'og:image', SITE_SHARE_IMAGE);
      this.upsertMeta('name', 'twitter:image', SITE_SHARE_IMAGE);
      // A plain card: a logo is not worth the wide large-image preview.
      this.upsertMeta('name', 'twitter:card', 'summary');
      return;
    }

    this.upsertMeta('property', 'og:image', url);
    this.upsertMeta('name', 'twitter:image', url);

    // Without this Twitter/X shows a thumbnail beside the text rather than
    // the wide preview the image is worth.
    this.upsertMeta('name', 'twitter:card', 'summary_large_image');
  }

  /**
   * The robots tag, written for every page so a noindex never carries over on
   * navigation.
   *
   * noindex keeps a page out of search results (a placeholder, a sign-up
   * form) while still letting crawlers follow its links. Every other page
   * allows a large image preview, which Google otherwise limits to a
   * thumbnail in results and Discover.
   */
  setNoIndex(noindex: boolean) {
    this.upsertMeta('name', 'robots',
      noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
  }

  private removeMeta(attr: string, key: string) {
    const tag = this.document.querySelector(`meta[${attr}="${key}"]`);
    if (tag) tag.remove();
  }

  private upsertMeta(attr: string, key: string, value: string) {
    let tag = this.document.querySelector(`meta[${attr}="${key}"]`);

    if (!tag) {
      tag = this.document.createElement('meta');
      tag.setAttribute(attr, key);
      this.document.head.appendChild(tag);
    }

    tag.setAttribute('content', value);
  }

  /**
   * Both at once — what every page needs on navigation.
   *
   * shareTitle is the bare topic title (no " | YT Creator" suffix), which is
   * what reads well beside a shared link. Defaults to the page title.
   */
  setPageMeta(title: string, description: string, shareTitle?: string) {
    this.setTitle(title);
    this.setMetaDescription(description);
    this.setShareTitle(shareTitle || title);
  }

  /** The page's current title, as set by setTitle or setPageMeta. */
  pageTitle(): string {
    return this.titleService.getTitle();
  }

  /** The page's current meta description. */
  pageDescription(): string {
    return this.document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  }

  /**
   * The page's JSON-LD, built with the functions in utils/schema.ts. Each
   * page publishes only its own entities; the full Organization and WebSite
   * are part of the home page's (homePageSchema).
   */
  setPageSchema(pageEntities: any[]) {
    this.setSchema(pageEntities);
  }

  setSchema(schema: any) {
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'schema-org';
    // Append a real text node child instead of setting `.text` — Angular's SSR DOM
    // doesn't serialize the `.text` property into the rendered HTML, which is why
    // the JSON-LD shows up after hydration but is missing from View Page Source.
    script.appendChild(this.document.createTextNode(JSON.stringify(schema)));

    // The old block is removed at the moment the new one goes in, not before
    // the deferral: removing it early let two calls in the same tick each
    // append a block, leaving the page with duplicate JSON-LD.
    // An empty list leaves the page with no JSON-LD block at all, rather
    // than an empty one.
    const isEmpty = Array.isArray(schema) && schema.length === 0;

    const replace = () => {
      this.document.getElementById('schema-org')?.remove();
      if (!isEmpty) {
        this.document.head.appendChild(script);
      }
    };

    if (isPlatformServer(this.platformId)) {
      replace();
    } else {
      // Defer past hydration so we don't fight Angular's DOM reconciliation.
      setTimeout(replace);
    }
  }
}
