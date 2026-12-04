import axiosClient from './api/axiosClient';
import {
  POST_ENDPOINTS,
  UPLOAD_ENDPOINTS,
  CATALOG_ENDPOINTS,
} from './api/apiEndpoints';
import type {
  ApiResponse,
  PageResponse,
  Post,
  CreatePostDto,
  UpdatePostDto,
  PostFilters,
  PostStatus,
  ImageUploadResponse,
  Category,
  Location,
} from '@types';

// Helper map backend PostResponse to frontend Post model
function mapPostResponse(p: Post): Post {
  const images = p.images || [];
  const imageUrls = p.imageUrls || images.map(img => img.imageUrl);

  // Category label & Location label
  const categoryLabel = typeof p.category === 'object' && p.category !== null
    ? p.category.categoryName
    : (p.category || 'Khác');

  const locationLabel = typeof p.location === 'object' && p.location !== null
    ? `${p.location.roomZone || ''} ${p.location.buildingName || ''}`.trim()
    : (p.location || 'Khuôn viên trường');

  // Author label
  const authorObj = typeof p.author === 'object' && p.author !== null ? p.author : undefined;
  const authorName = authorObj && 'fullName' in authorObj
    ? authorObj.fullName
    : (authorObj && 'name' in authorObj ? (authorObj as { name: string }).name : 'Sinh viên');

  const authorId = authorObj && 'userId' in authorObj
    ? authorObj.userId
    : (authorObj && 'id' in authorObj ? (authorObj as { id: string | number }).id : p.authorId);

  return {
    ...p,
    id: p.postId || p.id,
    type: p.itemType || p.type || 'LOST',
    date: p.incidentDate ? p.incidentDate.split('T')[0] : (p.date || ''),
    category: categoryLabel,
    location: locationLabel,
    imageUrls,
    author: {
      id: authorId || '',
      name: authorName,
      avatarUrl: authorObj?.avatarUrl,
    },
    authorId: String(authorId || ''),
  };
}

export const postService = {
  /**
   * Tìm kiếm, lọc và phân trang danh sách bài đăng từ Backend
   */
  async getPosts(filters: PostFilters = {}): Promise<PageResponse<Post>> {
    const params: Record<string, string | number | undefined> = {};

    if (filters.keyword || filters.q) params.keyword = filters.keyword || filters.q;
    if (filters.type || filters.itemType) params.itemType = filters.type || filters.itemType;
    if (filters.status) params.status = filters.status;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.locationId) params.locationId = filters.locationId;
    if (filters.buildingName) params.buildingName = filters.buildingName;
    if (filters.dateFrom || filters.fromDate) params.fromDate = filters.dateFrom || filters.fromDate;
    if (filters.dateTo || filters.toDate) params.toDate = filters.dateTo || filters.toDate;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    if (filters.page !== undefined) params.page = filters.page;
    if (filters.size || filters.limit) params.size = filters.size || filters.limit;

    const response = await axiosClient.get<ApiResponse<PageResponse<Post>>>(
      POST_ENDPOINTS.LIST,
      { params },
    );

    const pageData = response.data.result;
    const mappedItems = (pageData?.items || []).map(mapPostResponse);

    return {
      ...pageData,
      items: mappedItems,
    };
  },

  /**
   * Xem chi tiết bài đăng theo ID
   */
  async getPostById(id: string | number): Promise<Post> {
    const response = await axiosClient.get<ApiResponse<Post>>(POST_ENDPOINTS.DETAIL(id));
    return mapPostResponse(response.data.result);
  },

  /**
   * Tạo bài đăng mới (POST /api/posts)
   */
  async createPost(dto: CreatePostDto): Promise<Post> {
    const payload = {
      title: dto.title,
      itemType: dto.itemType || dto.type,
      categoryId: dto.categoryId,
      locationId: dto.locationId,
      incidentDate: dto.incidentDate.includes('T') ? dto.incidentDate : `${dto.incidentDate}T00:00:00`,
      description: dto.description,
      imageUrls: dto.imageUrls || [],
    };

    const response = await axiosClient.post<ApiResponse<Post>>(
      POST_ENDPOINTS.CREATE,
      payload,
    );
    return mapPostResponse(response.data.result);
  },

  /**
   * Chỉnh sửa bài đăng (PUT /api/posts/{id})
   */
  async updatePost(id: string | number, dto: UpdatePostDto): Promise<Post> {
    const payload = {
      title: dto.title,
      itemType: dto.itemType,
      categoryId: dto.categoryId,
      locationId: dto.locationId,
      incidentDate: dto.incidentDate.includes('T') ? dto.incidentDate : `${dto.incidentDate}T00:00:00`,
      description: dto.description,
      imageUrls: dto.imageUrls || [],
    };

    const response = await axiosClient.put<ApiResponse<Post>>(
      POST_ENDPOINTS.UPDATE(id),
      payload,
    );
    return mapPostResponse(response.data.result);
  },

  /**
   * Xóa bài đăng (DELETE /api/posts/{id})
   */
  async deletePost(id: string | number): Promise<void> {
    await axiosClient.delete<ApiResponse<void>>(POST_ENDPOINTS.DELETE(id));
  },

  /**
   * Cập nhật trạng thái bài đăng sang Đã nhận lại (PATCH /api/posts/{id}/status)
   */
  async updatePostStatus(id: string | number, status: PostStatus): Promise<Post> {
    const response = await axiosClient.patch<ApiResponse<Post>>(
      POST_ENDPOINTS.UPDATE_STATUS(id),
      { status },
    );
    return mapPostResponse(response.data.result);
  },

  /**
   * Tải danh sách ảnh lên máy chủ (tối đa 3 ảnh, <= 5MB/ảnh)
   */
  async uploadImages(files: File[]): Promise<ImageUploadResponse[]> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    const response = await axiosClient.post<ApiResponse<ImageUploadResponse[]>>(
      UPLOAD_ENDPOINTS.UPLOAD_IMAGES,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data.result || [];
  },

  /**
   * Lấy danh mục đồ vật từ Backend
   */
  async getCategories(): Promise<Category[]> {
    const response = await axiosClient.get<ApiResponse<Category[]>>(CATALOG_ENDPOINTS.CATEGORIES);
    return response.data.result || [];
  },

  /**
   * Lấy danh sách địa điểm trong trường từ Backend
   */
  async getLocations(): Promise<Location[]> {
    const response = await axiosClient.get<ApiResponse<Location[]>>(CATALOG_ENDPOINTS.LOCATIONS);
    return response.data.result || [];
  },
};

export const getPosts = postService.getPosts.bind(postService);
export const getPostById = postService.getPostById.bind(postService);
export const createPost = postService.createPost.bind(postService);
export const updatePost = postService.updatePost.bind(postService);
export const deletePost = postService.deletePost.bind(postService);
export const updatePostStatus = postService.updatePostStatus.bind(postService);
export const uploadImages = postService.uploadImages.bind(postService);
export const getCategories = postService.getCategories.bind(postService);
export const getLocations = postService.getLocations.bind(postService);

// Temporary backward compatibility helper for old mock callers
export const getStoredPosts = (): Post[] => [];
export const getMyPosts = (): Post[] => [];

export default postService;
