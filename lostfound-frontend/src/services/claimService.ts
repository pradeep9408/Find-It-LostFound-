import api from './api';
import type { ClaimRequestDto, ClaimResponseDto } from '../types';

const claimService = {
  /**
   * GET /api/claims
   * Users see their own claims; admins see all claims.
   */
  getClaims: async (): Promise<ClaimResponseDto[]> => {
    const response = await api.get<ClaimResponseDto[]>('/claims');
    return response.data;
  },

  /**
   * POST /api/claims
   * Submit a claim for a lost or found item.
   */
  submitClaim: async (data: ClaimRequestDto): Promise<ClaimResponseDto> => {
    const response = await api.post<ClaimResponseDto>('/claims', data);
    return response.data;
  },

  /**
   * PUT /api/claims/:id/approve
   * Approve a claim request (admin only).
   */
  approveClaim: async (id: number): Promise<ClaimResponseDto> => {
    const response = await api.put<ClaimResponseDto>(`/claims/${id}/approve`);
    return response.data;
  },

  /**
   * PUT /api/claims/:id/reject
   * Reject a claim request (admin only).
   */
  rejectClaim: async (id: number): Promise<ClaimResponseDto> => {
    const response = await api.put<ClaimResponseDto>(`/claims/${id}/reject`);
    return response.data;
  },
};

export default claimService;
