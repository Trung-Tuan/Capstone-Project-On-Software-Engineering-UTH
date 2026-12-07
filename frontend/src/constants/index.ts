import type { CategoryInfo, LocationInfo, PostStatus, UserRole } from '@/types';

// ── API & App Constants ──────────────────────────────────
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Lost & Found UTH';
export const ALLOWED_EMAIL_DOMAINS = ['ut.edu.vn', 'uth.edu.vn'] as const;

// ── Storage Keys ─────────────────────────────────────────
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'clfs_access_token',
  REFRESH_TOKEN: 'clfs_refresh_token',
  USER: 'clfs_user',
  DEMO_POSTS: 'clfs_demo_posts_v4',
  DEMO_CLAIMS: 'clfs_demo_claims_v4',
  DEMO_USERS: 'clfs_demo_users_v2',
  DEMO_CATEGORIES: 'clfs_demo_categories_v3',
  DEMO_LOCATIONS: 'clfs_demo_locations_v4',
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

// ── 8 Standard Categories ────────────────────────────────
export const DEFAULT_CATEGORIES: CategoryInfo[] = [
  { categoryId: 1, categoryName: 'Điện tử',    icon: 'electronics' },
  { categoryId: 2, categoryName: 'Giấy tờ',    icon: 'documents' },
  { categoryId: 3, categoryName: 'Ví',         icon: 'wallet' },
  { categoryId: 4, categoryName: 'Chìa khóa',  icon: 'keys' },
  { categoryId: 5, categoryName: 'Balo',       icon: 'bag' },
  { categoryId: 6, categoryName: 'Thẻ giữ xe', icon: 'parking' },
  { categoryId: 7, categoryName: 'Áo Quần',    icon: 'clothing' },
  { categoryId: 8, categoryName: 'Khác',       icon: 'other' },
];

// ── UTH Campuses Metadata ────────────────────────────────
export interface CampusInfo {
  code: 'UTH-01' | 'UTH-02' | 'UTH-03';
  name: string;
  shortName: string;
  address: string;
}

export const CAMPUSES: CampusInfo[] = [
  {
    code: 'UTH-01',
    name: 'Giảng đường Võ Oanh',
    shortName: 'Võ Oanh',
    address: 'Số 2 Võ Oanh',
  },
  {
    code: 'UTH-02',
    name: 'Giảng đường An Khánh',
    shortName: 'An Khánh',
    address: 'Số 10 đường số 12',
  },
  {
    code: 'UTH-03',
    name: 'Giảng đường Tô Ký',
    shortName: 'Tô Ký',
    address: 'Số 70 Tô Ký',
  },
];

// ── Authentic UTH Campus Locations (3 Cơ sở) ─────────────
function buildDefaultLocations(): LocationInfo[] {
  const list: LocationInfo[] = [];
  let nextId = 1;
  const push = (buildingName: string, floor: string | null, roomZone: string) => {
    list.push({ locationId: nextId++, buildingName, floor, roomZone });
  };

  // UTH-01 — Giảng đường Võ Oanh (Số 2 Võ Oanh)
  // Tòa A: 2 giảng đường ở 2 tầng, khu tiếp sinh viên và sảnh chung
  push('UTH-01 (Võ Oanh) • Tòa A', 'Tầng 1', 'Sảnh chung Tòa A');
  push('UTH-01 (Võ Oanh) • Tòa A', 'Tầng 1', 'Khu tiếp sinh viên');
  push('UTH-01 (Võ Oanh) • Tòa A', 'Tầng 1', 'Giảng đường 1');
  push('UTH-01 (Võ Oanh) • Tòa A', 'Tầng 2', 'Giảng đường 2');

  // Tòa B, C, D, E: 4 tầng, mỗi tầng 9 phòng (Tầng 1: 001..009 -> Tầng 4: 301..309)
  for (const block of ['B', 'C', 'D', 'E'] as const) {
    for (let floorIdx = 0; floorIdx < 4; floorIdx++) {
      const floorLabel = `Tầng ${floorIdx + 1}`;
      for (let roomIdx = 1; roomIdx <= 9; roomIdx++) {
        const roomNumber = `${floorIdx}0${roomIdx}`;
        push(`UTH-01 (Võ Oanh) • Tòa ${block}`, floorLabel, `Phòng ${block}${roomNumber}`);
      }
    }
  }

  // Tòa F: 6 tầng, mỗi tầng 9 phòng (Tầng 1: 001..009 -> Tầng 6: 501..509)
  for (let floorIdx = 0; floorIdx < 6; floorIdx++) {
    const floorLabel = `Tầng ${floorIdx + 1}`;
    for (let roomIdx = 1; roomIdx <= 9; roomIdx++) {
      const roomNumber = `${floorIdx}0${roomIdx}`;
      push('UTH-01 (Võ Oanh) • Tòa F', floorLabel, `Phòng F${roomNumber}`);
    }
  }

  // Tiện ích Cơ sở 1: Thư viện, Nhà ăn, Bãi giữ xe
  push('UTH-01 (Võ Oanh) • Khu tiện ích', null, 'Thư viện');
  push('UTH-01 (Võ Oanh) • Khu tiện ích', null, 'Nhà ăn');
  push('UTH-01 (Võ Oanh) • Khu tiện ích', null, 'Bãi giữ xe');

  // UTH-02 — Giảng đường An Khánh (Số 10 đường số 12)
  // 3 tòa G, H, I đều 3 tầng, mỗi tầng 9 phòng (Tầng 1: 001..009 -> Tầng 3: 201..209)
  for (const block of ['G', 'H', 'I'] as const) {
    for (let floorIdx = 0; floorIdx < 3; floorIdx++) {
      const floorLabel = `Tầng ${floorIdx + 1}`;
      for (let roomIdx = 1; roomIdx <= 9; roomIdx++) {
        const roomNumber = `${floorIdx}0${roomIdx}`;
        push(`UTH-02 (An Khánh) • Tòa ${block}`, floorLabel, `Phòng ${block}${roomNumber}`);
      }
    }
  }
  // Khu ký túc xá sinh viên, thư viện, nhà ăn
  push('UTH-02 (An Khánh) • Khu tiện ích & KTX', null, 'Khu ký túc xá sinh viên');
  push('UTH-02 (An Khánh) • Khu tiện ích & KTX', null, 'Thư viện');
  push('UTH-02 (An Khánh) • Khu tiện ích & KTX', null, 'Nhà ăn');

  // UTH-03 — Giảng đường Tô Ký (Số 70 Tô Ký)
  // 3 tòa J, K, L đều 3 tầng, mỗi tầng 9 phòng (Tầng 1: 001..009 -> Tầng 3: 201..209)
  for (const block of ['J', 'K', 'L'] as const) {
    for (let floorIdx = 0; floorIdx < 3; floorIdx++) {
      const floorLabel = `Tầng ${floorIdx + 1}`;
      for (let roomIdx = 1; roomIdx <= 9; roomIdx++) {
        const roomNumber = `${floorIdx}0${roomIdx}`;
        push(`UTH-03 (Tô Ký) • Tòa ${block}`, floorLabel, `Phòng ${block}${roomNumber}`);
      }
    }
  }
  // Sân thể thao
  push('UTH-03 (Tô Ký) • Khu tiện ích', null, 'Sân thể thao');

  return list;
}

export const DEFAULT_LOCATIONS: LocationInfo[] = buildDefaultLocations();

// ── Upload Constraints (SRS CON-02 & Backend Interceptor) ─
export const UPLOAD_CONSTRAINTS = {
  MAX_FILES:           3,
  MAX_FILE_SIZE:       5 * 1024 * 1024, // 5MB
  ACCEPTED_TYPES:      ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  ACCEPTED_EXTENSIONS: '.jpg,.jpeg,.png,.webp',
} as const;

// ── Pagination ───────────────────────────────────────────
export const PAGINATION = {
  DEFAULT_PAGE: 0,
  DEFAULT_SIZE: 12,
} as const;

// ── Labels & Role Helpers ────────────────────────────────
export const ROLE_LABELS: Record<UserRole, string> = {
  STUDENT:  'Sinh viên',
  STAFF:    'Giảng viên / CBNV',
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

export function formatLocationLabel(loc?: LocationInfo | null): string {
  if (!loc) return 'Chưa rõ vị trí';
  return [loc.buildingName, loc.floor, loc.roomZone].filter(Boolean).join(' • ');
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
