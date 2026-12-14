import type { ReactNode } from 'react';

// ── Auth & RBAC Types (SRS v2.0 & Backend Role Enum) ─────
export type UserRole = 'STUDENT' | 'STAFF' | 'SECURITY' | 'SAC' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'LOCKED';

export interface User {
  userId: number;
  email: string;
  fullName: string;
  studentId?: string | null;
  phoneNumber?: string | null;
  role: UserRole;
  status: UserStatus;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ── Catalog Types (6 Categories & 61 UTH Locations) ──────
export interface CategoryInfo {
  categoryId: number;
  categoryName: string;
  icon?: string | null;
}

export interface LocationInfo {
  locationId: number;
  buildingName: string;
  floor?: string | null;
  roomZone: string;
}

// ── Post Types (Backend PostResponse & SRS v2.0) ─────────
export type ItemType = 'LOST' | 'FOUND';
export type PostType = ItemType;
export type PostStatus = 'PENDING' | 'APPROVED' | 'CLAIMED' | 'RESOLVED' | 'EXPIRED' | 'REJECTED';
export type PostFilterStatus =
  | ''
  | 'LOST'
  | 'FOUND'
  | 'RETURNED'
  | 'APPROVED'
  | 'PENDING'
  | 'CLAIMED'
  | 'RESOLVED'
  | 'EXPIRED'
  | 'REJECTED'
  | 'ALL';
export type PostSortBy = 'NEWEST' | 'OLDEST' | 'RELEVANCE';

export interface AuthorPublicInfo {
  userId: number;
  fullName: string;
  email: string;
  studentId?: string | null;
  role: UserRole;
  // phoneNumber intentionally omitted on all public responses (Privacy by Design)
}

export interface PostImageInfo {
  imageId: number;
  imageUrl: string;
}

export interface Post {
  postId: number;
  title: string;
  itemType: ItemType;
  description: string;
  incidentDate: string;
  status: PostStatus;
  createdAt: string;
  relevanceScore?: number | null;
  rejectReason?: string | null;
  isStoragePost?: boolean;
  handoverBy?: string | null;
  handoverCode?: string | null;
  category: CategoryInfo;
  location: LocationInfo;
  author: AuthorPublicInfo;
  images: PostImageInfo[];
  imageUrls: string[];
}

export interface CreatePostDto {
  title: string;
  itemType: ItemType;
  categoryId: number;
  locationId: number;
  incidentDate: string;
  description: string;
  imageUrls?: string[];
  handoverBy?: string;
}

export interface UpdatePostDto {
  title: string;
  itemType: ItemType;
  categoryId: number;
  locationId: number;
  incidentDate: string;
  description: string;
  imageUrls?: string[];
}

export interface PostFilters {
  keyword?: string;
  status?: PostFilterStatus;
  itemType?: ItemType;
  categoryId?: number;
  locationId?: number;
  buildingName?: string;
  floor?: string;
  fromDate?: string;
  toDate?: string;
  sortBy?: PostSortBy;
  page?: number;
  size?: number;
}

// ── Image Upload Types ───────────────────────────────────
export interface ImageUploadResponse {
  originalFileName: string;
  imageUrl: string;
  storageProvider: 'CLOUDINARY' | 'LOCAL' | string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  compressionRatio: string;
}

// ── Claim Types (SRS FR-CLM-01..04) ──────────────────────
export type ClaimStatus = 'SUBMITTED' | 'ACCEPTED' | 'REJECTED';

export interface ClaimRequest {
  claimId: number;
  postId: number;
  postTitle: string;
  postItemType: ItemType;
  postStatus: PostStatus;
  postLocationLabel: string;
  postImageUrl?: string;
  postAuthorId: number;
  postAuthorName: string;
  postAuthorEmail: string;
  postAuthorPhone?: string; // Only revealed when status === 'ACCEPTED'
  claimantUserId: number;
  claimantName: string;
  claimantEmail: string;
  claimantStudentId?: string | null;
  claimantPhone?: string; // Only revealed when status === 'ACCEPTED'
  proofDescription: string;
  proofAttachmentUrl?: string | null;
  status: ClaimStatus;
  escalatedToAdmin?: boolean;
  escalateNote?: string | null;
  processedAt?: string | null;
  createdAt: string;
}

export interface CreateClaimDto {
  postId: number;
  proofDescription: string;
  proofAttachmentUrl?: string;
}

// ── Admin Statistics & Reports (SRS Mục 4.3) ─────────────
export interface MonthlyStatPoint {
  month: string;
  lostCount: number;
  foundCount: number;
  returnedCount: number;
  returnRate: number;
}

export interface HotspotItem {
  locationId: number;
  buildingName: string;
  roomZone: string;
  lostCount: number;
  returnedCount: number;
}

export interface AdminStatistics {
  month: number;
  year: number;
  totalApprovedPosts: number;
  totalLostPosts: number;
  totalFoundPosts: number;
  totalReturnedPosts: number;
  pendingModerationCount: number;
  disputedClaimsCount: number;
  returnRatePercent: number;
  monthlyTrend: MonthlyStatPoint[];
  hotspots: HotspotItem[];
}

// ── API Wrappers (Backend ApiResponse & PageResponse) ────
export interface ApiResponse<T> {
  code: number;
  message: string;
  result: T;
  timestamp?: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  sortBy: string;
  queryTimeMs?: number;
}

export interface ApiError {
  code?: number;
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

// ── UI Types ─────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}
