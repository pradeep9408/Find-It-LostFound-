import api from './api';
import type { User } from '../types';

const adminService = {
  /**
   * GET /api/admin/users
   * Returns all registered users (admin only).
   */
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/admin/users');
    return response.data;
  },

  /**
   * PUT /api/admin/users/:id/disable
   * Disable a user account (admin only).
   */
  disableUser: async (id: number): Promise<string> => {
    const response = await api.put<string>(`/admin/users/${id}/disable`);
    return response.data;
  },

  /**
   * PUT /api/admin/users/:id/enable
   * Enable a user account (admin only).
   */
  enableUser: async (id: number): Promise<string> => {
    const response = await api.put<string>(`/admin/users/${id}/enable`);
    return response.data;
  },

  /**
   * DELETE /api/admin/users/:id
   * Delete a user account permanently (admin only).
   */
  deleteUser: async (id: number): Promise<string> => {
    const response = await api.delete<string>(`/admin/users/${id}`);
    return response.data;
  },
};

export default adminService;
