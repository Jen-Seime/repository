import api from './axios';
import type {
  Kategori,
  PaginatedResponse,
  ProgramStudi,
  RepositoryQueryParams,
  SavedSkripsiItem,
  SearchHistoryItem,
  SemanticSearchResponse,
  SingleDataResponse,
  Skripsi,
} from '../types/api.types';

export const repositoryApi = {
  /**
   * GET /api/kategori (Publik)
   */
  getKategori: async (): Promise<Kategori[]> => {
    const response = await api.get<SingleDataResponse<Kategori[]>>('/kategori');
    return response.data.data || [];
  },

  /**
   * GET /api/program-studi (Publik)
   */
  getProgramStudi: async (): Promise<ProgramStudi[]> => {
    const response = await api.get<SingleDataResponse<ProgramStudi[]>>('/program-studi');
    return response.data.data || [];
  },

  /**
   * GET /api/repository/skripsi
   */
  getRepositoryList: async (
    params?: RepositoryQueryParams
  ): Promise<PaginatedResponse<Skripsi>> => {
    const response = await api.get<PaginatedResponse<Skripsi>>('/repository/skripsi', {
      params: params as Record<string, string | number | undefined | null>,
    });
    return response.data;
  },

  /**
   * GET /api/repository/skripsi/{id}
   */
  getRepositoryDetail: async (id: number | string): Promise<Skripsi> => {
    const response = await api.get<SingleDataResponse<Skripsi>>(`/repository/skripsi/${id}`);
    return response.data.data;
  },

  /**
   * POST /api/search/semantic
   */
  semanticSearch: async (
    query: string,
    page: number = 1,
    perPage?: number
  ): Promise<SemanticSearchResponse> => {
    const response = await api.post<SemanticSearchResponse>(
      '/search/semantic',
      {
        q: query,
        page,
        ...(perPage ? { per_page: perPage } : {}),
      },
      {
        params: {
          page,
          ...(perPage ? { per_page: perPage } : {}),
        },
      }
    );
    return response.data;
  },

  /**
   * GET /api/search-history
   */
  getSearchHistory: async (): Promise<SearchHistoryItem[]> => {
    const response = await api.get<SingleDataResponse<SearchHistoryItem[]>>('/search-history');
    return response.data.data || [];
  },

  /**
   * DELETE /api/search-history/{id}
   */
  deleteSearchHistory: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/search-history/${id}`);
    return response.data;
  },

  /**
   * DELETE /api/search-history/all
   */
  clearAllSearchHistory: async (): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>('/search-history/all');
    return response.data;
  },

  /**
   * POST /api/saved-skripsi
   */
  getSavedSkripsi: async (): Promise<SavedSkripsiItem[]> => {
    const response = await api.get<SingleDataResponse<SavedSkripsiItem[]>>('/saved-skripsi');
    return response.data.data || [];
  },

  /**
   * POST /api/saved-skripsi/{skripsi_id}
   */
  saveSkripsi: async (skripsiId: number): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(`/saved-skripsi/${skripsiId}`);
    return response.data;
  },

  /**
   * DELETE /api/saved-skripsi/{skripsi_id}
   */
  unsaveSkripsi: async (skripsiId: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/saved-skripsi/${skripsiId}`);
    return response.data;
  },
};
