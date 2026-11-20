import api from './axios';
import type { LoginResponse, ProfilUser, SingleDataResponse } from '../types/api.types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export const authApi = {
  /**
   * POST /api/login
   */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/login', credentials);
    return response.data;
  },

  /**
   * GET /api/logout
   * Catatan DESIGN.md: Endpoint Logout menggunakan method GET /api/logout
   */
  logout: async (): Promise<{ message: string }> => {
    const response = await api.get<{ message: string }>('/logout');
    return response.data;
  },

  /**
   * GET /api/profil
   */
  getProfile: async (): Promise<ProfilUser> => {
    const response = await api.get<SingleDataResponse<ProfilUser>>('/profil');
    return response.data.data;
  },
};
