import axiosClient from './api/axiosClient';
import { API_ENDPOINTS } from './api/apiEndpoints';
import type { ApiResponse, Claim } from '@types';

export interface CreateClaimPayload {
  description: string;
  proofImages?: string[];
  contactPhone?: string;
}

export interface ProcessClaimPayload {
  status: 'ACCEPTED' | 'REJECTED';
  moderatorNote?: string;
}

export const claimService = {
  /**
   * Gửi yêu cầu nhận đồ (Claim) cho một bài đăng
   */
  async createClaim(postId: number, payload: CreateClaimPayload): Promise<Claim> {
    const response = await axiosClient.post<ApiResponse<Claim>>(
      API_ENDPOINTS.CLAIMS.CREATE(postId),
      payload
    );
    return response.data.result;
  },

  /**
   * Lấy danh sách yêu cầu nhận lại đồ của người dùng hiện tại
   */
  async getMyClaims(): Promise<Claim[]> {
    const response = await axiosClient.get<ApiResponse<Claim[]>>(
      API_ENDPOINTS.CLAIMS.MY_CLAIMS
    );
    return response.data.result;
  },

  /**
   * Lấy danh sách các yêu cầu nhận đồ của một bài đăng (chỉ tác giả hoặc admin)
   */
  async getClaimsForPost(postId: number): Promise<Claim[]> {
    const response = await axiosClient.get<ApiResponse<Claim[]>>(
      API_ENDPOINTS.CLAIMS.BY_POST(postId)
    );
    return response.data.result;
  },

  /**
   * Duyệt hoặc từ chối yêu cầu nhận đồ
   */
  async processClaim(claimId: number, payload: ProcessClaimPayload): Promise<Claim> {
    const response = await axiosClient.patch<ApiResponse<Claim>>(
      API_ENDPOINTS.CLAIMS.PROCESS(claimId),
      payload
    );
    return response.data.result;
  },
};
