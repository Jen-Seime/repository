import api from './axios';
import type {
  AdminQueryParams,
  AiSettings,
  AiSettingsInput,
  AiTestResult,
  CreateAdminPayload,
  CreateMahasiswaPayload,
  Kategori,
  MahasiswaQueryParams,
  PaginatedResponse,
  ProfilUser,
  ProgramStudi,
  RepositoryQueryParams,
  SingleDataResponse,
  Skripsi,
  StatistikData,
  UpdateAdminPayload,
  UpdateMahasiswaPayload,
} from '../types/api.types';

export const adminApi = {
  /**
   * GET /api/statistik
   */
  getStatistik: async (): Promise<StatistikData> => {
    const response = await api.get<SingleDataResponse<StatistikData>>('/statistik');
    return response.data.data;
  },

  /**
   * GET /api/verifikasi/skripsi
   */
  getVerifikasiList: async (
    params?: RepositoryQueryParams
  ): Promise<PaginatedResponse<Skripsi>> => {
    const response = await api.get<PaginatedResponse<Skripsi>>('/verifikasi/skripsi', {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
    return response.data;
  },

  /**
   * GET /api/verifikasi/skripsi/{id}
   */
  getVerifikasiDetail: async (id: number | string): Promise<Skripsi> => {
    const response = await api.get<SingleDataResponse<Skripsi>>(`/verifikasi/skripsi/${id}`);
    return response.data.data;
  },

  /**
   * POST /api/verifikasi/skripsi/{id}/approve
   * Otomatis memicu pembuatan Vector Embedding AI di backend
   */
  approveSkripsi: async (
    id: number | string,
    catatan?: string
  ): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(
      `/verifikasi/skripsi/${id}/approve`,
      { catatan: catatan?.trim() || null }
    );
    return response.data;
  },

  /**
   * POST /api/verifikasi/skripsi/{id}/reject
   */
  rejectSkripsi: async (
    id: number | string,
    catatan?: string
  ): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(
      `/verifikasi/skripsi/${id}/reject`,
      { catatan: catatan?.trim() || null }
    );
    return response.data;
  },

  // ==========================================
  // KELOLA AKUN MAHASISWA (Admin & Super Admin)
  // ==========================================

  /**
   * GET /api/mahasiswa
   */
  getMahasiswaList: async (
    params?: MahasiswaQueryParams
  ): Promise<PaginatedResponse<ProfilUser>> => {
    const response = await api.get<PaginatedResponse<ProfilUser>>('/mahasiswa', {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
    return response.data;
  },

  /**
   * GET /api/mahasiswa/{id}
   */
  getMahasiswaDetail: async (id: number | string): Promise<ProfilUser> => {
    const response = await api.get<SingleDataResponse<ProfilUser>>(`/mahasiswa/${id}`);
    return response.data.data;
  },

  /**
   * POST /api/mahasiswa
   */
  createMahasiswa: async (
    payload: CreateMahasiswaPayload
  ): Promise<{ message: string; data: ProfilUser }> => {
    const response = await api.post<{ message: string; data: ProfilUser }>('/mahasiswa', payload);
    return response.data;
  },

  /**
   * PUT /api/mahasiswa/{id}
   */
  updateMahasiswa: async (
    id: number,
    payload: UpdateMahasiswaPayload
  ): Promise<{ message: string; data: ProfilUser }> => {
    const response = await api.put<{ message: string; data: ProfilUser }>(
      `/mahasiswa/${id}`,
      payload
    );
    return response.data;
  },

  /**
   * PATCH /api/mahasiswa/{id}/toggle-status
   */
  toggleMahasiswaStatus: async (
    id: number,
    is_active?: boolean
  ): Promise<{ message: string; data: ProfilUser }> => {
    const response = await api.patch<{ message: string; data: ProfilUser }>(
      `/mahasiswa/${id}/toggle-status`,
      is_active !== undefined ? { is_active } : {}
    );
    return response.data;
  },

  /**
   * DELETE /api/mahasiswa/{id}
   */
  deleteMahasiswa: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/mahasiswa/${id}`);
    return response.data;
  },

  // ==========================================
  // KELOLA AKUN ADMIN (Khusus Super Admin)
  // ==========================================

  /**
   * GET /api/admin
   */
  getAdminList: async (
    params?: AdminQueryParams
  ): Promise<PaginatedResponse<ProfilUser>> => {
    const response = await api.get<PaginatedResponse<ProfilUser>>('/admin', {
      params: params as Record<string, string | number | boolean | undefined | null>,
    });
    return response.data;
  },

  /**
   * GET /api/admin/{id}
   */
  getAdminDetail: async (id: number | string): Promise<ProfilUser> => {
    const response = await api.get<SingleDataResponse<ProfilUser>>(`/admin/${id}`);
    return response.data.data;
  },

  /**
   * POST /api/admin
   */
  createAdmin: async (
    payload: CreateAdminPayload
  ): Promise<{ message: string; data: ProfilUser }> => {
    const response = await api.post<{ message: string; data: ProfilUser }>('/admin', payload);
    return response.data;
  },

  /**
   * PUT /api/admin/{id}
   */
  updateAdmin: async (
    id: number,
    payload: UpdateAdminPayload
  ): Promise<{ message: string; data: ProfilUser }> => {
    const response = await api.put<{ message: string; data: ProfilUser }>(`/admin/${id}`, payload);
    return response.data;
  },

  /**
   * PATCH /api/admin/{id}/toggle-status
   */
  toggleAdminStatus: async (
    id: number,
    is_active?: boolean
  ): Promise<{ message: string; data: ProfilUser }> => {
    const response = await api.patch<{ message: string; data: ProfilUser }>(
      `/admin/${id}/toggle-status`,
      is_active !== undefined ? { is_active } : {}
    );
    return response.data;
  },

  /**
   * DELETE /api/admin/{id}
   */
  deleteAdmin: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/admin/${id}`);
    return response.data;
  },

  // ==========================================
  // MASTER DATA (Kategori & Program Studi)
  // ==========================================

  /**
   * POST /api/kategori
   */
  createKategori: async (payload: {
    nama: string;
    slug: string;
  }): Promise<{ message: string; data?: Kategori }> => {
    const response = await api.post<{ message: string; data?: Kategori }>('/kategori', payload);
    return response.data;
  },

  /**
   * PUT /api/kategori/{id}
   */
  updateKategori: async (
    id: number,
    payload: { nama: string; slug: string }
  ): Promise<{ message: string }> => {
    const response = await api.put<{ message: string }>(`/kategori/${id}`, payload);
    return response.data;
  },

  /**
   * DELETE /api/kategori/{id}
   */
  deleteKategori: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/kategori/${id}`);
    return response.data;
  },

  /**
   * POST /api/program-studi
   */
  createProgramStudi: async (payload: {
    kode: string;
    nama: string;
  }): Promise<{ message: string; data?: ProgramStudi }> => {
    const response = await api.post<{ message: string; data?: ProgramStudi }>(
      '/program-studi',
      payload
    );
    return response.data;
  },

  /**
   * PUT /api/program-studi/{id}
   */
  updateProgramStudi: async (
    id: number,
    payload: { kode: string; nama: string }
  ): Promise<{ message: string }> => {
    const response = await api.put<{ message: string }>(`/program-studi/${id}`, payload);
    return response.data;
  },

  /**
   * DELETE /api/program-studi/{id}
   */
  deleteProgramStudi: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/program-studi/${id}`);
    return response.data;
  },

  /**
   * POST /api/embeddings/{id} (Utilitas Generate Ulang Embedding Manual)
   */
  regenerateEmbedding: async (
    skripsiId: number | string
  ): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(`/embeddings/${skripsiId}`);
    return response.data;
  },

  /**
   * GET /api/settings
   */
  getAiSettings: async (): Promise<AiSettings | null> => {
    const response = await api.get<AiSettings | { data: AiSettings | null } | null>('/settings');
    const resData = response.data;
    if (!resData) return null;
    if (typeof resData === 'object' && 'data' in resData) {
      return (resData as { data: AiSettings | null }).data;
    }
    return resData as AiSettings;
  },

  /**
   * PUT /api/settings
   */
  updateAiSettings: async (payload: AiSettingsInput): Promise<AiSettings | { message: string }> => {
    const response = await api.put<AiSettings | { message: string }>('/settings', payload);
    return response.data;
  },

  /**
   * POST /api/settings/test
   */
  testAiConnection: async (): Promise<AiTestResult> => {
    const response = await api.post<AiTestResult>('/settings/test');
    return response.data;
  },
};
