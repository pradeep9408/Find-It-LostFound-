import api from './api';
import type { LoginRequest, RegisterRequest, AuthResponse } from '../types';

const authService = {
  /**
   * POST /api/auth/login
   * Returns JWT token on success.
   */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  /**
   * POST /api/auth/register
   * Register a new user.
   */
  register: async (data: RegisterRequest): Promise<string> => {
    const response = await api.post<string>('/auth/register', data);
    return response.data;
  },

  /**
   * POST /api/auth/admin/register
   * Register a new admin (publicly accessible per the API).
   */
  registerAdmin: async (data: RegisterRequest): Promise<string> => {
    const response = await api.post<string>('/auth/admin/register', data);
    return response.data;
  },
};

export default authService;
