export type ToolType = 'keyword_research' | 'listing_optimizer' | 'outline_generator';
export type Language = 'en' | 'fr';
export type BookType = 'fiction' | 'non-fiction';

export interface KeywordData {
  keyword: string;
  results: number;
  difficulty: string;
  opportunity: string;
}

export interface KdpAnalysisResponse {
  analysis: string;
  keywords?: KeywordData[];
  title?: string;
  subtitle?: string;
  description?: string;
  categories?: string[];
  backendKeywords?: string[];
  outline?: string;
}
