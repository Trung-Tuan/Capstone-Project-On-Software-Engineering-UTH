import axiosClient from '@services/api/axiosClient';
import {
  ADMIN_ENDPOINTS,
  AUTH_ENDPOINTS,
  CATALOG_ENDPOINTS,
  CLAIM_ENDPOINTS,
  IMAGE_ENDPOINTS,
  POST_ENDPOINTS,
} from '@services/api/apiEndpoints';
import {
  ALLOWED_EMAIL_DOMAINS,
  UPLOAD_CONSTRAINTS,
  resolveMediaUrl,
} from '@constants/index';
import type {
  AdminStatistics,
  ApiResponse,
  AuthResponse,
  CategoryInfo,
  ClaimRequest,
  CreateClaimDto,
  CreatePostDto,
  ImageUploadResponse,
  LocationInfo,
  PageResponse,
  Post,
  PostFilters,
  UpdatePostDto,
  User,
  UserRole,
  UserStatus,
} from '@/types';

export function isValidSchoolEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf('@');
  if (atIndex < 1) return false;
  const domain = trimmed.slice(atIndex + 1);
  return ALLOWED_EMAIL_DOMAINS.some((allowed) => domain === allowed || domain.endsWith(`.${allowed}`));
}

function normalizePostMedia(post: Post): Post {
  return {
    ...post,
    imageUrls: (post.imageUrls ?? []).map((u) => resolveMediaUrl(u) ?? u),
    images: (post.images ?? []).map((img) => ({
      ...img,
      imageUrl: resolveMediaUrl(img.imageUrl) ?? img.imageUrl,
    })),
  };
}

function normalizeClaimMedia(claim: ClaimRequest): ClaimRequest {
  return {
    ...claim,
    postImageUrl: resolveMediaUrl(claim.postImageUrl),
    proofAttachmentUrl: resolveMediaUrl(claim.proofAttachmentUrl) ?? null,
  };
}

// ── 1. AUTHENTICATION SERVICE (UC-03 — 100% Real DB) ─────
export const authService = {
  async loginWithGoogleIdToken(idToken: string): Promise<AuthResponse> {
    const { data } = await axiosClient.post<ApiResponse<AuthResponse>>(AUTH_ENDPOINTS.GOOGLE_LOGIN, {
      idToken,
    });
    return data.result;
  },

  async loginWithSchoolEmail(payload: {
    email: string;
    fullName?: string;
    phoneNumber?: string;
  }): Promise<AuthResponse> {
    const { data } = await axiosClient.post<ApiResponse<AuthResponse>>(AUTH_ENDPOINTS.EMAIL_LOGIN, {
      email: payload.email.trim(),
      fullName: payload.fullName?.trim() || undefined,
      phoneNumber: payload.phoneNumber?.trim() || undefined,
    });
    return data.result;
  },

  async fetchMe(): Promise<User> {
    const { data } = await axiosClient.get<ApiResponse<User>>(AUTH_ENDPOINTS.ME);
    return data.result;
  },

  async updateProfile(payload: { fullName?: string; phoneNumber?: string }): Promise<User> {
    const { data } = await axiosClient.put<ApiResponse<User>>(AUTH_ENDPOINTS.ME, payload);
    return data.result;
  },
};

// ── 2. CATALOG SERVICE (Real MariaDB Category & Location) ─
let cachedCategories: CategoryInfo[] | null = null;
let cachedLocations: LocationInfo[] | null = null;

export const catalogService = {
  async getCategories(forceRefresh = false): Promise<CategoryInfo[]> {
    if (cachedCategories && !forceRefresh) return cachedCategories;
    const { data } = await axiosClient.get<ApiResponse<CategoryInfo[]>>(CATALOG_ENDPOINTS.CATEGORIES);
    cachedCategories = data.result ?? [];
    return cachedCategories;
  },

  async getLocations(forceRefresh = false): Promise<LocationInfo[]> {
    if (cachedLocations && !forceRefresh) return cachedLocations;
    const { data } = await axiosClient.get<ApiResponse<LocationInfo[]>>(CATALOG_ENDPOINTS.LOCATIONS);
    cachedLocations = data.result ?? [];
    return cachedLocations;
  },

  async saveCategory(payload: {
    categoryId?: number;
    categoryName: string;
    icon?: string;
  }): Promise<CategoryInfo> {
    const body = {
      categoryName: payload.categoryName.trim(),
      icon: payload.icon?.trim() || undefined,
    };
    const { data } = payload.categoryId
      ? await axiosClient.put<ApiResponse<CategoryInfo>>(
          ADMIN_ENDPOINTS.CATEGORY_DETAIL(payload.categoryId),
          body,
        )
      : await axiosClient.post<ApiResponse<CategoryInfo>>(ADMIN_ENDPOINTS.CATEGORIES, body);
    cachedCategories = null;
    return data.result;
  },

  async saveLocation(payload: {
    locationId?: number;
    buildingName: string;
    floor?: string;
    roomZone: string;
  }): Promise<LocationInfo> {
    const body = {
      buildingName: payload.buildingName.trim(),
      floor: payload.floor?.trim() || undefined,
      roomZone: payload.roomZone.trim(),
    };
    const { data } = payload.locationId
      ? await axiosClient.put<ApiResponse<LocationInfo>>(
          ADMIN_ENDPOINTS.LOCATION_DETAIL(payload.locationId),
          body,
        )
      : await axiosClient.post<ApiResponse<LocationInfo>>(ADMIN_ENDPOINTS.LOCATIONS, body);
    cachedLocations = null;
    return data.result;
  },
};

// ── 3. IMAGE UPLOAD SERVICE (Real Backend Multipart API) ─
export const imageService = {
  validateFiles(files: File[], existingCount = 0): string | null {
    if (existingCount + files.length > UPLOAD_CONSTRAINTS.MAX_FILES) {
      return 'Mỗi bài đăng chỉ được phép đính kèm tối đa 3 ảnh (Mã lỗi 1012)';
    }
    for (const file of files) {
      if (file.size > UPLOAD_CONSTRAINTS.MAX_FILE_SIZE) {
        return `Ảnh "${file.name}" vượt quá dung lượng tối đa 5MB (Mã lỗi 1013)`;
      }
      const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
      const validMime = (UPLOAD_CONSTRAINTS.ACCEPTED_TYPES as readonly string[]).includes(
        file.type.toLowerCase(),
      );
      const validExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
      if (!validMime || !validExt) {
        return `File "${file.name}" không hợp lệ. Chỉ chấp nhận ảnh JPG, JPEG, PNG, WEBP (Mã lỗi 1014)`;
      }
    }
    return null;
  },

  async uploadImages(files: File[]): Promise<ImageUploadResponse[]> {
    const validationErr = this.validateFiles(files);
    if (validationErr) throw { status: 400, message: validationErr };

    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    const { data } = await axiosClient.post<ApiResponse<ImageUploadResponse[]>>(
      IMAGE_ENDPOINTS.UPLOAD,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return (data.result ?? []).map((item) => ({
      ...item,
      imageUrl: resolveMediaUrl(item.imageUrl) ?? item.imageUrl,
    }));
  },
};

// ── 4. POST SERVICE (UC-01..06 — 100% Real DB) ───────────
export const postService = {
  async searchPosts(filters: PostFilters): Promise<PageResponse<Post>> {
    if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      throw {
        code: 1022,
        status: 400,
        message: 'Ngày bắt đầu không được lớn hơn ngày kết thúc',
      };
    }

    const params: Record<string, string | number> = {
      page: filters.page ?? 0,
      size: filters.size ?? 12,
    };
    if (filters.keyword?.trim()) params.keyword = filters.keyword.trim();
    if (filters.status) params.status = filters.status;
    if (filters.itemType) params.itemType = filters.itemType;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.locationId) params.locationId = filters.locationId;
    if (filters.buildingName?.trim()) params.buildingName = filters.buildingName.trim();
    if (filters.fromDate) params.fromDate = filters.fromDate;
    if (filters.toDate) params.toDate = filters.toDate;
    if (filters.sortBy) params.sortBy = filters.sortBy;

    const { data } = await axiosClient.get<ApiResponse<PageResponse<Post>>>(POST_ENDPOINTS.LIST, {
      params,
    });
    return {
      ...data.result,
      items: (data.result.items ?? []).map(normalizePostMedia),
    };
  },

  async getPostById(postId: number): Promise<Post> {
    const { data } = await axiosClient.get<ApiResponse<Post>>(POST_ENDPOINTS.DETAIL(postId));
    return normalizePostMedia(data.result);
  },

  async createPost(dto: CreatePostDto): Promise<Post> {
    const { data } = await axiosClient.post<ApiResponse<Post>>(POST_ENDPOINTS.CREATE, dto);
    return normalizePostMedia(data.result);
  },

  async updatePost(postId: number, dto: UpdatePostDto): Promise<Post> {
    const { data } = await axiosClient.put<ApiResponse<Post>>(POST_ENDPOINTS.UPDATE(postId), dto);
    return normalizePostMedia(data.result);
  },

  async updatePostStatusByAuthor(postId: number, status: 'RESOLVED' | 'CLAIMED'): Promise<Post> {
    const { data } = await axiosClient.patch<ApiResponse<Post>>(POST_ENDPOINTS.STATUS(postId), {
      status,
    });
    return normalizePostMedia(data.result);
  },

  async deletePost(postId: number): Promise<void> {
    await axiosClient.delete(POST_ENDPOINTS.DELETE(postId));
  },

  async getMyPosts(): Promise<Post[]> {
    const { data } = await axiosClient.get<ApiResponse<Post[]>>(POST_ENDPOINTS.MY_LIST);
    return (data.result ?? []).map(normalizePostMedia);
  },
};

// ── 5. CLAIM VERIFICATION SERVICE (UC-07, UC-08, UC-11) ──
export const claimService = {
  async createClaim(dto: CreateClaimDto): Promise<ClaimRequest> {
    const { data } = await axiosClient.post<ApiResponse<ClaimRequest>>(
      POST_ENDPOINTS.CLAIMS(dto.postId),
      {
        proofDescription: dto.proofDescription.trim(),
        proofAttachmentUrl: dto.proofAttachmentUrl || undefined,
      },
    );
    return normalizeClaimMedia(data.result);
  },

  async getMySubmittedClaims(): Promise<ClaimRequest[]> {
    const { data } = await axiosClient.get<ApiResponse<ClaimRequest[]>>(CLAIM_ENDPOINTS.MY_LIST);
    return (data.result ?? []).map(normalizeClaimMedia);
  },

  async getIncomingClaimsForAuthor(): Promise<ClaimRequest[]> {
    const { data } = await axiosClient.get<ApiResponse<ClaimRequest[]>>(CLAIM_ENDPOINTS.INCOMING);
    return (data.result ?? []).map(normalizeClaimMedia);
  },

  async processClaim(
    claimId: number,
    action: 'ACCEPTED' | 'REJECTED' | 'ESCALATE',
    escalateNote?: string,
  ): Promise<ClaimRequest> {
    const { data } = await axiosClient.patch<ApiResponse<ClaimRequest>>(
      CLAIM_ENDPOINTS.PROCESS(claimId),
      {
        action,
        escalateNote: escalateNote?.trim() || undefined,
      },
    );
    return normalizeClaimMedia(data.result);
  },
};

// ── 6. ADMIN / SECURITY / SAC SERVICE (UC-09..14) ────────
export const adminService = {
  async getAllPostsForModeration(): Promise<Post[]> {
    const { data } = await axiosClient.get<ApiResponse<Post[]>>(ADMIN_ENDPOINTS.ALL_POSTS);
    return (data.result ?? []).map(normalizePostMedia);
  },

  async moderatePost(
    postId: number,
    decision: 'APPROVED' | 'REJECTED',
    reason?: string,
  ): Promise<Post> {
    const { data } = await axiosClient.patch<ApiResponse<Post>>(
      ADMIN_ENDPOINTS.MODERATION(postId),
      {
        decision,
        reason: reason?.trim() || undefined,
      },
    );
    return normalizePostMedia(data.result);
  },

  async getDisputedClaims(): Promise<ClaimRequest[]> {
    const { data } = await axiosClient.get<ApiResponse<ClaimRequest[]>>(ADMIN_ENDPOINTS.CLAIMS);
    return (data.result ?? []).map(normalizeClaimMedia);
  },

  async getUsers(): Promise<User[]> {
    const { data } = await axiosClient.get<ApiResponse<User[]>>(ADMIN_ENDPOINTS.USERS);
    return data.result ?? [];
  },

  async updateUserStatus(userId: number, status: UserStatus): Promise<User> {
    const { data } = await axiosClient.patch<ApiResponse<User>>(
      ADMIN_ENDPOINTS.USER_STATUS(userId),
      { status },
    );
    return data.result;
  },

  async updateUserRole(userId: number, role: UserRole): Promise<User> {
    const { data } = await axiosClient.patch<ApiResponse<User>>(
      ADMIN_ENDPOINTS.USER_ROLE(userId),
      { role },
    );
    return data.result;
  },

  async getStatistics(month: number, year: number): Promise<AdminStatistics> {
    const { data } = await axiosClient.get<ApiResponse<AdminStatistics>>(
      ADMIN_ENDPOINTS.STATISTICS,
      { params: { month, year } },
    );
    return data.result;
  },
};
