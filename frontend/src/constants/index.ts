import type { LocationInfo, PostStatus, UserRole } from '@/types';

// ── API & App Constants ──────────────────────────────────
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Lost & Found UTH';
export const ALLOWED_EMAIL_DOMAINS = ['ut.edu.vn', 'uth.edu.vn'] as const;

// ── Storage Keys (Auth Session Only) ─────────────────────
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'clfs_access_token',
  REFRESH_TOKEN: 'clfs_refresh_token',
  USER: 'clfs_user',
} as const;

// ── Routes (SRS 5.1 Screen Navigation Flow) ──────────────
export const ROUTES = {
  HOME:         '/',
  POSTS:        '/posts',
  POST_DETAIL:  '/posts/:id',
  POST_NEW:     '/posts/new',
  LOGIN:        '/login',
  CLAIMS:       '/claims/:postId',
  MY_CLAIMS:    '/my-claims',
  PROFILE:      '/profile',
  ADMIN:        '/admin',
  ADMIN_POSTS:  '/admin/posts',
  ADMIN_CLAIMS: '/admin/claims',
  ADMIN_USERS:  '/admin/users',
  NOT_FOUND:    '*',
} as const;

// ── Pagination & Upload Constraints (SRS CON-02 & FR-POST-02) ─
export const PAGINATION = {
  DEFAULT_PAGE: 0,
  DEFAULT_SIZE: 12,
  MAX_SIZE: 100,
} as const;

export const UPLOAD_CONSTRAINTS = {
  MAX_FILES: 3,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ACCEPTED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  ACCEPTED_EXTENSIONS: '.jpg,.jpeg,.png,.webp',
} as const;

// ── Role & Status Labels (Vietnamese Institutional UI) ───
export const ROLE_LABELS: Record<UserRole, string> = {
  STUDENT:  'Sinh viên',
  STAFF:    'Cán bộ / Giảng viên',
  SECURITY: 'Đội Bảo vệ',
  SAC:      'Phòng CTSV',
  ADMIN:    'Quản trị viên',
};

export const POST_STATUS_META: Record<PostStatus, { label: string; badgeClass: string }> = {
  PENDING:  { label: 'Chờ duyệt',     badgeClass: 'badge-pending' },
  APPROVED: { label: 'Đang hiển thị', badgeClass: 'badge-found' },
  CLAIMED:  { label: 'Đã nhận đồ',    badgeClass: 'badge-returned' },
  RESOLVED: { label: 'Đã hoàn trả',   badgeClass: 'badge-returned' },
  EXPIRED:  { label: 'Đã lưu trữ',    badgeClass: 'badge-expired' },
  REJECTED: { label: 'Bị từ chối',    badgeClass: 'badge-rejected' },
};

export const ADMIN_ROLES: UserRole[] = ['ADMIN', 'SECURITY', 'SAC'];
export const CATALOG_ROLES: UserRole[] = ['ADMIN', 'SAC'];
export const CLOSED_POST_STATUSES: PostStatus[] = ['CLAIMED', 'RESOLVED', 'EXPIRED', 'REJECTED'];

export function isAdminRole(role?: UserRole | null): boolean {
  return !!role && ADMIN_ROLES.includes(role);
}

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }
  return trimmed;
}

export function formatFloorLabel(floor?: string | null): string {
  const trimmed = floor?.trim();
  if (!trimmed) return '';
  if (trimmed === '__NONE__') return 'Khu vực chung / Không phân tầng';
  if (/^\d+$/.test(trimmed)) return `Tầng ${trimmed}`;
  if (/^trệt$/i.test(trimmed)) return 'Tầng trệt';
  return trimmed;
}

export function formatLocationLabel(loc?: LocationInfo | null): string {
  if (!loc) return 'Chưa rõ vị trí';
  const floorLabel = loc.floor ? formatFloorLabel(loc.floor) : null;
  return [loc.buildingName, floorLabel, loc.roomZone].filter(Boolean).join(' • ');
}

export function formatDateTimeVN(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateVN(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
