// Application constants
export const APP_NAME = 'IntelliPatent AI'
export const APP_DESCRIPTION = 'AI-powered patent analysis and similarity search platform'
export const APP_VERSION = '1.0.0'

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    ME: '/api/auth/me',
    REFRESH: '/api/auth/refresh'
  },
  PATENTS: {
    UPLOAD: '/api/patents/upload',
    LIST: '/api/patents',
    DELETE: '/api/patents'
  },
  ANALYSIS: {
    SIMILARITY_SEARCH: '/api/analysis/similarity-search',
    NOVELTY: '/api/analysis/novelty',
    CLAIM_SUGGESTIONS: '/api/analysis/claim-suggestions'
  }
} as const

// File upload constants
export const FILE_UPLOAD = {
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  MAX_FILES: 5,
  ACCEPTED_TYPES: ['.pdf', '.docx', '.txt'],
  ACCEPTED_MIME_TYPES: [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
} as const

// Patent analysis constants  
export const ANALYSIS = {
  NOVELTY_THRESHOLDS: {
    HIGH: 80,
    MEDIUM: 60,
    LOW: 40
  },
  SIMILARITY_THRESHOLDS: {
    HIGH_RISK: 85,
    MEDIUM_RISK: 70,
    LOW_RISK: 55
  },
  PROCESSING_STEPS: [
    'Extracting patent text and claims',
    'Analyzing technical features',
    'Searching prior art database',
    'Computing similarity scores',
    'Generating novelty assessment',
    'Creating visual insights'
  ]
} as const

// UI Constants
export const UI = {
  COLORS: {
    PRIMARY: '#2563eb',
    SECONDARY: '#64748b',
    SUCCESS: '#10b981',
    WARNING: '#f59e0b',
    ERROR: '#ef4444',
    INFO: '#3b82f6'
  },
  ANIMATIONS: {
    FAST: 150,
    DEFAULT: 300,
    SLOW: 500
  },
  BREAKPOINTS: {
    SM: '640px',
    MD: '768px', 
    LG: '1024px',
    XL: '1280px'
  }
} as const

// Patent fields and classifications
export const PATENT_FIELDS = {
  TECHNICAL_FIELDS: [
    'Computer Science',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Biotechnology', 
    'Chemical Engineering',
    'Telecommunications',
    'Materials Science',
    'Medical Devices',
    'Pharmaceuticals',
    'Energy & Environment',
    'Transportation',
    'Other'
  ],
  JURISDICTIONS: [
    { value: 'US', label: 'United States (USPTO)', flag: '🇺🇸' },
    { value: 'EP', label: 'European Union (EPO)', flag: '🇪🇺' },
    { value: 'JP', label: 'Japan (JPO)', flag: '🇯🇵' },
    { value: 'CN', label: 'China (CNIPA)', flag: '🇨🇳' },
    { value: 'KR', label: 'South Korea (KIPO)', flag: '🇰🇷' },
    { value: 'CA', label: 'Canada (CIPO)', flag: '🇨🇦' },
    { value: 'AU', label: 'Australia (IP Australia)', flag: '🇦🇺' },
    { value: 'IN', label: 'India (IPO)', flag: '🇮🇳' },
    { value: 'GB', label: 'United Kingdom (UKIPO)', flag: '🇬🇧' },
    { value: 'DE', label: 'Germany (DPMA)', flag: '🇩🇪' }
  ],
  STATUS_TYPES: [
    'Application Filed',
    'Published',
    'Granted',
    'Rejected',
    'Withdrawn',
    'Expired',
    'Pending'
  ]
} as const

// Route constants
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  UPLOAD: '/dashboard/upload-patent',
  SIMILARITY_SEARCH: '/dashboard/similarity-search',
  NOVELTY_MAP: '/dashboard/novelty-map',
  CLAIM_SUGGESTIONS: '/dashboard/claim-suggestions',
  REPORT: '/dashboard/report',
  LOGIN: '/auth/login',
  REGISTER: '/auth/register'
} as const

// Error messages
export const ERROR_MESSAGES = {
  GENERIC: 'Something went wrong. Please try again.',
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FILE_TOO_LARGE: 'File size exceeds the maximum limit.',
  INVALID_FILE_TYPE: 'File type is not supported.',
  UPLOAD_FAILED: 'File upload failed. Please try again.',
  ANALYSIS_FAILED: 'Analysis failed. Please try again.',
  LOGIN_FAILED: 'Invalid credentials. Please try again.',
  REGISTRATION_FAILED: 'Registration failed. Please try again.'
} as const

// Success messages
export const SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'Files uploaded successfully!',
  ANALYSIS_COMPLETE: 'Analysis completed successfully!',
  LOGIN_SUCCESS: 'Logged in successfully!',
  REGISTRATION_SUCCESS: 'Account created successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!'
} as const

// Local storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'app_theme',
  PREFERENCES: 'user_preferences'
} as const

// Pagination constants
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50],
  MAX_VISIBLE_PAGES: 5
} as const