// ── Role & Status Enums ─────────────────────────────────────
export type Role = 'STUDENT' | 'STAFF' | 'ADMIN' | 'SECURITY' | 'SAC';
export type UserStatus = 'ACTIVE' | 'LOCKED';

// ── Auth & User Types ─────────────────────────────────────
export interface User {
  userId: number;
  id?: string | number; // alias
  email: string;
  fullName: string;
  name?: string; // alias
  studentId?: string;
  phoneNumber?: string;
  role: Role;
  status: UserStatus;
  avatarUrl?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

// ── Catalog Types ─────────────────────────────────────────
export interface Category {
  categoryId: number;
  categoryName: string;
  icon?: string;
}

export interface Location {
  locationId: number;
  buildingName: string;
  floor?: string;
  roomZone: string;
}

// ── Post Types ────────────────────────────────────────────
export type PostType = 'LOST' | 'FOUND';
export type PostStatus = 'PENDING' | 'APPROVED' | 'CLAIMED' | 'RESOLVED' | 'EXPIRED' | 'REJECTED';

export interface CategoryInfo {
  categoryId: number;
  categoryName: string;
  icon?: string;
}

export interface LocationInfo {
  locationId: number;
  buildingName: string;
  floor?: string;
  roomZone: string;
}

export interface AuthorPublicInfo {
  userId: number;
  fullName: string;
  name?: string; // alias
  email: string;
  studentId?: string;
  role: Role;
  avatarUrl?: string;
}

export interface ImageInfo {
  imageId: number;
  imageUrl: string;
}

export interface Post {
  postId: number;
  id: string | number; // alias
  title: string;
  itemType: PostType;
  type?: PostType; // alias
  description: string;
  incidentDate: string;
  date?: string; // alias
  status: PostStatus;
  createdAt: string;
  relevanceScore?: number;
  category?: CategoryInfo | string;
  location?: LocationInfo | string;
  author?: AuthorPublicInfo | { id: string | number; name: string; email?: string; avatarUrl?: string };
  authorId?: string | number;
  images?: ImageInfo[];
  imageUrls?: string[];
}

export interface CreatePostDto {
  title: string;
  itemType: PostType;
  type?: PostType; // alias
  categoryId: number;
  category?: string; // alias
  locationId: number;
  location?: string; // alias
  incidentDate: string;
  date?: string; // alias
  description: string;
  imageUrls?: string[];
}

export interface UpdatePostDto {
  title: string;
  itemType: PostType;
  categoryId: number;
  locationId: number;
  incidentDate: string;
  description: string;
  imageUrls?: string[];
}

export interface PostFilters {
  q?: string;
  keyword?: string;
  type?: PostType;
  itemType?: PostType;
  status?: string;
  categoryId?: number;
  category?: string;
  locationId?: number;
  location?: string;
  buildingName?: string;
  dateFrom?: string;
  fromDate?: string;
  dateTo?: string;
  toDate?: string;
  sortBy?: 'NEWEST' | 'OLDEST' | 'RELEVANCE' | string;
  page?: number;
  size?: number;
  limit?: number;
}

// ── Image Upload Types ─────────────────────────────────────
export interface ImageUploadResponse {
  originalFileName: string;
  imageUrl: string;
  storageProvider: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  compressionRatio: string;
}

// ── Claim Types ───────────────────────────────────────────
export type ClaimStatus = 'SUBMITTED' | 'ACCEPTED' | 'REJECTED' | 'PENDING';

export interface Claim {
  claimId: number;
  id?: string | number;
  postId: number;
  postTitle?: string;
  postItemType?: PostType;
  post?: Pick<Post, 'id' | 'title' | 'type'>;
  claimant?: User;
  claimantId?: string | number;
  proofDescription?: string;
  description?: string; // alias
  proofAttachmentUrl?: string;
  proofImages?: string[]; // alias
  moderatorNote?: string;
  status: ClaimStatus;
  processedAt?: string;
  createdAt: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface CreateClaimDto {
  proofDescription: string;
  proofAttachmentUrl?: string;
}

export interface ProcessClaimDto {
  status: ClaimStatus;
}

// ── User Profile Types ─────────────────────────────────────
export interface UpdateProfileDto {
  fullName: string;
  phoneNumber?: string;
  studentId?: string;
}

// ── Admin Types ───────────────────────────────────────────
export interface AdminDashboardResponse {
  totalPosts: number;
  returnedItems: number;
  totalUsers: number;
  pendingPosts: number;
}

export interface ModerationDto {
  status: 'APPROVED' | 'REJECTED';
  reason?: string;
}

export interface UpdateUserStatusDto {
  status: UserStatus;
}

// ── Standard API Response ─────────────────────────────────
export interface ApiResponse<T> {
  code: number;
  message?: string;
  result: T;
  timestamp?: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalItems?: number; // alias
  totalPages: number;
  currentPage?: number; // alias
  hasNext: boolean;
  hasPrevious: boolean;
  sortBy?: string;
  queryTimeMs?: number;
}

export interface ApiError {
  message: string;
  status: number;
  code?: number;
  errors?: Record<string, string[]>;
}

// ── UI Types ──────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}
