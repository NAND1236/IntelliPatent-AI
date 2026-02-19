export interface Patent {
  id: string;
  title: string;
  applicationNumber: string;
  filingDate: string;
  status: 'Draft' | 'Processing' | 'Analysis Complete' | 'Under Review';
  summary: string;
  claims: string[];
  tags: string[];
}

export interface SimilarityResult {
  title: string;
  description: string;
  similarityScore: number;
}

export interface ClaimSuggestion {
  original: string;
  suggestion: string;
  reason: string;
}

export interface NoveltyDataPoint {
  sector: string;
  density: number;
  innovationScore: number;
  whiteSpace: boolean;
}