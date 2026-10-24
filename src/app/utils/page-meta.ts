/**
 * Meta title and description per page.
 *
 * Keyed by route path (no leading slash, no trailing slash). AppComponent
 * applies the matching entry on every navigation, so this file is the single
 * place page titles and descriptions are edited.
 *
 * Pages built from content — a blog post, an equipment guide, an author —
 * are not listed here: they set their own title and description from the
 * record they load.
 */
export interface PageMeta {
  title: string;
  description: string;

  /**
   * Keeps the page out of search results. For placeholders that only say
   * "Coming Soon" — thin pages that count against the site with search
   * engines and AdSense — and forms with nothing to read. Remove the flag
   * once a page has real content.
   */
  noindex?: boolean;
}

/** Used for any route without its own entry, so a title never carries over. */
export const DEFAULT_PAGE_META: PageMeta = {
  title: 'YouTube Tools & Creator Resources | YT Creator',
  description:
    'YouTube tools, SEO resources, and creator guides to help you optimize ' +
    'videos, improve discoverability, and grow your channel with practical strategies.'
};

export const PAGE_META: { [path: string]: PageMeta } = {
  '': {
    // The site name on its own: it is what Google reads the home page title
    // as when working out the name to show above search results.
    title: 'YT Creator',
    description:
      'YouTube tools, SEO resources, and creator guides to help you optimize ' +
      'videos, improve discoverability, and grow your channel with practical strategies.'
  },

  'aboutus': {
    title: 'About YT Creator | YouTube Tools & Creator Resources',
    description:
      'Learn about YT Creator, an independent platform providing practical ' +
      'YouTube SEO tools, creator resources, content optimization guidance, ' +
      'and growth strategies.'
  },

  'youtubeseo': {
    title: 'YouTube SEO Tool & Video Optimization Guide | YT Creator',
    description:
      'Generate SEO-optimized YouTube titles, descriptions, tags, hashtags, ' +
      'and FAQs with our free YouTube SEO tool. Improve discoverability and ' +
      'reach more viewers.'
  },

  'socialmedia': {
    title: 'Social Media Growth Tools for Creators',
    description:
      'Free social media tools for creators, including caption, hashtag and bio ' +
      'generators. Create platform-specific content and improve your social media workflow.'
  },

  'socialmedia/captiongenerator': {
    title: 'Free Caption & Hashtag Generator for Social Media | YT Creator',
    description:
      'Generate captivating social media captions instantly with YTCreator. ' +
      'Save time, craft tone-matched posts, and boost engagement across all ' +
      'platforms for free.'
  },

  'learninghub': {
    title: 'YouTube Creator Learning Hub | Guides & Resources',
    description:
      'Explore practical guides for YouTube creators covering monetization, ' +
      'content creation, equipment, common YouTube issues, and creator growth strategies.'
  },

  'aboutus/editorial-policy': {
    title: 'Editorial & Publishing Policy | YT Creator',
    description:
      'How YT Creator researches, fact-checks, reviews and publishes: our ' +
      'editorial standards for articles, equipment reviews, creator tools, ' +
      'and our responsible AI policy.'
  },

  'equipment': {
    title: 'Best Creator Equipment for YouTube & Video Production',
    description:
      'We help creators and educators choose cameras, microphones, lighting, ' +
      'and production gear based on their content, budget, and practical needs.'
  },

  'learninghub/faqs': {
    title: 'Content Creator FAQs – YouTube, Social Media & Monetization',
    description:
      'Get answers to YouTube and social media questions covering monetization, ' +
      'SEO, views, copyright, policies, account issues, content creation, and creator growth.'
  },

  'blog': {
    title: 'YouTube & Creator Insights | YT Creator Blog',
    description:
      'Read practical YouTube and creator insights covering SEO, content ' +
      'strategy, video production, social media updates, creator tools, and ' +
      'platform changes.'
  },

  /* ---------------- TOOLS ---------------- */

  'socialmedia/trendingmusicfinder': {
    title: 'Trending Music Finder for Reels & Shorts | YT Creator',
    description:
      'Find trending songs and audio for Instagram Reels, YouTube Shorts and ' +
      'short-form videos, so your content rides what audiences are listening to now.'
  },

  'competitoranalysis': {
    title: 'Competitor Analysis Tool for YouTube, Instagram & LinkedIn',
    description:
      'Analyze the public performance of competitor YouTube channels, Instagram ' +
      'accounts and LinkedIn pages to benchmark your content and spot growth opportunities.'
  },

  'contentideas': {
    title: 'Content Ideas for YouTube & Instagram | YT Creator',
    description:
      'Discover high-performing content topics for YouTube, Instagram, Shorts and ' +
      'Reels, with idea generators and strategy suggestions for growing your channel.'
  },

  'contentideas/youtubecontentsuggestions': {
    title: 'YouTube Content Ideas Generator | YT Creator',
    description:
      'Get YouTube video ideas tailored to your niche and audience, so you always ' +
      'know what to film next and can plan a consistent upload schedule.'
  },

  'contentideas/instagramcontentsuggestions': {
    title: 'Instagram Content Ideas Generator | YT Creator',
    description:
      'Get Instagram post, carousel and Reel ideas for your niche, and plan ' +
      'content that keeps your audience engaged and your account growing.'
  },

  'contentideas/youtubestrategysuggestions': {
    title: 'YouTube Content Strategy Suggestions | YT Creator',
    description:
      'Content strategy suggestions for YouTube creators: plan video series, ' +
      'formats and upload cadence around your goals and your audience.'
  },

  'contentideas/shortvideossuggestions': {
    title: 'Shorts & Reels Ideas Generator | YT Creator',
    description:
      'Short-form video ideas for YouTube Shorts and Instagram Reels: quick, ' +
      'repeatable formats that fit your niche and are easy to film.'
  },

  'analysis': {
    title: 'Channel Analytics & Performance Analysis | YT Creator',
    description:
      'Analyze your own YouTube and social media channels with publicly available ' +
      'data: growth, engagement and performance insights in one place.'
  },

  'analysis/socialmediastats': {
    title: 'Social Media Statistics for Your Channels | YT Creator',
    description:
      'See followers, engagement and growth statistics for your social media ' +
      'accounts, and track how your channels perform over time.'
  },

  'analysis/youtubeanalysis': {
    title: 'YouTube Channel Analysis Tool | YT Creator',
    description:
      'Analyze a YouTube channel\'s public performance: subscribers, views and ' +
      'video-level insights to understand what is working and what to improve.'
  },

  /* ---------------- COMPANY & LEGAL ---------------- */

  'contactus': {
    title: 'Contact Us | YT Creator',
    description:
      'Get in touch with the YT Creator team with questions, feedback or ' +
      'partnership enquiries about our creator tools and guides.'
  },

  'privacy-policy': {
    title: 'Privacy Policy | YT Creator',
    description:
      'How YT Creator collects, uses and protects your personal information when ' +
      'you use our website, creator tools and services.'
  },

  'terms-conditions': {
    title: 'Terms & Conditions | YT Creator',
    description:
      'The terms and conditions that apply when you use the YT Creator website, ' +
      'creator tools and content.'
  },

  'cookiepolicy': {
    title: 'Cookie Policy | YT Creator',
    description:
      'How YT Creator uses cookies and similar technologies, including for ' +
      'analytics and advertising, and how you can manage your preferences.'
  },

  'disclaimer': {
    title: 'Disclaimer | YT Creator',
    description:
      'Important information about using YT Creator: the limits of our guides and ' +
      'tools, affiliate links, and third-party platforms.'
  },

  /* ---------------- NOT FOR SEARCH RESULTS ---------------- */

  'register': {
    title: 'Create Your Account | YT Creator',
    description: 'Create a free YT Creator account to use our creator tools.',
    noindex: true
  },

  // "Coming Soon" placeholders. Drop noindex once each page has real content.

  'socialmedia/socialmediabiogenerator': {
    title: 'Social Media Bio Generator | YT Creator',
    description:
      'Write a clear, on-brand bio for Instagram, YouTube, X and LinkedIn with ' +
      'the YT Creator bio generator.',
    noindex: true
  },

  'competitoranalysis/competitoranalysisyoutube': {
    title: 'YouTube Competitor Analysis | YT Creator',
    description:
      'Compare your YouTube channel with competitors: public views, subscribers ' +
      'and upload patterns.',
    noindex: true
  },

  'competitoranalysis/competitoranalysisinstagram': {
    title: 'Instagram Competitor Analysis | YT Creator',
    description:
      'Compare your Instagram account with competitors: public followers, ' +
      'engagement and posting patterns.',
    noindex: true
  },

  'competitoranalysis/competitoranalysislinkedin': {
    title: 'LinkedIn Competitor Analysis | YT Creator',
    description:
      'Compare your LinkedIn page with competitors: public followers, engagement ' +
      'and posting patterns.',
    noindex: true
  },

  'learninghub/monetization': {
    title: 'YouTube Monetization Guide | YT Creator',
    description:
      'How YouTube monetization works: Partner Program requirements, ad revenue, ' +
      'memberships and other ways creators earn.',
    noindex: true
  },

  'learninghub/community': {
    title: 'Creator Community | YT Creator',
    description:
      'Connect with other creators, share what is working and learn from the YT ' +
      'Creator community.',
    noindex: true
  },

  'learninghub/youtubeissues': {
    title: 'Common YouTube Issues & Fixes | YT Creator',
    description:
      'Fixes for common YouTube problems: upload errors, monetization issues, ' +
      'copyright claims and account problems.',
    noindex: true
  }
};

/**
 * Looks up the entry for a router URL. Query string and fragment are dropped,
 * and surrounding slashes trimmed, so "/blog?page=2" resolves to "blog".
 * Returns null when the page supplies its own meta (a post, a guide, an author).
 */
export function pageMetaFor(url: string): PageMeta | null {
  const path = (url || '')
    .split('?')[0]
    .split('#')[0]
    .replace(/^\/+|\/+$/g, '');

  return PAGE_META[path] || null;
}
