import api from './api';
import type { FoundItemRequest, FoundItemResponse } from '../types';

const foundItemService = {
  /**
   * GET /api/found-items
   * Returns all found item reports.
   */
  getAll: async (): Promise<FoundItemResponse[]> => {
    const response = await api.get<FoundItemResponse[]>('/found-items');
    return response.data;
  },

  /**
   * GET /api/found-items/:id
   * Returns a single found item by ID.
   */
  getById: async (id: number): Promise<FoundItemResponse> => {
    const response = await api.get<FoundItemResponse>(`/found-items/${id}`);
    return response.data;
  },

  /**
   * POST /api/found-items
   * Create a new found item report.
   */
  create: async (data: FoundItemRequest): Promise<FoundItemResponse> => {
    const response = await api.post<FoundItemResponse>('/found-items', data);
    return response.data;
  },

  /**
   * PUT /api/found-items/:id
   * Update an existing found item (owner or admin only).
   */
  update: async (id: number, data: FoundItemRequest): Promise<FoundItemResponse> => {
    const response = await api.put<FoundItemResponse>(`/found-items/${id}`, data);
    return response.data;
  },

  /**
   * DELETE /api/found-items/:id
   * Delete a found item (owner or admin only).
   */
  delete: async (id: number): Promise<string> => {
    const response = await api.delete<string>(`/found-items/${id}`);
    return response.data;
  },
};

export default foundItemService;
