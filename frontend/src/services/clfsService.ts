import axiosClient from '@services/api/axiosClient';
import { AUTH_ENDPOINTS, IMAGE_ENDPOINTS, POST_ENDPOINTS } from '@services/api/apiEndpoints';
import {
  ALLOWED_EMAIL_DOMAINS,
  CLOSED_POST_STATUSES,
  DEFAULT_CATEGORIES,
  DEFAULT_LOCATIONS,
  STORAGE_KEYS,
  UPLOAD_CONSTRAINTS,
  formatLocationLabel,
  isAdminRole,
} from '@constants/index';
import { DEMO_USERS, INITIAL_DEMO_CLAIMS, INITIAL_DEMO_POSTS } from '@services/mockData';
import type {
  AdminStatistics,
  ApiResponse,
  AuthResponse,
  CategoryInfo,
  ClaimRequest,
  CreateClaimDto,
  CreatePostDto,
  HotspotItem,
  ImageUploadResponse,
  LocationInfo,
  MonthlyStatPoint,
  PageResponse,
  Post,
  PostFilters,
  PostStatus,
  UpdatePostDto,
  User,
  UserRole,
  UserStatus,
} from '@/types';

// ── Local Storage Helpers for Seamless Offline / WBS 4-5 Demo ─
function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in private browsing
  }
}

function isDemoSession(): boolean {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  return !token || token.startsWith('demo-jwt-');
}

function getDemoUsers(): User[] {
  return readStore<User[]>(STORAGE_KEYS.DEMO_USERS, DEMO_USERS);
}

function saveDemoUsers(users: User[]): void {
  writeStore(STORAGE_KEYS.DEMO_USERS, users);
}

function getDemoPosts(): Post[] {
  return readStore<Post[]>(STORAGE_KEYS.DEMO_POSTS, INITIAL_DEMO_POSTS);
}

function saveDemoPosts(posts: Post[]): void {
  writeStore(STORAGE_KEYS.DEMO_POSTS, posts);
}

function getDemoClaims(): ClaimRequest[] {
  return readStore<ClaimRequest[]>(STORAGE_KEYS.DEMO_CLAIMS, INITIAL_DEMO_CLAIMS);
}

function saveDemoClaims(claims: ClaimRequest[]): void {
  writeStore(STORAGE_KEYS.DEMO_CLAIMS, claims);
}

function getDemoCategories(): CategoryInfo[] {
  return readStore<CategoryInfo[]>(STORAGE_KEYS.DEMO_CATEGORIES, DEFAULT_CATEGORIES);
}

function saveDemoCategories(categories: CategoryInfo[]): void {
  writeStore(STORAGE_KEYS.DEMO_CATEGORIES, categories);
}

function getDemoLocations(): LocationInfo[] {
  return readStore<LocationInfo[]>(STORAGE_KEYS.DEMO_LOCATIONS, DEFAULT_LOCATIONS);
}

function saveDemoLocations(locations: LocationInfo[]): void {
  writeStore(STORAGE_KEYS.DEMO_LOCATIONS, locations);
}

function getCurrentStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function normalizeVietnamese(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function isValidSchoolEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf('@');
  if (atIndex < 1) return false;
  const domain = trimmed.slice(atIndex + 1);
  return ALLOWED_EMAIL_DOMAINS.some((allowed) => domain === allowed || domain.endsWith(`.${allowed}`));
}

// ── 1. AUTHENTICATION SERVICE (UC-03) ────────────────────
export const authService = {
  async loginWithGoogleIdToken(idToken: string): Promise<AuthResponse> {
    const { data } = await axiosClient.post<ApiResponse<AuthResponse>>(AUTH_ENDPOINTS.GOOGLE_LOGIN, {
      idToken,
    });
    return data.result;
  },

  async fetchMe(): Promise<User> {
    if (isDemoSession()) {
      const current = getCurrentStoredUser();
      if (!current) throw { message: 'Chưa xác thực đăng nhập', status: 401, code: 1004 };
      const fresh = getDemoUsers().find((u) => u.userId === current.userId);
      if (!fresh) throw { message: 'Không tìm thấy người dùng', status: 404, code: 1003 };
      if (fresh.status === 'LOCKED') {
        throw { message: 'Tài khoản của bạn đã bị khóa do vi phạm quy định sử dụng', status: 403, code: 1010 };
      }
      return fresh;
    }
    const { data } = await axiosClient.get<ApiResponse<User>>(AUTH_ENDPOINTS.ME);
    return data.result;
  },

  async loginDemoByEmail(email: string): Promise<AuthResponse> {
    const normalized = email.trim().toLowerCase();
    if (!isValidSchoolEmail(normalized)) {
      throw {
        code: 1009,
        status: 403,
        message: 'Chỉ chấp nhận tài khoản email trường học (@ut.edu.vn hoặc @uth.edu.vn)',
      };
    }

    const users = getDemoUsers();
    let found = users.find((u) => u.email.toLowerCase() === normalized);
    if (!found) {
      const localPart = normalized.split('@')[0];
      const mssvMatch = localPart.match(/(\d{8,12})/);
      const nextId = Math.max(...users.map((u) => u.userId), 10) + 1;
      found = {
        userId: nextId,
        email: normalized,
        fullName: mssvMatch ? `Sinh viên ${mssvMatch[1]}` : localPart,
        studentId: mssvMatch ? mssvMatch[1] : null,
        phoneNumber: '0901234000',
        role: 'STUDENT',
        status: 'ACTIVE',
      };
      saveDemoUsers([...users, found]);
    }

    if (found.status === 'LOCKED') {
      throw {
        code: 1010,
        status: 403,
        message: 'Tài khoản của bạn đã bị khóa do vi phạm quy định sử dụng',
      };
    }

    return {
      accessToken: `demo-jwt-${found.role.toLowerCase()}-${found.userId}`,
      tokenType: 'Bearer',
      expiresIn: 86400,
      user: found,
    };
  },

  getDemoAccounts(): User[] {
    return getDemoUsers();
  },
};

// ── 2. CATALOG SERVICE (8 Categories & UTH 3-Campus Locations) ─
export const catalogService = {
  getCategories(): CategoryInfo[] {
    return getDemoCategories();
  },

  getLocations(): LocationInfo[] {
    return getDemoLocations();
  },

  saveCategory(payload: { categoryId?: number; categoryName: string; icon?: string }): CategoryInfo {
    const name = payload.categoryName.trim();
    if (!name) throw { status: 400, message: 'Tên danh mục không được để trống' };
    const list = getDemoCategories();
    const duplicate = list.find(
      (c) =>
        normalizeVietnamese(c.categoryName) === normalizeVietnamese(name) &&
        c.categoryId !== payload.categoryId,
    );
    if (duplicate) {
      throw { status: 400, message: `Danh mục "${name}" đã tồn tại trong hệ thống` };
    }

    if (payload.categoryId) {
      const updatedList = list.map((c) =>
        c.categoryId === payload.categoryId
          ? { ...c, categoryName: name, icon: payload.icon ?? c.icon }
          : c,
      );
      saveDemoCategories(updatedList);
      return updatedList.find((c) => c.categoryId === payload.categoryId)!;
    }

    const nextId = Math.max(0, ...list.map((c) => c.categoryId)) + 1;
    const created: CategoryInfo = { categoryId: nextId, categoryName: name, icon: payload.icon || 'other' };
    saveDemoCategories([...list, created]);
    return created;
  },

  saveLocation(payload: { locationId?: number; buildingName: string; floor?: string; roomZone: string }): LocationInfo {
    const buildingName = payload.buildingName.trim();
    const floor = payload.floor?.trim() || null;
    const roomZone = payload.roomZone.trim();
    if (!buildingName || !roomZone) {
      throw { status: 400, message: 'Tên tòa nhà và Phòng/Khu vực không được để trống' };
    }

    const list = getDemoLocations();
    const duplicate = list.find(
      (l) =>
        normalizeVietnamese(l.buildingName) === normalizeVietnamese(buildingName) &&
        normalizeVietnamese(l.floor ?? '') === normalizeVietnamese(floor ?? '') &&
        normalizeVietnamese(l.roomZone) === normalizeVietnamese(roomZone) &&
        l.locationId !== payload.locationId,
    );
    if (duplicate) {
      throw { status: 400, message: 'Tổ hợp Tòa nhà + Tầng + Phòng/Khu vực đã tồn tại' };
    }

    if (payload.locationId) {
      const updatedList = list.map((l) =>
        l.locationId === payload.locationId ? { ...l, buildingName, floor, roomZone } : l,
      );
      saveDemoLocations(updatedList);
      return updatedList.find((l) => l.locationId === payload.locationId)!;
    }

    const nextId = Math.max(0, ...list.map((l) => l.locationId)) + 1;
    const created: LocationInfo = { locationId: nextId, buildingName, floor, roomZone };
    saveDemoLocations([...list, created]);
    return created;
  },
};

// ── 3. IMAGE UPLOAD SERVICE (UC-04 & CON-02) ─────────────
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

    if (!isDemoSession()) {
      try {
        const formData = new FormData();
        files.forEach((f) => formData.append('files', f));
        const { data } = await axiosClient.post<ApiResponse<ImageUploadResponse[]>>(
          IMAGE_ENDPOINTS.UPLOAD,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } },
        );
        return data.result;
      } catch (err) {
        // Fallback to local compressed preview if backend is unreachable
        if ((err as { status?: number })?.status && (err as { status: number }).status !== 0) {
          throw err;
        }
      }
    }

    // Client-side canvas resize/compress fallback (<= 1280px, JPEG 0.75) matching Backend Thumbnailator
    return Promise.all(files.map((file) => compressLocallyForDemo(file)));
  },
};

function compressLocallyForDemo(file: File): Promise<ImageUploadResponse> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject({ status: 500, message: 'Không thể đọc tệp ảnh' });
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject({ status: 400, message: 'Định dạng ảnh không hợp lệ' });
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.75);
        const compressedBytes = Math.round((compressedDataUrl.length * 3) / 4);
        const finalUrl = compressedBytes < file.size ? compressedDataUrl : String(reader.result);
        const finalSize = Math.min(compressedBytes, file.size);
        const saved = file.size > 0 ? Math.max(0, (1 - finalSize / file.size) * 100) : 0;

        resolve({
          originalFileName: file.name,
          imageUrl: finalUrl,
          storageProvider: 'LOCAL',
          originalSizeBytes: file.size,
          compressedSizeBytes: finalSize,
          compressionRatio: `-${saved.toFixed(1)}%`,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// ── 4. POST SERVICE (UC-01, UC-02, UC-04, UC-05, UC-06) ──
export const postService = {
  async searchPosts(filters: PostFilters): Promise<PageResponse<Post>> {
    const started = performance.now();

    if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      throw {
        code: 1022,
        status: 400,
        message: 'Ngày bắt đầu không được lớn hơn ngày kết thúc',
      };
    }

    // Attempt real Backend GET /api/posts first when available and not asking exclusively for demo mutations
    if (!isDemoSession()) {
      try {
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
        return data.result;
      } catch (err) {
        if ((err as { status?: number })?.status && (err as { status: number }).status !== 0) {
          throw err;
        }
      }
    }

    // Local Hybrid Search + 4-Criteria Filter + 3-Mode Sort matching ItemPostRepositoryImpl
    let posts = [...getDemoPosts()];
    const rawStatus = filters.status || '';

    if (!rawStatus) {
      posts = posts.filter((p) => ['APPROVED', 'CLAIMED', 'RESOLVED'].includes(p.status));
      if (filters.itemType) posts = posts.filter((p) => p.itemType === filters.itemType);
    } else if (rawStatus === 'LOST') {
      posts = posts.filter((p) => p.itemType === 'LOST' && p.status === 'APPROVED');
    } else if (rawStatus === 'FOUND') {
      posts = posts.filter((p) => p.itemType === 'FOUND' && p.status === 'APPROVED');
    } else if (rawStatus === 'RETURNED') {
      posts = posts.filter((p) => ['RESOLVED', 'CLAIMED'].includes(p.status));
      if (filters.itemType) posts = posts.filter((p) => p.itemType === filters.itemType);
    } else if (rawStatus === 'ALL') {
      if (filters.itemType) posts = posts.filter((p) => p.itemType === filters.itemType);
    } else {
      posts = posts.filter((p) => p.status === rawStatus);
      if (filters.itemType) posts = posts.filter((p) => p.itemType === filters.itemType);
    }

    if (filters.categoryId) {
      posts = posts.filter((p) => p.category.categoryId === filters.categoryId);
    }
    if (filters.locationId) {
      posts = posts.filter((p) => p.location.locationId === filters.locationId);
    }
    if (filters.buildingName?.trim()) {
      const bNorm = normalizeVietnamese(filters.buildingName);
      posts = posts.filter((p) => normalizeVietnamese(p.location.buildingName).includes(bNorm));
    }
    if (filters.fromDate) {
      const fromTs = new Date(`${filters.fromDate}T00:00:00`).getTime();
      posts = posts.filter((p) => new Date(p.incidentDate).getTime() >= fromTs);
    }
    if (filters.toDate) {
      const toEnd = new Date(`${filters.toDate}T23:59:59`).getTime();
      posts = posts.filter((p) => new Date(p.incidentDate).getTime() <= toEnd);
    }

    const kw = filters.keyword?.trim() ?? '';
    const hasKeyword = kw.length > 0;

    if (hasKeyword) {
      const normKw = normalizeVietnamese(kw);
      const tokens = normKw.split(/\s+/).filter(Boolean);
      const scored: Post[] = [];
      for (const p of posts) {
        const titleNorm = normalizeVietnamese(p.title);
        const descNorm = normalizeVietnamese(p.description);
        const locNorm = normalizeVietnamese(formatLocationLabel(p.location));
        const allMatch = tokens.every(
          (t) => titleNorm.includes(t) || descNorm.includes(t) || locNorm.includes(t),
        );
        if (allMatch) {
          let score = 0;
          if (titleNorm.includes(normKw)) score += 3.0;
          tokens.forEach((t) => {
            if (titleNorm.includes(t)) score += 1.5;
            if (descNorm.includes(t)) score += 0.8;
          });
          scored.push({ ...p, relevanceScore: Number(score.toFixed(2)) });
        }
      }
      posts = scored;
    } else {
      posts = posts.map((p) => ({ ...p, relevanceScore: null }));
    }

    const effectiveSort =
      filters.sortBy === 'RELEVANCE' && !hasKeyword
        ? 'NEWEST'
        : filters.sortBy || (hasKeyword ? 'RELEVANCE' : 'NEWEST');

    posts.sort((a, b) => {
      if (effectiveSort === 'OLDEST') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (effectiveSort === 'RELEVANCE' && hasKeyword) {
        const diff = (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const page = Math.max(0, filters.page ?? 0);
    const size = Math.min(100, Math.max(1, filters.size ?? 12));
    const totalElements = posts.length;
    const totalPages = totalElements === 0 ? 0 : Math.ceil(totalElements / size);
    const items = posts.slice(page * size, page * size + size);

    return {
      items,
      page,
      size,
      totalElements,
      totalPages,
      hasNext: page + 1 < totalPages,
      hasPrevious: page > 0 && totalPages > 0,
      sortBy: effectiveSort,
      queryTimeMs: Math.max(4, Math.round(performance.now() - started)),
    };
  },

  async getPostById(postId: number): Promise<Post> {
    if (!isDemoSession()) {
      try {
        const { data } = await axiosClient.get<ApiResponse<Post>>(POST_ENDPOINTS.DETAIL(postId));
        return data.result;
      } catch (err) {
        if ((err as { status?: number })?.status && (err as { status: number }).status !== 0) {
          throw err;
        }
      }
    }
    const found = getDemoPosts().find((p) => p.postId === postId);
    if (!found) throw { code: 1016, status: 404, message: 'Không tìm thấy bài đăng yêu cầu' };
    return found;
  },

  async createPost(dto: CreatePostDto, currentUser: User): Promise<Post> {
    if (currentUser.status === 'LOCKED') {
      throw { code: 1010, status: 403, message: 'Tài khoản của bạn đã bị khóa do vi phạm quy định sử dụng' };
    }
    if (!isValidSchoolEmail(currentUser.email)) {
      throw { code: 1009, status: 403, message: 'Chỉ chấp nhận tài khoản email trường học (@ut.edu.vn)' };
    }

    if (!isDemoSession()) {
      try {
        const { data } = await axiosClient.post<ApiResponse<Post>>(POST_ENDPOINTS.CREATE, dto);
        return data.result;
      } catch (err) {
        if ((err as { status?: number })?.status && (err as { status: number }).status !== 0) {
          throw err;
        }
      }
    }

    const category = getDemoCategories().find((c) => c.categoryId === dto.categoryId);
    if (!category) throw { code: 1017, status: 404, message: 'Không tìm thấy danh mục đồ vật' };
    const location = getDemoLocations().find((l) => l.locationId === dto.locationId);
    if (!location) throw { code: 1018, status: 404, message: 'Không tìm thấy địa điểm trong trường' };

    const urls = (dto.imageUrls ?? []).map((u) => u.trim()).filter(Boolean);
    if (urls.length > 3) throw { code: 1012, status: 400, message: 'Mỗi bài đăng chỉ được đính kèm tối đa 3 ảnh' };

    const list = getDemoPosts();
    const nextId = Math.max(100, ...list.map((p) => p.postId)) + 1;
    const autoApproved = isAdminRole(currentUser.role);
    const nowIso = new Date().toISOString();

    const created: Post = {
      postId: nextId,
      title: dto.title.trim(),
      itemType: dto.itemType,
      description: dto.description.trim(),
      incidentDate: dto.incidentDate,
      status: autoApproved ? 'APPROVED' : 'PENDING',
      createdAt: nowIso,
      isStoragePost: autoApproved && dto.itemType === 'FOUND',
      handoverBy: dto.handoverBy?.trim() || null,
      handoverCode: autoApproved && dto.handoverBy ? `BB-UTH-${nextId}` : null,
      category,
      location,
      author: {
        userId: currentUser.userId,
        fullName: currentUser.fullName,
        email: currentUser.email,
        studentId: currentUser.studentId,
        role: currentUser.role,
      },
      images: urls.map((url, idx) => ({ imageId: nextId * 10 + idx, imageUrl: url })),
      imageUrls: urls,
    };

    saveDemoPosts([created, ...list]);
    return created;
  },

  async updatePost(postId: number, dto: UpdatePostDto, currentUser: User): Promise<Post> {
    if (!isDemoSession()) {
      try {
        const { data } = await axiosClient.put<ApiResponse<Post>>(POST_ENDPOINTS.UPDATE(postId), dto);
        return data.result;
      } catch (err) {
        if ((err as { status?: number })?.status && (err as { status: number }).status !== 0) {
          throw err;
        }
      }
    }

    const list = getDemoPosts();
    const target = list.find((p) => p.postId === postId);
    if (!target) throw { code: 1016, status: 404, message: 'Không tìm thấy bài đăng yêu cầu' };
    if (target.author.userId !== currentUser.userId) {
      throw { code: 1019, status: 403, message: 'Bạn chỉ có quyền thao tác trên bài đăng của chính mình' };
    }
    if (CLOSED_POST_STATUSES.includes(target.status)) {
      throw {
        code: 1020,
        status: 400,
        message: 'Không thể chỉnh sửa bài đăng đã đóng hoặc đã hoàn tất trao trả',
      };
    }

    const category = getDemoCategories().find((c) => c.categoryId === dto.categoryId);
    if (!category) throw { code: 1017, status: 404, message: 'Không tìm thấy danh mục đồ vật' };
    const location = getDemoLocations().find((l) => l.locationId === dto.locationId);
    if (!location) throw { code: 1018, status: 404, message: 'Không tìm thấy địa điểm trong trường' };

    const urls = dto.imageUrls !== undefined ? dto.imageUrls.map((u) => u.trim()).filter(Boolean) : target.imageUrls;
    if (urls.length > 3) throw { code: 1012, status: 400, message: 'Mỗi bài đăng chỉ được đính kèm tối đa 3 ảnh' };

    const updated: Post = {
      ...target,
      title: dto.title.trim(),
      itemType: dto.itemType,
      category,
      location,
      incidentDate: dto.incidentDate,
      description: dto.description.trim(),
      imageUrls: urls,
      images: urls.map((url, idx) => ({ imageId: postId * 10 + idx, imageUrl: url })),
    };

    saveDemoPosts(list.map((p) => (p.postId === postId ? updated : p)));
    return updated;
  },

  async updatePostStatusByAuthor(postId: number, status: 'RESOLVED' | 'CLAIMED', currentUser: User): Promise<Post> {
    if (!isDemoSession()) {
      try {
        const { data } = await axiosClient.patch<ApiResponse<Post>>(POST_ENDPOINTS.STATUS(postId), { status });
        return data.result;
      } catch (err) {
        if ((err as { status?: number })?.status && (err as { status: number }).status !== 0) {
          throw err;
        }
      }
    }

    const list = getDemoPosts();
    const target = list.find((p) => p.postId === postId);
    if (!target) throw { code: 1016, status: 404, message: 'Không tìm thấy bài đăng yêu cầu' };
    if (target.author.userId !== currentUser.userId) {
      throw { code: 1019, status: 403, message: 'Bạn chỉ có quyền thao tác trên bài đăng của chính mình' };
    }
    if (target.status === 'REJECTED' || target.status === 'EXPIRED') {
      throw { code: 1020, status: 400, message: 'Không thể cập nhật bài đăng đã bị từ chối hoặc hết hạn' };
    }

    const updated: Post = { ...target, status };
    saveDemoPosts(list.map((p) => (p.postId === postId ? updated : p)));
    return updated;
  },

  async deletePost(postId: number, currentUser: User): Promise<void> {
    if (!isDemoSession()) {
      try {
        await axiosClient.delete(POST_ENDPOINTS.DELETE(postId));
        return;
      } catch (err) {
        if ((err as { status?: number })?.status && (err as { status: number }).status !== 0) {
          throw err;
        }
      }
    }

    const list = getDemoPosts();
    const target = list.find((p) => p.postId === postId);
    if (!target) throw { code: 1016, status: 404, message: 'Không tìm thấy bài đăng yêu cầu' };
    if (target.author.userId !== currentUser.userId) {
      throw { code: 1019, status: 403, message: 'Bạn chỉ có quyền thao tác trên bài đăng của chính mình' };
    }
    saveDemoPosts(list.filter((p) => p.postId !== postId));
    saveDemoClaims(getDemoClaims().filter((c) => c.postId !== postId));
  },

  async getMyPosts(userId: number): Promise<Post[]> {
    return getDemoPosts()
      .filter((p) => p.author.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
};

// ── 5. CLAIM VERIFICATION SERVICE (UC-07, UC-08, UC-11) ──
export const claimService = {
  async createClaim(dto: CreateClaimDto, currentUser: User): Promise<ClaimRequest> {
    if (currentUser.status === 'LOCKED') {
      throw { code: 1010, status: 403, message: 'Tài khoản của bạn đã bị khóa do vi phạm quy định sử dụng' };
    }
    const post = await postService.getPostById(dto.postId);
    if (post.itemType !== 'FOUND' || post.status !== 'APPROVED') {
      throw { code: 1020, status: 400, message: 'Bài đăng đã đóng hoặc không thuộc loại Nhặt được (FOUND)' };
    }
    if (post.author.userId === currentUser.userId) {
      throw { status: 400, message: 'Bạn không thể gửi yêu cầu nhận đồ trên bài đăng của chính mình' };
    }
    const proof = dto.proofDescription.trim();
    if (proof.length < 15 || proof.length > 2000) {
      throw { status: 400, message: 'Mô tả bằng chứng xác minh phải từ 15 đến 2000 ký tự' };
    }

    const claims = getDemoClaims();
    const existingPending = claims.find(
      (c) =>
        c.postId === dto.postId &&
        c.claimantUserId === currentUser.userId &&
        c.status === 'SUBMITTED',
    );
    if (existingPending) {
      throw {
        status: 400,
        message: 'Bạn đã gửi yêu cầu nhận đồ cho bài đăng này và đang chờ người nhặt xét duyệt',
      };
    }

    const nextId = Math.max(500, ...claims.map((c) => c.claimId)) + 1;
    const created: ClaimRequest = {
      claimId: nextId,
      postId: post.postId,
      postTitle: post.title,
      postItemType: post.itemType,
      postStatus: post.status,
      postLocationLabel: formatLocationLabel(post.location),
      postImageUrl: post.imageUrls[0],
      postAuthorId: post.author.userId,
      postAuthorName: post.author.fullName,
      postAuthorEmail: post.author.email,
      claimantUserId: currentUser.userId,
      claimantName: currentUser.fullName,
      claimantEmail: currentUser.email,
      claimantStudentId: currentUser.studentId,
      proofDescription: proof,
      proofAttachmentUrl: dto.proofAttachmentUrl || null,
      status: 'SUBMITTED',
      escalatedToAdmin: false,
      createdAt: new Date().toISOString(),
    };

    saveDemoClaims([created, ...claims]);
    return created;
  },

  async getMySubmittedClaims(userId: number): Promise<ClaimRequest[]> {
    return getDemoClaims()
      .filter((c) => c.claimantUserId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getIncomingClaimsForAuthor(userId: number): Promise<ClaimRequest[]> {
    return getDemoClaims()
      .filter((c) => c.postAuthorId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async processClaim(
    claimId: number,
    action: 'ACCEPTED' | 'REJECTED' | 'ESCALATE',
    currentUser: User,
    escalateNote?: string,
  ): Promise<ClaimRequest> {
    const claims = getDemoClaims();
    const target = claims.find((c) => c.claimId === claimId);
    if (!target) throw { status: 404, message: 'Không tìm thấy yêu cầu nhận đồ' };

    const canProcess = target.postAuthorId === currentUser.userId || isAdminRole(currentUser.role);
    if (!canProcess) {
      throw { code: 1005, status: 403, message: 'Bạn không có quyền xử lý yêu cầu nhận đồ này' };
    }
    if (target.status !== 'SUBMITTED') {
      throw { status: 400, message: 'Yêu cầu nhận đồ này đã được xử lý trước đó' };
    }

    const nowIso = new Date().toISOString();

    if (action === 'ESCALATE') {
      const escalated: ClaimRequest = {
        ...target,
        escalatedToAdmin: true,
        escalateNote:
          escalateNote?.trim() ||
          'Tác giả chuyển giao yêu cầu cho Đội Bảo vệ / Phòng CTSV hỗ trợ xác minh trực tiếp.',
      };
      saveDemoClaims(claims.map((c) => (c.claimId === claimId ? escalated : c)));
      return escalated;
    }

    if (action === 'REJECTED') {
      const rejected: ClaimRequest = {
        ...target,
        status: 'REJECTED',
        processedAt: nowIso,
      };
      saveDemoClaims(claims.map((c) => (c.claimId === claimId ? rejected : c)));
      return rejected;
    }

    // ACCEPTED: BR-CLM-03 & BR-CLM-04
    const users = getDemoUsers();
    const authorUser = users.find((u) => u.userId === target.postAuthorId);
    const claimantUser = users.find((u) => u.userId === target.claimantUserId);

    const updatedClaims = claims.map((c) => {
      if (c.claimId === claimId) {
        return {
          ...c,
          status: 'ACCEPTED' as const,
          postStatus: 'CLAIMED' as PostStatus,
          postAuthorPhone: authorUser?.phoneNumber ?? '0901234567',
          claimantPhone: claimantUser?.phoneNumber ?? '0918765432',
          processedAt: nowIso,
        };
      }
      // Auto-reject all other SUBMITTED claims on the same post
      if (c.postId === target.postId && c.status === 'SUBMITTED') {
        return {
          ...c,
          status: 'REJECTED' as const,
          postStatus: 'CLAIMED' as PostStatus,
          processedAt: nowIso,
        };
      }
      return c;
    });
    saveDemoClaims(updatedClaims);

    // Sync ItemPost.Status = CLAIMED
    const posts = getDemoPosts();
    saveDemoPosts(posts.map((p) => (p.postId === target.postId ? { ...p, status: 'CLAIMED' } : p)));

    return updatedClaims.find((c) => c.claimId === claimId)!;
  },
};

// ── 6. ADMIN / SECURITY / SAC SERVICE (UC-09..14) ────────
export const adminService = {
  async getAllPostsForModeration(): Promise<Post[]> {
    return getDemoPosts().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  async moderatePost(
    postId: number,
    decision: 'APPROVED' | 'REJECTED',
    reason: string | undefined,
    actor: User,
  ): Promise<Post> {
    if (!isAdminRole(actor.role)) {
      throw { code: 1005, status: 403, message: 'Chỉ SECURITY, SAC hoặc ADMIN mới được kiểm duyệt bài đăng' };
    }
    if (decision === 'REJECTED' && !reason?.trim()) {
      throw { status: 400, message: 'Vui lòng nhập lý do từ chối duyệt bài để thông báo cho sinh viên' };
    }
    const list = getDemoPosts();
    const target = list.find((p) => p.postId === postId);
    if (!target) throw { code: 1016, status: 404, message: 'Không tìm thấy bài đăng' };
    if (target.status !== 'PENDING') {
      throw { status: 400, message: 'Bài đăng này đã được xử lý trước đó' };
    }

    const updated: Post = {
      ...target,
      status: decision,
      rejectReason: decision === 'REJECTED' ? reason?.trim() : null,
    };
    saveDemoPosts(list.map((p) => (p.postId === postId ? updated : p)));
    return updated;
  },

  async getDisputedClaims(): Promise<ClaimRequest[]> {
    return getDemoClaims()
      .filter((c) => c.escalatedToAdmin || c.postAuthorId === 4 || c.postAuthorId === 5)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getUsers(): Promise<User[]> {
    return getDemoUsers();
  },

  async updateUserStatus(userId: number, status: UserStatus, actor: User): Promise<User> {
    if (actor.role !== 'ADMIN') {
      throw { code: 1005, status: 403, message: 'Chỉ Quản trị viên (ADMIN) mới có quyền khóa/mở khóa tài khoản' };
    }
    if (actor.userId === userId) {
      throw { status: 400, message: 'Bạn không thể tự khóa tài khoản đang đăng nhập' };
    }
    const users = getDemoUsers();
    const target = users.find((u) => u.userId === userId);
    if (!target) throw { code: 1003, status: 404, message: 'Không tìm thấy người dùng' };

    const updated: User = { ...target, status };
    saveDemoUsers(users.map((u) => (u.userId === userId ? updated : u)));
    return updated;
  },

  async updateUserRole(userId: number, role: UserRole, actor: User): Promise<User> {
    if (actor.role !== 'ADMIN') {
      throw { code: 1005, status: 403, message: 'Chỉ Quản trị viên (ADMIN) mới có quyền phân vai trò' };
    }
    const users = getDemoUsers();
    const target = users.find((u) => u.userId === userId);
    if (!target) throw { code: 1003, status: 404, message: 'Không tìm thấy người dùng' };
    const updated: User = { ...target, role };
    saveDemoUsers(users.map((u) => (u.userId === userId ? updated : u)));
    return updated;
  },

  async getStatistics(month: number, year: number): Promise<AdminStatistics> {
    const posts = getDemoPosts();
    const claims = getDemoClaims();
    const validPosts = posts.filter((p) => p.status !== 'PENDING' && p.status !== 'REJECTED');

    const totalApprovedPosts = validPosts.length;
    const totalLostPosts = validPosts.filter((p) => p.itemType === 'LOST').length;
    const totalFoundPosts = validPosts.filter((p) => p.itemType === 'FOUND').length;
    const totalReturnedPosts = validPosts.filter((p) =>
      ['RESOLVED', 'CLAIMED'].includes(p.status),
    ).length;
    const pendingModerationCount = posts.filter((p) => p.status === 'PENDING').length;
    const disputedClaimsCount = claims.filter((c) => c.escalatedToAdmin && c.status === 'SUBMITTED').length;

    const returnRatePercent =
      totalApprovedPosts > 0 ? Math.round((totalReturnedPosts / totalApprovedPosts) * 100) : 0;

    // Hotspot analysis (BR-RPT-01: exclude PENDING & REJECTED)
    const locMap = new Map<number, HotspotItem>();
    validPosts.forEach((p) => {
      const current = locMap.get(p.location.locationId) ?? {
        locationId: p.location.locationId,
        buildingName: p.location.buildingName,
        roomZone: p.location.roomZone,
        lostCount: 0,
        returnedCount: 0,
      };
      if (p.itemType === 'LOST') current.lostCount += 1;
      else current.lostCount += 0.5; // Weight campus incident concentration
      if (['RESOLVED', 'CLAIMED'].includes(p.status)) current.returnedCount += 1;
      locMap.set(p.location.locationId, current);
    });

    // Enrich with realistic baseline campus hotspot metrics so the dashboard is informative immediately
    const findSpotLoc = (buildingSubstr: string, roomZone: string) =>
      DEFAULT_LOCATIONS.find(
        (l) => l.buildingName.includes(buildingSubstr) && l.roomZone === roomZone,
      ) ?? DEFAULT_LOCATIONS[0];

    const spotSeeds: Array<{ buildingSubstr: string; roomZone: string; lostCount: number; returnedCount: number }> = [
      { buildingSubstr: 'UTH-01 (Võ Oanh) • Khu tiện ích', roomZone: 'Nhà ăn', lostCount: 28, returnedCount: 21 },
      { buildingSubstr: 'UTH-01 (Võ Oanh) • Khu tiện ích', roomZone: 'Thư viện', lostCount: 24, returnedCount: 19 },
      { buildingSubstr: 'UTH-01 (Võ Oanh) • Khu tiện ích', roomZone: 'Bãi giữ xe', lostCount: 21, returnedCount: 12 },
      { buildingSubstr: 'UTH-01 (Võ Oanh) • Tòa A', roomZone: 'Sảnh chung Tòa A', lostCount: 17, returnedCount: 14 },
      { buildingSubstr: 'UTH-01 (Võ Oanh) • Tòa B', roomZone: 'Phòng B205', lostCount: 14, returnedCount: 11 },
      { buildingSubstr: 'UTH-03 (Tô Ký) • Khu tiện ích', roomZone: 'Sân thể thao', lostCount: 11, returnedCount: 7 },
    ];

    const baselineHotspots: HotspotItem[] = spotSeeds.map((seed) => {
      const l = findSpotLoc(seed.buildingSubstr, seed.roomZone);
      return {
        locationId: l.locationId,
        buildingName: l.buildingName,
        roomZone: l.roomZone,
        lostCount: seed.lostCount,
        returnedCount: seed.returnedCount,
      };
    });

    const hotspots = baselineHotspots
      .map((item) => {
        const live = locMap.get(item.locationId);
        return {
          ...item,
          lostCount: Math.round(item.lostCount + (live?.lostCount ?? 0)),
          returnedCount: item.returnedCount + (live?.returnedCount ?? 0),
        };
      })
      .sort((a, b) => b.lostCount - a.lostCount);

    const monthlyTrend: MonthlyStatPoint[] = [
      { month: 'T7',  lostCount: 38, foundCount: 29, returnedCount: 41, returnRate: 61 },
      { month: 'T8',  lostCount: 44, foundCount: 35, returnedCount: 52, returnRate: 66 },
      { month: 'T9',  lostCount: 62, foundCount: 48, returnedCount: 75, returnRate: 68 },
      { month: 'T10', lostCount: 55, foundCount: 46, returnedCount: 73, returnRate: 72 },
      { month: 'T11', lostCount: 49, foundCount: 44, returnedCount: 71, returnRate: 76 },
      {
        month: `T${month}`,
        lostCount: 32 + totalLostPosts,
        foundCount: 30 + totalFoundPosts,
        returnedCount: 48 + totalReturnedPosts,
        returnRate: Math.min(98, Math.round(((48 + totalReturnedPosts) / Math.max(1, 62 + totalApprovedPosts)) * 100)),
      },
    ];

    return {
      month,
      year,
      totalApprovedPosts,
      totalLostPosts,
      totalFoundPosts,
      totalReturnedPosts,
      pendingModerationCount,
      disputedClaimsCount,
      returnRatePercent,
      monthlyTrend,
      hotspots,
    };
  },
};
