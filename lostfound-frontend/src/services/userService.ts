import api from './api';
import type { User } from '../types';

const userService = {
  /**
   * GET /api/auth/users
   * Returns all registered regular users (admin only).
   */
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/auth/users');
    return response.data;
  },

  /**
   * GET /api/auth/admins
   * Returns all registered admins (admin only).
   */
  getAllAdmins: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/auth/admins');
    return response.data;
  },
};

export default userService;
