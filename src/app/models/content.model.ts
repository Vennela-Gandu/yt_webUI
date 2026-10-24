export interface ContentRequest {
  category: string;
  [key: string]: string | undefined;
  generateArea: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface ContentResponse {
  titles: string[];
  description: string;
  keywords: string[];
  hashtags: string[];
  // Questions only, as plain text: the API returns List<string> for these
  // (ContentResponse.Faqs), not question/answer pairs.
  faqs: string[];
  captions: string[];

  trendingMusic: TrendingMusic[]
}
export interface TrendingMusic {
  title: string;
  artist: string;
  url: string;
}

export interface ApiResponse {
  success: boolean;
  data: ContentResponse;
}
