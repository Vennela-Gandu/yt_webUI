import { SOCIAL_PROFILE_URLS } from './social-links';
import { toUtcDate } from './date.util';
import { shareImageFor } from './share-image';
import { toSlug } from './slug.util';
import { blogListPageOf } from './blog-page.util';

/**
 * Every JSON-LD block the site publishes is built here, so what search engines
 * are told about a page is defined in one place.
 *
 * Each page gets the site-wide entities (siteBaseSchema) plus its own; the
 * pages call SeoService.setPageSchema with just their own part.
 */

export const SITE_URL = 'https://www.ytcreator.in/';
const SITE_NAME = 'YT Creator';
const SITE_DESCRIPTION = 'AI-powered YouTube creator toolkit: SEO, content ideas, captions, analytics.';
const LOGO_URL = 'https://www.ytcreator.in/assets/Yt%20Creator%20Icon.webp';

const ORGANIZATION = { "@id": `${SITE_URL}#organization` };

/**
 * The absolute URL for a router URL — the page's canonical address.
 *
 * Query strings and fragments are dropped: they select a view of a page — a
 * filter, a campaign tag — rather than a different page. The one exception is
 * ?page on a blog list: page 2 holds different posts, and Google asks for
 * each page of a paginated list to name itself, not page 1.
 */
export function pageUrlFor(routerUrl: string): string {
  const path = routerUrl.split('#')[0].split('?')[0];
  const page = blogListPageOf(routerUrl);
  // SITE_URL already ends in a slash, so the leading one is dropped here.
  return SITE_URL + path.replace(/^\/+/, '') + (page > 1 ? `?page=${page}` : '');
}

/** The author page a byline links to, from the slug AuthorService gives it. */
export function authorPageUrl(slug: string): string {
  return `${SITE_URL}author/${slug}`;
}

export function siteBaseSchema(): any[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE_URL}#organization`,
      "name": SITE_NAME,
      "url": SITE_URL,
      "logo": {
        "@type": "ImageObject",
        "url": LOGO_URL
      },
      // The brand's own profiles. Search engines use sameAs to tie these
      // accounts to this site as one entity — the same list the header and
      // footer icons link to.
      "sameAs": SOCIAL_PROFILE_URLS,
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "customer support",
        "url": `${SITE_URL}contactus`
        // TODO: add telephone or email here — Google's Organization rich result requires one of them.
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      "name": SITE_NAME,
      // The domain spelling, declared as an alternate so Google can tie it to
      // the name above rather than falling back to showing 'ytcreator.in'.
      "alternateName": "ytcreator.in",
      "url": SITE_URL,
      "description": SITE_DESCRIPTION,
      "inLanguage": "en",
      "publisher": ORGANIZATION,
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${SITE_URL}blog?search={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      }
    }
  ];
}

/**
 * The blog index, listing the posts on the page being shown — the same rows
 * the route resolver hands the page, so only posts a reader can see appear.
 */
export function blogListSchema(posts: any[]): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "YouTube Creator Blog",
    "url": `${SITE_URL}blog`,
    "description": "Latest YouTube tips, SEO strategies and content ideas",
    "publisher": ORGANIZATION,
    ...(posts?.length ? {
      "blogPost": posts.map(post => ({
        "@type": "BlogPosting",
        "headline": post.title,
        "url": `${SITE_URL}blog/${toSlug(post.title)}/${post.postID}`,
        ...(toUtcDate(post.publishedDate)
          ? { "datePublished": toUtcDate(post.publishedDate)!.toISOString() } : {}),
        ...(post.authorName ? { "author": { "@type": "Person", "name": post.authorName } } : {})
      }))
    } : {})
  }];
}

/**
 * One article: a blog post (BlogPosting) or an equipment guide (Article).
 *
 * Built from the record as the API returns it — title, shortDescription, the
 * HTML body in description, featuredImage, authorName and the two dates.
 * sections are the category names the page shows (articleSection); passed in
 * rather than read off the record, so they are only ever ones a reader sees.
 */
export function articleSchema(
  type: 'BlogPosting' | 'Article',
  record: any,
  pageUrl: string,
  authorUrl: string | null,
  sections: string[] = []
): any[] {
  if (!record) return [];

  // The API's dates carry no zone; toISOString marks them as UTC, so a
  // search engine cannot misread them as local time.
  const published = toUtcDate(record.publishedDate)?.toISOString();
  const modified = toUtcDate(record.updatedDate)?.toISOString() || published;

  const image = shareImageFor(record, record.description);

  return [{
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${pageUrl}#article`,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": pageUrl
    },
    "headline": record.title,
    "description": record.shortDescription,
    // Google shows an article as a rich result only when it has an image.
    ...(image ? { "image": [image] } : {}),
    "datePublished": published,
    // Reflect a later edit so search results can show the article as updated.
    "dateModified": modified,
    // The comma-separated keywords the editor entered for the article.
    ...(record.keywords ? { "keywords": String(record.keywords).trim() } : {}),
    ...(sections.length
      ? { "articleSection": sections.length === 1 ? sections[0] : sections } : {}),
    "author": record.authorName
      ? {
          "@type": "Person",
          "name": record.authorName,
          ...(authorUrl ? { "url": authorUrl } : {})
        }
      : ORGANIZATION,
    "publisher": ORGANIZATION
  }];
}

/**
 * A BreadcrumbList for the trail shown at the top of the page. Pass exactly
 * the crumbs the page displays: the last one is the page itself, so it
 * carries no link of its own.
 */
export function breadcrumbSchema(crumbs: { name: string; url?: string }[]): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "name": crumb.name,
      ...(crumb.url ? { "item": crumb.url } : {})
    }))
  }];
}

/** An author's page: a ProfilePage about one Person. */
export function authorProfileSchema(author: any, pageUrl: string): any[] {
  if (!author) return [];

  // Only the author's own profiles; blank fields are left out.
  const sameAs = [author.youtubeUrl, author.instagramUrl, author.linkedinUrl, author.xUrl]
    .filter((url: string) => !!url);

  return [{
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": pageUrl,
    "url": pageUrl,
    "mainEntity": {
      "@type": "Person",
      "@id": `${pageUrl}#person`,
      "name": author.name,
      "url": pageUrl,
      ...(author.role ? { "jobTitle": author.role } : {}),
      ...(author.bio ? { "description": author.bio } : {}),
      ...(author.photoUrl ? { "image": author.photoUrl } : {}),
      ...(sameAs.length ? { "sameAs": sameAs } : {}),
      "worksFor": ORGANIZATION
    }
  }];
}

export function faqSchema(faqs: any[]): any[] {
  if (!faqs || faqs.length === 0) return [];

  return [{
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.answer
      }
    }))
  }];
}
