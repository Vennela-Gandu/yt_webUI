import { SOCIAL_PROFILE_URLS } from './social-links';
import { toUtcDate } from './date.util';
import { shareImageFor } from './share-image';
import { toSlug } from './slug.util';
import { blogListPageOf } from './blog-page.util';

/**
 * Every JSON-LD block the site publishes is built here, so what search engines
 * are told about a page is defined in one place. One page type per page:
 *
 *   home                     WebPage + Organization + WebSite  (homePageSchema)
 *   about us                 AboutPage about the Organization  (aboutPageSchema)
 *   contact us               ContactPage                       (contactPageSchema)
 *   blog list + categories   Blog                              (blogSchema)
 *   blog post                Article                           (articleSchema)
 *   equipment list + cats    CollectionPage                    (equipmentListSchema)
 *   equipment guide          Product + Review                  (productReviewSchema)
 *   YouTube SEO, captions    WebApplication                    (webApplicationSchema)
 *   FAQ pages                FAQPage                           (faqSchema)
 *   author pages             ProfilePage                       (authorProfileSchema)
 *   everything else          WebPage                           (webPageSchema)
 *
 * The full Organization and WebSite are published on the home page only (and
 * the Organization again on About us). Everywhere else a publisher or parent
 * site is a short inline reference that names it, because search engines do
 * not follow an @id to an entity defined on another page.
 */

export const SITE_URL = 'https://www.ytcreator.in/';
const SITE_NAME = 'YT Creator';
const SITE_DESCRIPTION = 'AI-powered YouTube creator toolkit: SEO, content ideas, captions, analytics.';
const LOGO_URL = 'https://www.ytcreator.in/assets/Yt%20Creator%20Icon.webp';

/** The publisher, as referenced from any page. */
const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}#organization`,
  "name": SITE_NAME,
  "url": SITE_URL,
  "logo": { "@type": "ImageObject", "url": LOGO_URL }
};

/** The site a page belongs to, as referenced from any page. */
const WEBSITE = {
  "@type": "WebSite",
  "@id": `${SITE_URL}#website`,
  "name": SITE_NAME,
  "url": SITE_URL
};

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

/** The organization in full: who runs the site, its profiles and contact. */
function organizationEntity() {
  return {
    ...ORGANIZATION,
    // The brand's own profiles. Search engines use sameAs to tie these
    // accounts to this site as one entity — the same list the header and
    // footer icons link to.
    "sameAs": SOCIAL_PROFILE_URLS,
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer support",
      "url": `${SITE_URL}contactus`,
      // The address the site header shows; Google's Organization result
      // needs an email or a telephone.
      "email": "support@ytcreator.in",
      "availableLanguage": "English"
    }
  };
}

/**
 * The home page: a WebPage, with the Organization and the WebSite in full.
 *
 * The WebSite stays here although the page is listed as WebPage +
 * Organization: Google reads the site name it shows in results from the
 * WebSite on the home page.
 */
export function homePageSchema(name: string, pageUrl: string, description: string): any[] {
  return [
    { "@context": "https://schema.org", ...organizationEntity() },
    {
      "@context": "https://schema.org",
      ...WEBSITE,
      // The domain spelling, declared as an alternate so Google can tie it to
      // the name above rather than falling back to showing 'ytcreator.in'.
      "alternateName": "ytcreator.in",
      "description": SITE_DESCRIPTION,
      "inLanguage": "en",
      "publisher": ORGANIZATION
    },
    ...webPageSchema(name, pageUrl, description)
  ];
}

/** About us: an AboutPage whose subject is the organization, in full. */
export function aboutPageSchema(name: string, pageUrl: string, description: string): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": pageUrl,
    "url": pageUrl,
    "name": name,
    ...(description ? { "description": description } : {}),
    "isPartOf": WEBSITE,
    "mainEntity": organizationEntity()
  }];
}

/** Contact us. */
export function contactPageSchema(name: string, pageUrl: string, description: string): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": pageUrl,
    "url": pageUrl,
    "name": name,
    ...(description ? { "description": description } : {}),
    "isPartOf": WEBSITE,
    "publisher": ORGANIZATION
  }];
}

/**
 * A list page: a CollectionPage whose ItemList holds exactly the entries the
 * page shows, in the order it shows them.
 */
function collectionPageSchema(name: string, pageUrl: string, items: any[], keywords = ''): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": pageUrl,
    "url": pageUrl,
    "name": name,
    // The page's search phrases (PageMeta.keywords), when it lists any.
    ...(keywords ? { "keywords": keywords } : {}),
    "isPartOf": WEBSITE,
    "publisher": ORGANIZATION,
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": items.length,
      "itemListElement": items.map((item, i) => ({
        "@type": "ListItem",
        "position": i + 1,
        ...item
      }))
    }
  }];
}

/**
 * The blog list (all posts, or one category) as a Blog, listing the posts on
 * the page being shown — the same rows the route resolver hands the page, so
 * only posts a reader can see appear. schema.org's blogPost takes
 * BlogPosting, Article's blog-specific kind.
 */
export function blogSchema(name: string, pageUrl: string, description: string, posts: any[],
                           keywords = ''): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": pageUrl,
    "url": pageUrl,
    "name": name,
    ...(description ? { "description": description } : {}),
    // The page's search phrases (PageMeta.keywords), when it lists any.
    ...(keywords ? { "keywords": keywords } : {}),
    "isPartOf": WEBSITE,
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

/** The equipment list (all guides, or one category): a link to each guide shown. */
export function equipmentListSchema(name: string, pageUrl: string, guides: any[], keywords = ''): any[] {
  return collectionPageSchema(name, pageUrl, (guides || []).map(guide => ({
    "name": guide.title,
    "url": `${SITE_URL}equipment-detail/${toSlug(guide.title)}`
  })), keywords);
}

/**
 * An equipment guide: the Product it reviews, with the guide itself as the
 * Review. The product's name is the guide's title without its trailing
 * "Review" ("Sony A6700 Review" reviews the Sony A6700).
 *
 * reviewRating is the score the guide shows ("Our rating"), and is left out
 * while the guide is unrated rather than invented — search results show stars
 * only for a rated review.
 */
export function productReviewSchema(record: any, pageUrl: string, authorUrl: string | null): any[] {
  if (!record) return [];

  const published = toUtcDate(record.publishedDate)?.toISOString();
  const modified = toUtcDate(record.updatedDate)?.toISOString() || published;
  const image = shareImageFor(record, record.description);
  const rating = Number(record.rating);

  return [{
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${pageUrl}#product`,
    "name": String(record.title || '').replace(/\s+review\s*$/i, '').trim(),
    "description": record.shortDescription,
    ...(image ? { "image": [image] } : {}),
    "mainEntityOfPage": pageUrl,
    "review": {
      "@type": "Review",
      "@id": `${pageUrl}#review`,
      "name": record.title,
      "url": pageUrl,
      "author": record.authorName
        ? {
            "@type": "Person",
            "name": record.authorName,
            ...(authorUrl ? { "url": authorUrl } : {})
          }
        : ORGANIZATION,
      "publisher": ORGANIZATION,
      "datePublished": published,
      "dateModified": modified,
      ...(rating >= 1 && rating <= 5 ? {
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": rating,
          "bestRating": 5,
          "worstRating": 1
        }
      } : {})
    }
  }];
}

/**
 * A free tool that runs in the browser. The tools take no payment, so the
 * offer is free; there is no rating to publish.
 */
export function webApplicationSchema(name: string, pageUrl: string, description: string,
                                     category: string, keywords = ''): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${pageUrl}#app`,
    "name": name,
    "url": pageUrl,
    "description": description,
    "applicationCategory": category,
    "operatingSystem": "Any",
    "browserRequirements": "Requires JavaScript",
    "isAccessibleForFree": true,
    // The page's search phrases (PageMeta.keywords), when it lists any.
    ...(keywords ? { "keywords": keywords } : {}),
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
    "publisher": ORGANIZATION
  }];
}

/** Any other page: a plain WebPage with the title and description it shows. */
export function webPageSchema(name: string, pageUrl: string, description: string): any[] {
  return [{
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": pageUrl,
    "url": pageUrl,
    "name": name,
    ...(description ? { "description": description } : {}),
    "isPartOf": WEBSITE,
    "publisher": ORGANIZATION
  }];
}

/**
 * A blog post, as an Article.
 *
 * Built from the record as the API returns it — title, shortDescription, the
 * HTML body in description, featuredImage, authorName and the two dates.
 * sections are the category names the page shows (articleSection); passed in
 * rather than read off the record, so they are only ever ones a reader sees.
 */
export function articleSchema(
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
    "@type": "Article",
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
