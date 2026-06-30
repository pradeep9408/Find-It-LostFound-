import api from './api';
import type { LostItemRequest, LostItemResponse } from '../types';

const lostItemService = {
  /**
   * GET /api/lost-items
   * Returns all lost item reports.
   */
  getAll: async (): Promise<LostItemResponse[]> => {
    const response = await api.get<LostItemResponse[]>('/lost-items');
    return response.data;
  },

  /**
   * GET /api/lost-items/:id
   * Returns a single lost item by ID.
   */
  getById: async (id: number): Promise<LostItemResponse> => {
    const response = await api.get<LostItemResponse>(`/lost-items/${id}`);
    return response.data;
  },

  /**
   * POST /api/lost-items
   * Create a new lost item report.
   */
  create: async (data: LostItemRequest): Promise<LostItemResponse> => {
    const response = await api.post<LostItemResponse>('/lost-items', data);
    return response.data;
  },

  /**
   * PUT /api/lost-items/:id
   * Update an existing lost item (owner or admin only).
   */
  update: async (id: number, data: LostItemRequest): Promise<LostItemResponse> => {
    const response = await api.put<LostItemResponse>(`/lost-items/${id}`, data);
    return response.data;
  },

  /**
   * DELETE /api/lost-items/:id
   * Delete a lost item (owner or admin only).
   */
  delete: async (id: number): Promise<string> => {
    const response = await api.delete<string>(`/lost-items/${id}`);
    return response.data;
  },
};

export default lostItemService;
