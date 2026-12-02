import { ContentToolKey } from '../models/content-ideas.model';

/** ISO 3166-1 alpha-2 codes; names come from Intl.DisplayNames. */
const COUNTRY_CODES =
  'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD ' +
  'CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR ' +
  'IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM ' +
  'NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI ' +
  'SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW';

export interface CountryOption { code: string; name: string; }

/** Countries sorted by name, with India and the US first (the site's main audiences). */
export function countryOptions(): CountryOption[] {
  let names: Intl.DisplayNames | null = null;
  try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { names = null; }
  const all = COUNTRY_CODES.split(' ').map(code => ({ code, name: names?.of(code) || code }));
  all.sort((a, b) => a.name.localeCompare(b.name));
  const top = ['IN', 'US'];
  return [...top.map(c => all.find(x => x.code === c)!).filter(Boolean), ...all.filter(x => !top.includes(x.code))];
}

export const YOUTUBE_CATEGORIES = [
  'Education', 'Technology', 'Gaming', 'Entertainment', 'News & Politics', 'Finance', 'Fitness & Health', 'Lifestyle',
  'Business', 'Science', 'Food & Cooking', 'Travel', 'Music', 'Comedy', 'Sports', 'Beauty & Fashion', 'Autos & Vehicles',
  'Howto & Style', 'Film & Animation', 'Pets & Animals', 'Parenting', 'Spirituality', 'Nonprofits & Activism', 'Other'
];

export const LANGUAGES = [
  'English', 'Hindi', 'Hinglish', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi',
  'Odia', 'Urdu', 'Spanish', 'Portuguese', 'French', 'German', 'Arabic', 'Indonesian', 'Japanese', 'Korean', 'Russian',
  'Turkish', 'Italian', 'Vietnamese', 'Thai', 'Filipino'
];

export const INSTAGRAM_FORMATS = [
  'Reels', 'Long-form videos', 'Carousels', 'Single-image posts', 'Educational posts', 'Stories or recurring content formats'
];

export const NICHE_FORMATS = [
  'Long-form videos', 'Short videos', 'Tutorials', 'Interviews', 'Documentaries', 'Live sessions', 'Explainers',
  'Series', 'Podcasts', 'Carousels or posts'
];

/**
 * What each tool's form shows. The rule for what is required is the same for
 * every tool: with the creator's own channel or page URL, everything else is
 * optional (we read the channel); without it, every detail field is required.
 * Competitor URLs and additional context are always optional.
 */
export interface ToolConfig {
  key: ContentToolKey;
  path: string;
  name: string;
  icon: string;
  short: string;
  intro: string;
  resultNote: string;
  category: boolean;
  nicheLabel: string;
  /** The creator's own YouTube channel / Instagram page fields. */
  channelUrl: boolean;
  instagramUrl: boolean;
  competitorKind: 'youtube' | 'instagram' | 'either';
  targetAudience: boolean;
  formats: string[] | null;
  formatsLabel: string;
}

export const TOOLS: ToolConfig[] = [
  {
    key: 'youtube', path: 'youtube-content-suggestions', name: 'YouTube Content Suggestions', icon: 'fa-brands fa-youtube',
    short: 'Discover the YouTube content comparable channels in your niche are publishing now, and what is working for them.',
    intro: 'Find the YouTube content that comparable channels in your country and niche are actively publishing — topics, formats and playlists — with links to the examples we found and ideas for adapting them.',
    resultNote: '3–5 suggestions: existing content we found, and new content ideas inspired by it.',
    category: true, nicheLabel: 'Channel niche or subcategory', channelUrl: true, instagramUrl: false,
    competitorKind: 'youtube', targetAudience: false, formats: null, formatsLabel: ''
  },
  {
    key: 'instagram', path: 'instagram-content-suggestions', name: 'Instagram Content Suggestions', icon: 'fa-brands fa-instagram',
    short: 'Find Instagram Reels, long-form video, carousel and post ideas that fit your niche, audience and language.',
    intro: 'Get Instagram content ideas — Reels, long-form videos, carousels, posts and recurring formats — based on public creator pages in your country, niche and language.',
    resultNote: '3–5 new content ideas, each with a hook, structure and the sources that informed it.',
    category: false, nicheLabel: "Creator's niche", channelUrl: false, instagramUrl: true,
    competitorKind: 'instagram', targetAudience: false, formats: INSTAGRAM_FORMATS, formatsLabel: 'Content format preference'
  },
  {
    key: 'shorts', path: 'shorts-reels-strategy', name: 'Shorts/Reels Strategy', icon: 'fa-solid fa-mobile-screen-button',
    short: 'Short-form video ideas based on YouTube Shorts and Instagram Reels in your niche, mostly under a minute.',
    intro: 'Discover short-form video ideas based on YouTube Shorts and Instagram Reels from your country, niche and language — mostly under a minute, never over three.',
    resultNote: '3–5 original Shorts/Reels ideas, shortest first, none longer than 3 minutes.',
    category: false, nicheLabel: 'Niche or content category', channelUrl: true, instagramUrl: true,
    competitorKind: 'either', targetAudience: true, formats: null, formatsLabel: ''
  },
  {
    key: 'niche', path: 'niche-content-ideas', name: 'Content Ideas for Niche Creators', icon: 'fa-solid fa-lightbulb',
    short: 'Researched content ideas for your niche in any format or length — from Shorts to documentaries.',
    intro: 'Researched content ideas for your niche in any format or length — tutorials, explainers, interviews, live sessions, series, documentaries and more.',
    resultNote: '3–5 ideas with format, audience, unique angle and research sources.',
    category: false, nicheLabel: "Creator's niche or category", channelUrl: true, instagramUrl: true,
    competitorKind: 'either', targetAudience: true, formats: NICHE_FORMATS, formatsLabel: 'Preferred content formats'
  }
];

export const GROWTH_DISCLAIMER =
  'YTCreator.in Doesn’t promise any growth or any views, we just suggest the best possible legal ways and best content for users based on the experience and data we have.';
