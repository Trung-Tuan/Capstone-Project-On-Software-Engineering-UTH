// ── Auth Endpoints ────────────────────────────────────────
export const AUTH_ENDPOINTS = {
  GOOGLE_LOGIN: '/auth/google',
  ME:           '/auth/me',
} as const;

// ── Catalog Endpoints ─────────────────────────────────────
export const CATALOG_ENDPOINTS = {
  CATEGORIES: '/categories',
  LOCATIONS:  '/locations',
} as const;

// ── Image Upload Endpoints ────────────────────────────────
export const UPLOAD_ENDPOINTS = {
  UPLOAD_IMAGES: '/images/upload',
} as const;

// ── Post Endpoints ────────────────────────────────────────
export const POST_ENDPOINTS = {
  LIST:          '/posts',
  CREATE:        '/posts',
  DETAIL:        (id: string | number) => `/posts/${id}`,
  UPDATE:        (id: string | number) => `/posts/${id}`,
  DELETE:        (id: string | number) => `/posts/${id}`,
  UPDATE_STATUS: (id: string | number) => `/posts/${id}/status`,
} as const;

// ── Claim Endpoints ───────────────────────────────────────
export const CLAIM_ENDPOINTS = {
  CREATE:      (postId: string | number) => `/posts/${postId}/claims`,
  MY_CLAIMS:   '/claims/me',
  POST_CLAIMS: (postId: string | number) => `/posts/${postId}/claims`,
  PROCESS:     (claimId: string | number) => `/claims/${claimId}`,
} as const;

// ── User Profile Endpoints ────────────────────────────────
export const USER_ENDPOINTS = {
  PROFILE: '/profile',
} as const;

// ── Admin Endpoints ───────────────────────────────────────
export const ADMIN_ENDPOINTS = {
  DASHBOARD:          '/admin/dashboard',
  PENDING_POSTS:      '/admin/posts/pending',
  MODERATE_POST:      (id: string | number) => `/admin/posts/${id}/moderation`,
  USERS:              '/admin/users',
  UPDATE_USER_STATUS: (id: string | number) => `/admin/users/${id}/status`,
} as const;

export const API_ENDPOINTS = {
  AUTH: AUTH_ENDPOINTS,
  CATALOG: CATALOG_ENDPOINTS,
  UPLOAD: UPLOAD_ENDPOINTS,
  POSTS: POST_ENDPOINTS,
  CLAIMS: {
    ...CLAIM_ENDPOINTS,
    BY_POST: CLAIM_ENDPOINTS.POST_CLAIMS,
  },
  USER: {
    PROFILE: USER_ENDPOINTS.PROFILE,
    UPDATE_PROFILE: USER_ENDPOINTS.PROFILE,
  },
  ADMIN: ADMIN_ENDPOINTS,
} as const;
