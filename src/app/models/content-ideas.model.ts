/** The four Content Ideas tools. */
export type ContentToolKey = 'youtube' | 'instagram' | 'shorts' | 'niche';

export interface ContentResearchRequest {
  tool: ContentToolKey;
  /** ISO 3166-1 alpha-2. Optional when the creator's own channel/page URL is given. */
  country?: string;
  category?: string;
  niche?: string;
  channelUrl?: string;
  instagramUrl?: string;
  competitorUrls?: string[];
  language?: string;
  targetAudience?: string;
  formats?: string[];
  additionalContext?: string;
}

export interface SourceLink {
  url: string;
  label: string;
}

export interface ContentSuggestion {
  kind: 'existing' | 'new';
  title: string;
  format: string;
  durationSeconds: number;
  duration: string;
  hook: string;
  concept: string;
  structure: string[];
  visualApproach: string;
  whyItWorks: string;
  audienceValue: string;
  adaptation: string;
  uniqueAngle: string;
  targetAudience: string;
  language: string;
  languageVerified: boolean;
  channelName: string;
  evidence: string;
  publishedDate: string;
  sources: SourceLink[];
}

export interface ReviewedUrl {
  url: string;
  /** read = opened directly by our server; reviewed = found in the research. */
  status: 'read' | 'reviewed' | 'not-verified';
}

/** The details the research used; `detected` lists the ones worked out from the creator's channel. */
export interface ResearchProfile {
  country: string;
  countryName: string;
  category: string;
  niche: string;
  language: string;
  audience: string;
  detected: string[];
}

export interface RecentUpload {
  title: string;
  url: string;
  published: string;
}

/** What our server read from the creator's own channel or page. */
export interface ChannelSnapshot {
  platform: 'youtube' | 'instagram';
  url: string;
  name: string;
  description: string;
  audience: string;
  recent: RecentUpload[];
}

export interface ContentResearchResponse {
  tool: ContentToolKey;
  toolName: string;
  researchDate: string;
  country: string;
  countryName: string;
  language: string;
  profile?: ResearchProfile;
  channelsRead?: ChannelSnapshot[];
  summary: string;
  insights: string[];
  suggestions: ContentSuggestion[];
  submittedUrls: ReviewedUrl[];
  limitations: string[];
  sourcesConsulted: number;
  removedUnverified: number;
  removedUnsafe: number;
  fromCache: boolean;
  disclaimer: string;
}

export interface ContentResearchApiResult {
  success: boolean;
  message?: string;
  field?: string;
  data?: ContentResearchResponse;
}
