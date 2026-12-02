/** Models for the multi-platform Caption & Hashtag Generator (api/captions). */

export type CaptionPlatform = 'Instagram' | 'Facebook' | 'LinkedIn' | 'TikTok' | 'Twitter (X)' | 'General';

export type CaptionVariation =
  | 'SEO-Optimized'
  | 'Engagement-Focused'
  | 'Creative'
  | 'Professional / Informative'
  | 'Short & Catchy';

export interface CaptionGenerateRequest {
  topic: string;
  platforms: CaptionPlatform[];
  contentType: string;
  tone: string;
  language: string;
  targetAudience: string;
  captionLength: string;
  numberOfCaptions: number;
}

export interface CaptionRegenerateRequest {
  captionId: string;
  topic: string;
  platform: CaptionPlatform;
  variationType: CaptionVariation;
  previousCaption: string;
  contentType: string;
  tone: string;
  language: string;
  targetAudience: string;
  captionLength: string;
  guidelineVersion: string;
}

export interface ScoreParameter {
  key: string;
  name: string;
  score: number;
  maxScore: number;
  explanation: string;
  suggestions: string[];
}

export interface CaptionResult {
  platform: CaptionPlatform;
  captionId: string;
  variationType: CaptionVariation;
  caption: string;
  primaryKeywords: string[];
  relatedKeywords: string[];
  hashtags: string[];
  cta: string;
  characterCount: number;
  characterCountWithHashtags: number;
  characterLimit: number;
  optimizationScore: number;
  scoreBreakdown: ScoreParameter[];
  improvementSuggestions: string[];
  guidelineVersion: string;
}

export interface PlatformCaptionSet {
  platform: CaptionPlatform;
  success: boolean;
  error?: string | null;
  guidelineVersion: string;
  captions: CaptionResult[];
}

export interface CaptionGenerateResponse {
  topic: string;
  guidelineVersion: string;
  platforms: PlatformCaptionSet[];
  scoreDisclaimer: string;
}

export interface CaptionApiResponse<T> {
  success: boolean;
  data: T;
}
