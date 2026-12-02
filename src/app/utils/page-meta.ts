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

  /**
   * Search phrases the page targets. Published only as metadata — the
   * <meta name="keywords"> tag and the page's JSON-LD — never as text on the
   * page: hidden text would be keyword stuffing under Google's spam
   * policies. Google ignores the keywords tag for ranking; what ranks is
   * these phrases appearing naturally in the visible copy.
   */
  keywords?: string[];
}

/**
 * The keywords as one comma-separated value, each phrase once (compared
 * without regard to case), in the order given.
 */
export function keywordsText(keywords: string[] | undefined): string {
  const seen = new Set<string>();
  return (keywords || [])
    .map(k => k.trim())
    .filter(k => k && !seen.has(k.toLowerCase()) && seen.add(k.toLowerCase()))
    .join(', ');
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
      'reach more viewers.',
    keywords: [
      // The tool overall
      'YouTube SEO tool', 'YouTube video optimization tool', 'Free YouTube SEO tool',
      'YouTube SEO tools online', 'YouTube video SEO tool', 'YouTube keyword research tool',
      'YouTube SEO optimizer', 'YouTube video ranking tool', 'YouTube content optimization tool',
      'YouTube channel SEO tools', 'YouTube search optimization tool', 'YouTube metadata generator',
      'YouTube video optimization software', 'Free YouTube video SEO tool online',
      'Best free YouTube SEO tools for creators', 'Optimize YouTube videos for search',
      // Titles
      'YouTube Title Generator', 'YouTube Video Title Generator', 'Free YouTube Title Generator',
      'YouTube SEO Title Generator', 'AI YouTube Title Generator', 'YouTube Clickable Title Generator',
      'YouTube Headline Generator', 'YouTube Title Ideas Generator',
      'Best title generator for YouTube videos', 'Generate SEO friendly YouTube titles',
      'YouTube title generator for more views', 'Catchy YouTube title generator for creators',
      'YouTube Shorts title generator', 'YouTube title ideas for any niche',
      // Descriptions
      'YouTube Description Generator', 'YouTube Video Description Generator',
      'Free YouTube Description Generator', 'AI YouTube Description Generator',
      'YouTube SEO Description Generator', 'YouTube Description Maker', 'Video Description Generator',
      'YouTube Video Description Writer', 'Generate SEO optimized YouTube descriptions',
      'YouTube description generator with keywords', 'YouTube Shorts description generator',
      'YouTube description generator for more views', 'YouTube description generator from video title',
      'Free AI video description writer for YouTube',
      // FAQs
      'YouTube FAQ Generator', 'YouTube Video FAQ Generator', 'FAQ Generator for YouTube Videos',
      'YouTube FAQ Question Generator', 'AI FAQ Generator for Videos', 'YouTube Questions Generator',
      'Generate FAQs from Video Topics', 'Generate frequently asked questions for YouTube videos',
      'YouTube video questions and answers generator', 'AI question generator for YouTube content',
      'Generate audience questions for YouTube videos', 'YouTube FAQ generator for educational videos',
      'Video topic FAQ generator',
      // Hashtags
      'YouTube Hashtag Generator', 'YouTube Video Hashtag Generator', 'Free YouTube Hashtag Generator',
      'AI YouTube Hashtag Generator', 'YouTube Trending Hashtags Generator', 'YouTube Hashtags Finder',
      'Video Hashtag Generator', 'YouTube Shorts Hashtag Generator', 'Generate hashtags for YouTube videos',
      'Best hashtags for YouTube Shorts', 'YouTube hashtag generator by topic',
      'Relevant hashtags for YouTube videos', 'YouTube gaming hashtags generator',
      'YouTube video hashtags for more reach',
      // Keywords
      'YouTube Keyword Generator', 'YouTube Video Keywords Generator', 'Free YouTube Keyword Generator',
      'YouTube SEO Keyword Tool', 'YouTube Keyword Research Tool', 'YouTube Keywords Finder',
      'YouTube Related Keywords Generator', 'YouTube Search Keyword Tool',
      'Generate keywords for YouTube videos', 'YouTube keyword generator for video topics',
      'Find the best keywords for YouTube videos', 'YouTube long-tail keyword generator',
      'YouTube keyword ideas for small channels', 'YouTube video keywords generator free online',
      // Tags
      'YouTube Tag Generator', 'YouTube Video Tag Generator', 'Free YouTube Tag Generator',
      'AI YouTube Tag Generator', 'YouTube SEO Tags Generator', 'YouTube Tags Maker',
      'Video Tags Generator', 'YouTube Tags Finder', 'Generate tags for YouTube videos',
      'YouTube video tag generator from title', 'Best tags for YouTube videos',
      'YouTube tags generator by keyword', 'YouTube Shorts tags generator',
      'Relevant tags for YouTube videos', 'Tags Generator', 'Free Video Tags Generator',
      'AI Tags Generator', 'SEO Tags Generator', 'YouTube SEO Tags Tool',
      'YouTube Metadata Tags Generator', 'Video Keyword and Tags Generator',
      'YouTube Tags Generator Online', 'YouTube Tags Generator for Beginners',
      'YouTube Tags Generator by Topic', 'YouTube Tags Generator for Gaming',
      'YouTube Tags Generator for Vlogs', 'YouTube Tags Generator for Educational Videos',
      'YouTube Shorts Tags Generator Free'
    ]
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
      'platforms for free.',
    keywords: [
      // Social media captions in general
      'Social Media Caption Generator', 'Free Social Media Caption Generator',
      'AI Social Media Caption Generator', 'Social Media Post Caption Generator',
      'Social Media Caption Maker', 'Social Media Caption Writer', 'Social Media Content Generator',
      'AI Caption Generator', 'Free AI Caption Generator', 'Caption Generator Online',
      'Social Media Captions Generator', 'Social Media Post Generator',
      'Social Media Content Writing Tool', 'Best Social Media Caption Generator',
      'Social Media Marketing Caption Generator', 'Social Media Caption Ideas',
      'Generate Captions for Social Media', 'Social Media Caption Generator for Businesses',
      'Social Media Caption Generator for Creators', 'Social Media Caption Generator for Influencers',
      // Instagram
      'Instagram Caption Generator', 'Free Instagram Caption Generator', 'AI Instagram Caption Generator',
      'Instagram Post Caption Generator', 'Instagram Captions Generator', 'Instagram Caption Maker',
      'Instagram Caption Writer', 'Instagram Post Caption Generator Free', 'Best Instagram Caption Generator',
      'Instagram Caption Ideas Generator', 'Instagram Photo Caption Generator',
      'Instagram Reel Caption Generator', 'Instagram Reels Caption Generator',
      'Instagram Story Caption Generator', 'Instagram Bio and Caption Generator',
      'Instagram Caption Generator with Hashtags', 'Instagram Caption Generator with Emojis',
      'Instagram Caption Generator for Selfies', 'Instagram Caption Generator for Girls',
      'Instagram Caption Generator for Boys', 'Instagram Caption Generator for Business',
      'Instagram Caption Generator for Influencers', 'Instagram Caption Generator for Creators',
      'Instagram Caption Generator for Products', 'Instagram Caption Generator for Travel',
      'Instagram Caption Generator for Fashion', 'Instagram Caption Generator for Food',
      'Instagram Caption Generator for Fitness', 'Instagram Caption Generator for Couples',
      'Instagram Caption Generator for Friends', 'Instagram Caption Generator for Festivals',
      'Instagram Caption Generator for Engagement', 'Instagram Caption Generator for More Engagement',
      'Instagram Captions for Reels', 'Instagram Post Caption Ideas', 'Instagram Photo Caption Ideas',
      'Instagram Creative Caption Generator', 'Instagram Trending Caption Generator',
      'Instagram Short Caption Generator', 'Instagram Funny Caption Generator',
      'Instagram Aesthetic Caption Generator', 'Instagram Attitude Caption Generator',
      'Instagram Love Caption Generator', 'Instagram Motivational Caption Generator',
      'Instagram Business Caption Generator', 'Instagram Marketing Caption Generator',
      'Instagram Caption Generator Online Free', 'Generate Instagram Captions with AI',
      'Automatic Instagram Caption Generator', 'Instagram Caption Generator from Image',
      'Instagram Caption Generator by Topic', 'Instagram Caption Generator with Keywords',
      'Instagram Caption Generator for Any Niche', 'Instagram Captions for Social Media Marketing',
      'Instagram Hashtag and Caption Generator', 'Instagram Content Ideas and Caption Generator',
      'Instagram Post Description Generator', 'Instagram Engagement Caption Generator',
      'Instagram Viral Caption Ideas', 'Instagram Caption Generator Tool',
      'Free Online Instagram Caption Maker', 'Best AI Instagram Caption Writer',
      'Social Media Caption Generator for Instagram',
      // Other platforms
      'Facebook Caption Generator', 'Free Facebook Caption Generator', 'AI Facebook Caption Generator',
      'LinkedIn Caption Generator', 'LinkedIn Post Caption Generator', 'Twitter Caption Generator',
      'X Post Caption Generator', 'TikTok Caption Generator', 'Pinterest Caption Generator',
      'YouTube Community Post Caption Generator', 'WhatsApp Status Caption Generator',
      'Threads Caption Generator', 'Multi-Platform Social Media Caption Generator',
      'All-in-One Social Media Caption Generator',
      // By style, audience and occasion
      'Social Media Caption Generator with Hashtags', 'Social Media Caption Generator with Emojis',
      'Social Media Caption Generator by Topic', 'Social Media Caption Generator for Small Businesses',
      'Social Media Caption Generator for Personal Branding', 'Social Media Caption Generator for E-commerce',
      'Social Media Caption Generator for Marketing Campaigns',
      'Social Media Caption Generator for Product Promotion', 'Social Media Caption Generator for Engagement',
      'Social Media Caption Generator for Reels', 'Social Media Caption Generator for Photos',
      'Social Media Caption Generator for Videos', 'Social Media Caption Generator for Special Occasions',
      'Social Media Caption Generator for Festivals', 'Social Media Caption Generator for Events',
      'Social Media Caption Generator Free Online', 'Generate Social Media Captions with AI',
      'Best AI Social Media Caption Writer', 'Social Media Post Ideas and Caption Generator',
      'Social Media Caption Generator for Content Creators', 'Social Media Caption Generator for Influencers',
      'Social Media Caption Generator for Brands', 'Social Media Caption Generator for Every Platform'
    ]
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
      'and production gear based on their content, budget, and practical needs.',
    keywords: [
      // Camera equipment
      'Camera Equipment', 'Camera Equipment Reviews', 'Best Camera Equipment', 'Camera Equipment Buying Guide',
      'Camera Gear Reviews', 'Camera Gear Recommendations', 'Camera Gear for Content Creators',
      'Camera Equipment for Beginners', 'Professional Camera Equipment', 'Affordable Camera Equipment',
      'Budget Camera Gear', 'Best Cameras for Content Creators', 'Camera Reviews', 'Latest Camera Reviews',
      'Digital Camera Reviews', 'DSLR Camera Reviews', 'Mirrorless Camera Reviews',
      'Professional Camera Reviews', 'Best Camera for Video Recording', 'Best Camera for YouTube Videos',
      'Best Camera for Vlogging', 'Best Camera for YouTube Creators', 'Best Camera for Beginners',
      'Best Budget Camera for Video', 'Best 4K Video Cameras', 'Best 8K Video Cameras',
      'Best Cameras for Filmmaking', 'Best Cameras for Live Streaming', 'Best Cameras for Podcasting',
      'Best Cameras for Photography and Video', 'Camera Comparison and Reviews', 'Camera Buying Guide',
      'Camera Features and Specifications', 'Latest Camera Technology', 'New Camera Releases',
      'Camera Launch Updates', 'Camera Firmware Updates', 'Camera Accessories Reviews', 'Camera Lens Reviews',
      'Best Camera Lenses for Video', 'Camera Tripod Reviews', 'Camera Gimbal Reviews',
      'Camera Stabilizer Reviews', 'Camera Microphone Reviews', 'Camera Battery Reviews',
      'Camera Monitor Reviews', 'Camera Cage Reviews', 'Camera Rig Reviews',
      'Best Camera Accessories for Creators', 'Sony Camera Reviews', 'Canon Camera Reviews',
      'Nikon Camera Reviews', 'Fujifilm Camera Reviews', 'Panasonic Camera Reviews',
      'Blackmagic Camera Reviews', 'DJI Camera Reviews', 'GoPro Camera Reviews', 'Action Camera Reviews',
      'Compact Camera Reviews', 'Cinema Camera Reviews', 'Webcam Reviews', 'PTZ Camera Reviews',
      // Audio equipment
      'Audio Equipment', 'Audio Equipment Reviews', 'Best Audio Equipment', 'Audio Gear Reviews',
      'Professional Audio Equipment', 'Audio Equipment for Content Creators', 'Audio Equipment for Beginners',
      'Budget Audio Equipment', 'Affordable Audio Gear', 'Best Audio Gear for YouTube',
      'Audio Recording Equipment Reviews', 'Audio Recording Gear', 'Best Audio Recording Equipment',
      'Studio Audio Equipment', 'Home Studio Audio Equipment', 'Podcast Audio Equipment',
      'Audio Equipment Buying Guide', 'Audio Equipment Comparison', 'Latest Audio Equipment Reviews',
      'New Audio Equipment Releases', 'Audio Technology Updates', 'Microphone Reviews',
      'Best Microphones for YouTube', 'Best Microphones for Content Creators',
      'Best Microphones for Podcasting', 'Best Microphones for Streaming', 'Best Budget Microphones',
      'USB Microphone Reviews', 'XLR Microphone Reviews', 'Wireless Microphone Reviews',
      'Lavalier Microphone Reviews', 'Shotgun Microphone Reviews', 'Condenser Microphone Reviews',
      'Dynamic Microphone Reviews', 'Podcast Microphone Reviews', 'Studio Microphone Reviews',
      'Camera Microphone Reviews', 'Audio Interface Reviews', 'Best Audio Interfaces for Recording',
      'Mixer Reviews', 'Audio Mixer Reviews', 'Best Mixers for Podcasting', 'Headphone Reviews',
      'Studio Headphone Reviews', 'Monitoring Headphone Reviews', 'Studio Monitor Speaker Reviews',
      'Portable Recorder Reviews', 'Digital Audio Recorder Reviews', 'Wireless Audio System Reviews',
      'Sound Recorder Reviews', 'Audio Accessories Reviews', 'Audio Equipment for Home Recording',
      'Best Audio Equipment for Beginners',
      // Lighting equipment
      'Lighting Equipment', 'Lighting Equipment Reviews', 'Best Lighting Equipment', 'Lighting Gear Reviews',
      'Lighting Equipment for Content Creators', 'Lighting Equipment for YouTube',
      'Lighting Equipment for Beginners', 'Professional Lighting Equipment', 'Budget Lighting Equipment',
      'Affordable Lighting Gear', 'Video Lighting Equipment Reviews', 'Photography Lighting Equipment Reviews',
      'Studio Lighting Equipment Reviews', 'Best Lighting for YouTube Videos', 'Best Lighting for Video Recording',
      'Best Lighting for Vlogging', 'Best Lighting for Streaming', 'Best Lighting for Podcasting',
      'Best Lighting for Home Studio', 'LED Video Light Reviews', 'Ring Light Reviews',
      'Best Ring Lights for Content Creators', 'Softbox Lighting Reviews', 'Studio Light Reviews',
      'RGB Lighting Reviews', 'COB LED Light Reviews', 'Key Light Reviews', 'Fill Light Reviews',
      'Backlight Reviews', 'Portable Video Light Reviews', 'Photography Light Reviews',
      'Lighting Kits for YouTube', 'Best Budget Video Lights', 'Lighting Equipment Buying Guide',
      'Lighting Equipment Comparison', 'New Lighting Equipment Releases', 'Latest Lighting Technology',
      'Lighting Accessories Reviews', 'Three-Point Lighting Equipment', 'Best Lights for Product Photography',
      'Best Lights for Online Meetings',
      // Content creator equipment
      'Content Creator Equipment', 'Best Equipment for Content Creators', 'Content Creator Gear',
      'Content Creation Equipment Reviews', 'Content Creator Equipment Reviews', 'Content Creator Setup',
      'Best Content Creator Setup', 'Content Creation Gear for Beginners',
      'Essential Equipment for Content Creators', 'Content Creator Tools and Equipment',
      'Professional Content Creator Equipment', 'Budget Equipment for Content Creators',
      'Affordable Content Creation Gear', 'Best Gear for YouTube Creators', 'YouTube Creator Equipment',
      'YouTube Studio Equipment', 'YouTube Video Recording Equipment', 'YouTube Vlogging Equipment',
      'Equipment for YouTube Beginners', 'Content Creator Starter Kit', 'Content Creator Equipment Buying Guide',
      'Content Creator Gear Reviews', 'Content Creator Equipment Comparison',
      'Best Cameras and Microphones for Creators', 'Best Lighting and Audio Equipment for Creators',
      'Home Content Creation Studio Setup', 'Professional Video Recording Setup', 'Content Creator Desk Setup',
      'Podcast Creator Equipment', 'Streaming Creator Equipment', 'Live Streaming Equipment Reviews',
      'Video Production Equipment', 'Video Production Gear Reviews', 'Video Recording Equipment',
      'Video Recording Equipment Reviews', 'Filmmaking Equipment Reviews', 'Video Editing Hardware Reviews',
      'Best Equipment for Video Production', 'Video Creator Accessories', 'Digital Creator Equipment',
      'Influencer Equipment Reviews', 'Social Media Creator Equipment', 'Equipment for Instagram Creators',
      'Equipment for YouTube Shorts Creators', 'Equipment for Video Podcasts',
      'Best Equipment for Online Content Creation',
      // Video cameras
      'Video Cameras', 'Best Video Cameras', 'Video Camera Reviews', 'Best Video Camera Reviews',
      'Professional Video Cameras', 'Digital Video Cameras', 'Best Digital Video Cameras',
      'Video Cameras for Content Creators', 'Best Video Cameras for Content Creators',
      'Video Cameras for YouTube', 'Best Video Cameras for YouTube', 'Video Cameras for Vlogging',
      'Best Video Cameras for Vlogging', 'Video Cameras for Beginners', 'Best Budget Video Cameras',
      'Affordable Video Cameras', '4K Video Cameras', 'Best 4K Video Cameras', '8K Video Cameras',
      'Cinema Video Cameras', 'Professional Cinema Cameras', 'Mirrorless Video Cameras', 'DSLR Video Cameras',
      'Compact Video Cameras', 'Portable Video Cameras', 'Action Video Cameras', 'Sports Video Cameras',
      'Streaming Video Cameras', 'Live Streaming Cameras', 'Podcast Video Cameras',
      'Video Cameras for Filmmaking', 'Video Cameras for Interviews', 'Video Cameras for Events',
      'Video Cameras for Weddings', 'Video Cameras for Travel', 'Video Cameras for Product Reviews',
      'Video Camera Comparison', 'Video Camera Buying Guide', 'Video Camera Features and Specifications',
      'Latest Video Camera Releases', 'New Video Camera Launches', 'Video Camera Technology Updates',
      'Video Camera Accessories Reviews', 'Best Video Cameras Under Budget',
      'Best Video Cameras for Small Creators', 'Best Video Cameras for Home Studios',
      'Best Video Cameras for Professional Filmmaking', 'Best Video Cameras for Online Courses',
      'Webcam and Video Camera Reviews',
      // Studio equipment
      'Studio Equipment', 'Studio Equipment Reviews', 'Best Studio Equipment', 'Professional Studio Equipment',
      'Home Studio Equipment', 'Home Studio Equipment Reviews', 'Video Studio Equipment',
      'Audio Studio Equipment', 'Photography Studio Equipment', 'Content Creator Studio Equipment',
      'YouTube Studio Equipment Reviews', 'Podcast Studio Equipment', 'Streaming Studio Equipment',
      'Recording Studio Equipment', 'Studio Equipment for Beginners', 'Budget Studio Equipment',
      'Affordable Studio Equipment', 'Best Equipment for Home Studio Setup', 'Professional Video Studio Setup',
      'Home Recording Studio Setup', 'Content Creator Studio Setup', 'Studio Equipment Buying Guide',
      'Studio Equipment Comparison', 'Latest Studio Equipment Reviews', 'Studio Equipment for YouTube Creators',
      'Studio Equipment for Podcasters', 'Studio Equipment for Video Production', 'Studio Microphone Reviews',
      'Studio Monitor Reviews', 'Studio Headphone Reviews', 'Studio Lighting Reviews', 'Studio Camera Reviews',
      'Studio Mixer Reviews', 'Studio Audio Interface Reviews', 'Studio Acoustic Treatment Reviews',
      'Studio Soundproofing Equipment Reviews', 'Studio Furniture Reviews', 'Studio Desk Reviews',
      'Studio Monitor Speaker Reviews', 'Studio Equipment Accessories', 'Best Home Studio Gear',
      'Best Podcast Studio Equipment', 'Best Video Recording Studio Equipment',
      'Best Photography Studio Equipment', 'Best Streaming Studio Setup', 'Best Budget Home Studio Equipment',
      'Essential Studio Equipment for Content Creators', 'Professional Recording Studio Gear',
      'Digital Studio Equipment Reviews', 'Studio Technology Updates', 'New Studio Equipment Releases',
      'Best Equipment for a Small Studio', 'Complete Home Studio Equipment Guide',
      // Across all equipment
      'Camera Audio Lighting Equipment Reviews', 'Content Creator Equipment Buying Guide',
      'Camera Gear Comparison', 'Audio Gear Comparison', 'Lighting Gear Comparison',
      'Best Video Production Gear', 'Latest Creator Equipment Reviews', 'Content Creator Equipment News',
      'New Camera and Audio Gear Releases', 'Camera and Studio Equipment Recommendations',
      'Best Gear for Digital Content Creators'
    ]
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
      'platform changes.',
    keywords: [
      // Creators and digital content
      'Content Creator Updates', 'Latest Content Creator Updates', 'Content Creator News',
      'Latest Content Creator News', 'Content Creator Industry Updates', 'Content Creator Trends',
      'Content Creation Updates', 'Content Creation News', 'Digital Content Updates',
      'Latest Digital Content Updates', 'Digital Content News', 'Digital Content Trends',
      'Digital Media Updates', 'Digital Media News', 'Online Content Creation Updates',
      'Creator Economy Updates', 'Creator Economy News', 'Creator Economy Trends',
      'Content Marketing Updates', 'Content Marketing News', 'Content Strategy Updates',
      'Content Creator Platform Updates', 'Content Creator Tools Updates', 'New Tools for Content Creators',
      'Content Creator Feature Updates', 'Content Creator Monetization Updates',
      'Content Creator Tips and Updates', 'Latest Updates for Digital Creators',
      'Digital Creator News Today', 'Digital Creator Platform News', 'Digital Creator Tools and Features',
      // YouTube
      'YouTube Updates', 'Latest YouTube Updates', 'YouTube News', 'Latest YouTube News',
      'YouTube Platform Updates', 'YouTube Feature Updates', 'YouTube New Features',
      'YouTube Algorithm Updates', 'YouTube Policy Updates', 'YouTube Monetization Updates',
      'YouTube Creator Updates', 'YouTube Creator News', 'YouTube Shorts Updates',
      'YouTube Shorts New Features', 'YouTube Studio Updates', 'YouTube Studio New Features',
      'YouTube Live Updates', 'YouTube Live Streaming Updates', 'YouTube Partner Program Updates',
      'YouTube SEO Updates', 'YouTube Content Policy Updates', 'YouTube Community Guidelines Updates',
      'YouTube AI Features Updates', 'YouTube New Tools for Creators', 'YouTube Trending News',
      'YouTube Updates Today', 'YouTube Latest Features and Changes',
      // Social media
      'Social Media Updates', 'Latest Social Media Updates', 'Social Media News',
      'Latest Social Media News', 'Social Media Platform Updates', 'Social Media Feature Updates',
      'Social Media Trends', 'Social Media Algorithm Updates', 'Social Media Marketing Updates',
      'Social Media Marketing News', 'Social Media New Features', 'Social Media Policy Updates',
      'Social Media Monetization Updates', 'Social Media Creator Updates', 'Social Media Tools Updates',
      'Social Media App Updates', 'Social Media Industry News', 'Social Media Updates Today',
      'Latest Social Media Features', 'Social Media Platform News',
      // Meta
      'Meta Updates', 'Latest Meta Updates', 'Meta News', 'Meta Platform Updates', 'Meta New Features',
      'Meta AI Updates', 'Meta AI News', 'Meta Creator Updates', 'Meta Business Updates',
      'Meta Advertising Updates', 'Meta Ads Updates', 'Meta Monetization Updates', 'Meta Policy Updates',
      'Meta Platforms News', 'Meta Verified Updates', 'Meta Business Suite Updates',
      'Meta Creator Studio Updates', 'Meta AI Features', 'Meta Latest Features and Changes',
      // Instagram
      'Instagram Updates', 'Latest Instagram Updates', 'Instagram News', 'Latest Instagram News',
      'Instagram New Features', 'Instagram Feature Updates', 'Instagram Algorithm Updates',
      'Instagram Reels Updates', 'Instagram Reels New Features', 'Instagram Stories Updates',
      'Instagram Story Features', 'Instagram Creator Updates', 'Instagram Monetization Updates',
      'Instagram SEO Updates', 'Instagram Hashtag Updates', 'Instagram Notes Updates',
      'Instagram DM Updates', 'Instagram Messaging Updates', 'Instagram Broadcast Channels Updates',
      'Instagram AI Features', 'Instagram Business Updates', 'Instagram Ads Updates',
      'Instagram Policy Updates', 'Instagram App Updates', 'Instagram Updates Today',
      'Instagram Latest Features and Changes',
      // Content planning
      'Content Planner', 'Content Planning Tool', 'Social Media Content Planner', 'Free Content Planner',
      'Online Content Planner', 'Content Calendar Planner', 'Social Media Content Calendar',
      'Content Calendar Generator', 'Social Media Calendar Generator', 'Content Planning Tool for Creators',
      'Content Planner for Content Creators', 'Digital Content Planner', 'Content Marketing Planner',
      'Content Strategy Planner', 'Monthly Content Planner', 'Weekly Content Planner',
      'Daily Content Planner', 'Instagram Content Planner', 'YouTube Content Planner',
      'LinkedIn Content Planner', 'Facebook Content Planner', 'Social Media Post Planner',
      'Social Media Scheduling Planner', 'Content Ideas Planner', 'Content Creation Calendar',
      'Content Publishing Planner', 'Content Campaign Planner', 'Content Planner for Small Businesses',
      'Content Planner for Influencers', 'Content Planner for Digital Creators',
      'Content Planner for Social Media Marketing', 'AI Content Planner',
      'Free Social Media Content Calendar', 'Content Planning Ideas for Creators',
      // LinkedIn
      'LinkedIn Updates', 'Latest LinkedIn Updates', 'LinkedIn News', 'Latest LinkedIn News',
      'LinkedIn Platform Updates', 'LinkedIn New Features', 'LinkedIn Feature Updates',
      'LinkedIn Algorithm Updates', 'LinkedIn Creator Updates', 'LinkedIn Newsletter Updates',
      'LinkedIn Video Updates', 'LinkedIn Company Page Updates', 'LinkedIn Business Updates',
      'LinkedIn Marketing Updates', 'LinkedIn Ads Updates', 'LinkedIn AI Features',
      'LinkedIn Profile Updates', 'LinkedIn Policy Updates',
      // LinkedIn Learning
      'LinkedIn Learning Updates', 'LinkedIn Learning Features', 'LinkedIn Learning New Features',
      'LinkedIn Learning Platform Updates', 'LinkedIn Learning News', 'LinkedIn Learning Courses Updates',
      'LinkedIn Learning AI Features', 'LinkedIn Learning Tools Updates', 'LinkedIn Learning Product Updates',
      'LinkedIn Learning New Courses', 'LinkedIn Learning Skills Updates', 'LinkedIn Learning for Professionals',
      'LinkedIn Learning Content Updates', 'LinkedIn Learning Certification Updates',
      'LinkedIn Learning Career Development Updates', 'LinkedIn Learning Training Updates',
      'LinkedIn Learning Latest Features', 'LinkedIn Learning Announcements',
      'LinkedIn Learning Updates for Creators', 'LinkedIn Learning Updates for Businesses',
      // Creator education and platform news
      'Latest Features for Content Creators', 'Latest Digital Content Trends',
      'Latest Creator Platform Features', 'Social Media Learning Features', 'Social Media Education Updates',
      'Creator Education Updates', 'Digital Learning Platform Updates', 'Content Creator Learning Resources',
      'Content Creation Tutorials and Updates', 'Social Media Tips and Tutorials',
      'YouTube Creator Education Updates', 'Instagram Creator Education Updates',
      'Meta Creator Learning Resources', 'LinkedIn Learning Resources', 'Content Creator Tools and Tutorials',
      'Latest Social Media Tools and Features', 'Digital Creator Tips and Trends',
      'Online Creator Platform News', 'Social Media Product Updates', 'Creator Platform Announcements',
      'Digital Content Industry News', 'Social Media Innovation Updates',
      'Latest Updates for Influencers and Creators'
    ]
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

  'content-ideas': {
    title: 'Content Ideas for YouTube & Instagram Creators | YT Creator',
    description:
      'Research-based content ideas for YouTube videos, Instagram posts, Shorts and ' +
      'Reels, based on what creators in your country and niche publish.'
  },

  'content-ideas/youtube-content-suggestions': {
    title: 'YouTube Content Ideas for Your Niche | YT Creator',
    description:
      'Discover the YouTube content comparable channels in your country and niche ' +
      'are publishing, with source links and new ideas for your channel.'
  },

  'content-ideas/instagram-content-suggestions': {
    title: 'Instagram Content Ideas: Reels, Carousels & Posts | YT Creator',
    description:
      'Researched Instagram Reel, long-form video, carousel and post ideas for your niche, country ' +
      'and language, each with a hook, structure and the sources behind it.'
  },

  'content-ideas/shorts-reels-strategy': {
    title: 'YouTube Shorts & Instagram Reels Ideas | YT Creator',
    description:
      'Short-form video ideas based on Shorts and Reels in your niche and language: ' +
      'hooks, structure and editing approach, mostly under a minute.'
  },

  'content-ideas/niche-content-ideas': {
    title: 'Content Ideas for Niche Creators | YT Creator',
    description:
      'Researched content ideas for your niche in any format or length, from tutorials ' +
      'and explainers to interviews, live sessions and documentaries.'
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
