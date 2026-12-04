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
  DEMO_POSTS: 'clfs_demo_posts_v2',
  DEMO_CLAIMS: 'clfs_demo_claims_v2',
  DEMO_USERS: 'clfs_demo_users_v2',
  DEMO_CATEGORIES: 'clfs_demo_categories_v2',
  DEMO_LOCATIONS: 'clfs_demo_locations_v2',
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

// ── 6 Standard Categories (SRS Mục 2.6 & 4.1) ────────────
export const DEFAULT_CATEGORIES: CategoryInfo[] = [
  { categoryId: 1, categoryName: 'Điện tử',  icon: 'electronics' },
  { categoryId: 2, categoryName: 'Giấy tờ',  icon: 'documents' },
  { categoryId: 3, categoryName: 'Ví',       icon: 'wallet' },
  { categoryId: 4, categoryName: 'Chìa khóa', icon: 'keys' },
  { categoryId: 5, categoryName: 'Balo',     icon: 'bag' },
  { categoryId: 6, categoryName: 'Khác',     icon: 'other' },
];

// ── 61 Authentic UTH Campus Locations (SRS Mục 2.6 & 4.1) ─
export const DEFAULT_LOCATIONS: LocationInfo[] = [
  // Tòa nhà A — Cơ sở 1 (Bình Thạnh)
  { locationId: 1,  buildingName: 'Tòa nhà A', floor: 'Tầng trệt', roomZone: 'Sảnh chính Tòa A' },
  { locationId: 2,  buildingName: 'Tòa nhà A', floor: 'Tầng trệt', roomZone: 'Phòng Bảo vệ (Kho đồ thất lạc)' },
  { locationId: 3,  buildingName: 'Tòa nhà A', floor: 'Tầng 1',    roomZone: 'Phòng Công tác Sinh viên (SAC)' },
  { locationId: 4,  buildingName: 'Tòa nhà A', floor: 'Tầng 1',    roomZone: 'Văn phòng Đoàn Thanh niên - Hội SV' },
  { locationId: 5,  buildingName: 'Tòa nhà A', floor: 'Tầng 1',    roomZone: 'Phòng Đào tạo' },
  { locationId: 6,  buildingName: 'Tòa nhà A', floor: 'Tầng 2',    roomZone: 'Phòng A201' },
  { locationId: 7,  buildingName: 'Tòa nhà A', floor: 'Tầng 2',    roomZone: 'Phòng A202' },
  { locationId: 8,  buildingName: 'Tòa nhà A', floor: 'Tầng 2',    roomZone: 'Phòng A203' },
  { locationId: 9,  buildingName: 'Tòa nhà A', floor: 'Tầng 2',    roomZone: 'Phòng A204' },
  { locationId: 10, buildingName: 'Tòa nhà A', floor: 'Tầng 3',    roomZone: 'Phòng A301' },
  { locationId: 11, buildingName: 'Tòa nhà A', floor: 'Tầng 3',    roomZone: 'Phòng A302' },
  { locationId: 12, buildingName: 'Tòa nhà A', floor: 'Tầng 3',    roomZone: 'Phòng A303' },
  { locationId: 13, buildingName: 'Tòa nhà A', floor: 'Tầng 4',    roomZone: 'Phòng A401' },
  { locationId: 14, buildingName: 'Tòa nhà A', floor: 'Tầng 4',    roomZone: 'Phòng A402' },
  { locationId: 15, buildingName: 'Tòa nhà A', floor: 'Tầng 5',    roomZone: 'Hội trường lớn Tòa A' },
  // Tòa nhà B — Cơ sở 1 (Bình Thạnh)
  { locationId: 16, buildingName: 'Tòa nhà B', floor: 'Tầng trệt', roomZone: 'Sảnh Tòa B' },
  { locationId: 17, buildingName: 'Tòa nhà B', floor: 'Tầng 1',    roomZone: 'Phòng B101' },
  { locationId: 18, buildingName: 'Tòa nhà B', floor: 'Tầng 1',    roomZone: 'Phòng B102' },
  { locationId: 19, buildingName: 'Tòa nhà B', floor: 'Tầng 2',    roomZone: 'Phòng B201' },
  { locationId: 20, buildingName: 'Tòa nhà B', floor: 'Tầng 2',    roomZone: 'Phòng B202' },
  { locationId: 21, buildingName: 'Tòa nhà B', floor: 'Tầng 2',    roomZone: 'Phòng B203' },
  { locationId: 22, buildingName: 'Tòa nhà B', floor: 'Tầng 3',    roomZone: 'Phòng B301' },
  { locationId: 23, buildingName: 'Tòa nhà B', floor: 'Tầng 3',    roomZone: 'Phòng B302' },
  { locationId: 24, buildingName: 'Tòa nhà B', floor: 'Tầng 3',    roomZone: 'Phòng Lab Máy tính B305' },
  { locationId: 25, buildingName: 'Tòa nhà B', floor: 'Tầng 4',    roomZone: 'Phòng B401' },
  { locationId: 26, buildingName: 'Tòa nhà B', floor: 'Tầng 4',    roomZone: 'Phòng B402' },
  // Tòa nhà C — Cơ sở 1 (Bình Thạnh)
  { locationId: 27, buildingName: 'Tòa nhà C', floor: 'Tầng trệt', roomZone: 'Sảnh Tòa C' },
  { locationId: 28, buildingName: 'Tòa nhà C', floor: 'Tầng 1',    roomZone: 'Phòng C101' },
  { locationId: 29, buildingName: 'Tòa nhà C', floor: 'Tầng 1',    roomZone: 'Phòng C102' },
  { locationId: 30, buildingName: 'Tòa nhà C', floor: 'Tầng 2',    roomZone: 'Phòng C201' },
  { locationId: 31, buildingName: 'Tòa nhà C', floor: 'Tầng 2',    roomZone: 'Phòng C202' },
  { locationId: 32, buildingName: 'Tòa nhà C', floor: 'Tầng 3',    roomZone: 'Phòng C301' },
  { locationId: 33, buildingName: 'Tòa nhà C', floor: 'Tầng 3',    roomZone: 'Phòng C302' },
  { locationId: 34, buildingName: 'Tòa nhà C', floor: 'Tầng 4',    roomZone: 'Phòng Thực hành Mạng C401' },
  // Tòa nhà D — Xưởng thực hành & Giảng đường
  { locationId: 35, buildingName: 'Tòa nhà D', floor: 'Tầng trệt', roomZone: 'Xưởng Thực hành Cơ khí' },
  { locationId: 36, buildingName: 'Tòa nhà D', floor: 'Tầng 1',    roomZone: 'Phòng D101' },
  { locationId: 37, buildingName: 'Tòa nhà D', floor: 'Tầng 2',    roomZone: 'Phòng D201' },
  { locationId: 38, buildingName: 'Tòa nhà D', floor: 'Tầng 2',    roomZone: 'Phòng D202' },
  { locationId: 39, buildingName: 'Tòa nhà D', floor: 'Tầng 3',    roomZone: 'Phòng Lab Điện - Tự động hóa D301' },
  // Thư viện Trung tâm UTH
  { locationId: 40, buildingName: 'Thư viện Trung tâm', floor: 'Tầng 1', roomZone: 'Quầy thủ thư & Tủ gửi đồ' },
  { locationId: 41, buildingName: 'Thư viện Trung tâm', floor: 'Tầng 2', roomZone: 'Khu vực Tự học & Đọc sách' },
  { locationId: 42, buildingName: 'Thư viện Trung tâm', floor: 'Tầng 3', roomZone: 'Phòng Học nhóm & Máy tính' },
  // Khu vực Tiện ích & Ngoài trời — Cơ sở 1
  { locationId: 43, buildingName: 'Khu vực Chung CS1', floor: 'Tầng trệt', roomZone: 'Căn tin Chính' },
  { locationId: 44, buildingName: 'Khu vực Chung CS1', floor: 'Tầng trệt', roomZone: 'Quầy cà phê & Ghế đá Sân trường' },
  { locationId: 45, buildingName: 'Khu vực Chung CS1', floor: 'Tầng hầm',  roomZone: 'Bãi giữ xe Sinh viên Khu A' },
  { locationId: 46, buildingName: 'Khu vực Chung CS1', floor: 'Tầng trệt', roomZone: 'Bãi giữ xe Sinh viên Khu B' },
  { locationId: 47, buildingName: 'Khu vực Chung CS1', floor: 'Tầng trệt', roomZone: 'Cổng chính đường Võ Oanh' },
  { locationId: 48, buildingName: 'Khu vực Chung CS1', floor: 'Tầng trệt', roomZone: 'Cổng phụ đường D3' },
  { locationId: 49, buildingName: 'Khu vực Chung CS1', floor: 'Tầng trệt', roomZone: 'Sân bóng rổ & Sân thể thao' },
  { locationId: 50, buildingName: 'Khu vực Chung CS1', floor: 'Tầng trệt', roomZone: 'Khu vực ATM & Bảng tin' },
  // Cơ sở 2 (Quận 12)
  { locationId: 51, buildingName: 'Cơ sở 2 (Quận 12)', floor: 'Tầng trệt', roomZone: 'Sảnh tiếp đón & Phòng Bảo vệ CS2' },
  { locationId: 52, buildingName: 'Cơ sở 2 (Quận 12)', floor: 'Tầng 1',    roomZone: 'Giảng đường E101' },
  { locationId: 53, buildingName: 'Cơ sở 2 (Quận 12)', floor: 'Tầng 2',    roomZone: 'Giảng đường E201' },
  { locationId: 54, buildingName: 'Cơ sở 2 (Quận 12)', floor: 'Tầng trệt', roomZone: 'Căn tin Cơ sở 2' },
  { locationId: 55, buildingName: 'Cơ sở 2 (Quận 12)', floor: 'Tầng trệt', roomZone: 'Nhà xe Cơ sở 2' },
  // Cơ sở 3 (TP. Thủ Đức)
  { locationId: 56, buildingName: 'Cơ sở 3 (Thủ Đức)', floor: 'Tầng trệt', roomZone: 'Sảnh chính & Phòng Bảo vệ CS3' },
  { locationId: 57, buildingName: 'Cơ sở 3 (Thủ Đức)', floor: 'Tầng 1',    roomZone: 'Phòng F101' },
  { locationId: 58, buildingName: 'Cơ sở 3 (Thủ Đức)', floor: 'Tầng 2',    roomZone: 'Phòng F201' },
  { locationId: 59, buildingName: 'Cơ sở 3 (Thủ Đức)', floor: 'Tầng 2',    roomZone: 'Thư viện Cơ sở 3' },
  { locationId: 60, buildingName: 'Cơ sở 3 (Thủ Đức)', floor: 'Tầng trệt', roomZone: 'Ký túc xá & Sân sinh hoạt CS3' },
  { locationId: 61, buildingName: 'Cơ sở 3 (Thủ Đức)', floor: 'Tầng trệt', roomZone: 'Nhà xe & Cổng Cơ sở 3' },
];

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
