// ── Synchronized 100% with Spring Boot Backend REST APIs ─
export const AUTH_ENDPOINTS = {
  GOOGLE_LOGIN: '/auth/google',
  EMAIL_LOGIN:  '/auth/login',
  ME:           '/auth/me',
} as const;

export const POST_ENDPOINTS = {
  LIST:    '/posts',
  MY_LIST: '/posts/me',
  CREATE:  '/posts',
  DETAIL:  (id: number | string) => `/posts/${id}`,
  UPDATE:  (id: number | string) => `/posts/${id}`,
  DELETE:  (id: number | string) => `/posts/${id}`,
  STATUS:  (id: number | string) => `/posts/${id}/status`,
  CLAIMS:  (id: number | string) => `/posts/${id}/claims`,
} as const;

export const IMAGE_ENDPOINTS = {
  UPLOAD: '/images/upload',
} as const;

export const CATALOG_ENDPOINTS = {
  CATEGORIES: '/categories',
  LOCATIONS:  '/locations',
} as const;

export const CLAIM_ENDPOINTS = {
  MY_LIST:  '/claims/me',
  INCOMING: '/claims/incoming',
  PROCESS:  (claimId: number | string) => `/claims/${claimId}`,
} as const;

export const ADMIN_ENDPOINTS = {
  ALL_POSTS:       '/admin/posts',
  PENDING_POSTS:   '/admin/posts/pending',
  MODERATION:      (postId: number | string) => `/admin/posts/${postId}/moderation`,
  CLAIMS:          '/admin/claims',
  STATISTICS:      '/admin/statistics',
  CATEGORIES:      '/admin/categories',
  CATEGORY_DETAIL: (id: number | string) => `/admin/categories/${id}`,
  LOCATIONS:       '/admin/locations',
  LOCATION_DETAIL: (id: number | string) => `/admin/locations/${id}`,
  USERS:           '/admin/users',
  USER_STATUS:     (userId: number | string) => `/admin/users/${userId}/status`,
  USER_ROLE:       (userId: number | string) => `/admin/users/${userId}/role`,
} as const;
