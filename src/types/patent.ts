// Core patent data structures
export interface Patent {
  id: string
  title: string
  applicationNumber?: string
  publicationNumber?: string
  inventors: string[]
  assignee?: string
  filingDate: string
  publicationDate?: string
  grantDate?: string
  jurisdiction: string
  status: PatentStatus
  technicalField: string
  description: string
  claims: Claim[]
  abstract?: string
  keywords: string[]
  ipcClasses?: string[]
  cpcClasses?: string[]
  priorityDate?: string
  familyId?: string
  documentUrl?: string
  createdAt: string
  updatedAt: string
}

export interface Claim {
  number: number
  text: string
  type: 'independent' | 'dependent'
  dependencies?: number[]
  noveltyScore?: number
  overlapScore?: number
  similarClaims?: number
  riskFactors?: string[]
  recommendations?: string[]
}

export interface PatentMetadata {
  title: string
  inventorName: string
  assignee: string
  filingDate: string
  applicationNumber: string
  description: string
  technicalField: string
  jurisdiction: string
  priority?: string
  keywords: string[]
}

// Analysis and search related types
export interface SimilaritySearchResult {
  id: string
  title: string
  assignee: string
  filingDate: string
  publicationDate: string
  similarityScore: number
  matchingClaims: string[]
  status: string
  jurisdiction: string
  keyDifferences: string[]
  riskLevel: RiskLevel
  claims: number
  documentUrl?: string
}

export interface SimilarityResult {
  title: string
  description: string
  similarityScore: number
}

export interface ClaimSuggestion {
  id: number
  type: SuggestionType
  priority: Priority
  originalClaim: string
  suggestedClaim: string
  reasoning: string
  impactScore: number
  noveltyImprovement: string
  priorArtAvoided: string[]
}

export interface NoveltyDataPoint {
  sector: string
  density: number
  innovationScore: number
  whiteSpace: boolean
}

export interface NoveltyAnalysis {
  patentId: string
  overallNoveltyScore: number
  analysisDate: string
  claims: ClaimAnalysis[]
  technicalFields: TechnicalFieldAnalysis[]
  landscape: PatentLandscape
  recommendations: AnalysisRecommendation[]
}

export interface ClaimAnalysis {
  claimNumber: number
  claimText: string
  noveltyScore: number
  overlapScore: number
  similarClaims: number
  riskFactors: string[]
  recommendations: string[]
  priorArt?: PriorArtReference[]
}

export interface TechnicalFieldAnalysis {
  field: string
  relevance: number
  priorArtDensity: PriorArtDensity
}

export interface PatentLandscape {
  totalPriorArt: number
  highSimilarity: number
  mediumSimilarity: number
  lowSimilarity: number
  whiteSpaceAreas: string[]
}

export interface AnalysisRecommendation {
  type: RecommendationType
  priority: Priority
  description: string
  estimatedImpact?: string
  timeframe?: string
  cost?: string
}

export interface PriorArtReference {
  id: string
  title: string
  assignee: string
  date: string
  relevance: number
  excerpts: string[]
}

// File and upload related types
export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  uploadedAt: string
  status: FileStatus
  url: string
  analysisStatus?: AnalysisStatus
  errorMessage?: string
}

export interface AnalysisJob {
  id: string
  patentId: string
  type: AnalysisType
  status: JobStatus
  progress: number
  startedAt: string
  completedAt?: string
  estimatedCompletion?: string
  results?: any
  error?: string
}

// Enum types
export type PatentStatus = 
  | 'application_filed'
  | 'published'
  | 'granted'
  | 'rejected'
  | 'withdrawn'
  | 'expired'
  | 'pending'
  | 'Draft' 
  | 'Processing' 
  | 'Analysis Complete' 
  | 'Under Review'

export type RiskLevel = 'low' | 'medium' | 'high'

export type Priority = 'low' | 'medium' | 'high'

export type PriorArtDensity = 'Very Low' | 'Low' | 'Medium' | 'High' | 'Very High'

export type SuggestionType = 
  | 'strengthening'
  | 'narrowing'
  | 'broadening'
  | 'technical_detail'
  | 'defensive'

export type RecommendationType = 
  | 'claim_strengthening'
  | 'continuation'
  | 'portfolio_expansion'
  | 'prior_art_search'
  | 'legal_review'

export type FileStatus = 
  | 'uploading'
  | 'uploaded'
  | 'processing'
  | 'processed'
  | 'failed'

export type AnalysisStatus = 
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'failed'

export type AnalysisType = 
  | 'similarity_search'
  | 'novelty_analysis'
  | 'claim_suggestions'
  | 'landscape_analysis'
  | 'full_report'

export type JobStatus = 
  | 'queued'
  | 'running'
  | 'completed' 
  | 'failed'
  | 'cancelled'

// API response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T = any> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Chart and visualization types
export interface ChartData {
  x: number
  y: number
  value: number
  label: string
  color?: string
}

export interface VisualizationData {
  x: number
  y: number
  noveltyScore: number
  patent: {
    id: string
    title: string
    date: string
    similarity: number
  }
}