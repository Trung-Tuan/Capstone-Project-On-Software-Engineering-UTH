// ── Synchronized with Spring Boot Backend & SRS v2.0 ─────
export const AUTH_ENDPOINTS = {
  GOOGLE_LOGIN: '/auth/google',
  ME:           '/auth/me',
} as const;

export const POST_ENDPOINTS = {
  LIST:   '/posts',
  CREATE: '/posts',
  DETAIL: (id: number | string) => `/posts/${id}`,
  UPDATE: (id: number | string) => `/posts/${id}`,
  DELETE: (id: number | string) => `/posts/${id}`,
  STATUS: (id: number | string) => `/posts/${id}/status`,
  CLAIMS: (id: number | string) => `/posts/${id}/claims`,
} as const;

export const IMAGE_ENDPOINTS = {
  UPLOAD: '/images/upload',
} as const;

export const CATALOG_ENDPOINTS = {
  CATEGORIES: '/categories',
  LOCATIONS:  '/locations',
} as const;

export const CLAIM_ENDPOINTS = {
  MY_LIST: '/claims/me',
  PROCESS: (claimId: number | string) => `/claims/${claimId}`,
} as const;

export const ADMIN_ENDPOINTS = {
  PENDING_POSTS: '/admin/posts/pending',
  MODERATION:    (postId: number | string) => `/admin/posts/${postId}/moderation`,
  STATISTICS:    '/admin/statistics',
  CATEGORIES:    '/admin/categories',
  LOCATIONS:     '/admin/locations',
  USERS:         '/admin/users',
  USER_STATUS:   (userId: number | string) => `/admin/users/${userId}/status`,
} as const;
