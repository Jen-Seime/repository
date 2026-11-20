import api from './axios';
import type { SingleDataResponse, Skripsi } from '../types/api.types';

export interface MySkripsiFormValues {
  kategori_id: number | string;
  judul: string;
  abstrak: string;
  kata_kunci: string;
  tahun: number | string;
  file_skripsi?: File | null;
  file_source_code?: File | null;
}

function buildSkripsiFormData(values: MySkripsiFormValues, isUpdate = false): FormData {
  const formData = new FormData();
  if (isUpdate) {
    // Sesuai panduan DESIGN.md: gunakan _method: "PUT" di dalam FormData agar file terbaca oleh PHP
    formData.append('_method', 'PUT');
  }
  formData.append('kategori_id', String(values.kategori_id));
  formData.append('judul', values.judul.trim());
  formData.append('abstrak', values.abstrak.trim());
  formData.append('kata_kunci', values.kata_kunci.trim());
  formData.append('tahun', String(values.tahun));

  if (values.file_skripsi instanceof File) {
    formData.append('file_skripsi', values.file_skripsi);
  }
  if (values.file_source_code instanceof File) {
    formData.append('file_source_code', values.file_source_code);
  }

  return formData;
}

export const mahasiswaApi = {
  /**
   * GET /api/my-skripsi
   */
  getMySkripsiList: async (): Promise<Skripsi[]> => {
    const response = await api.get<SingleDataResponse<Skripsi[]>>('/my-skripsi');
    return response.data.data || [];
  },

  /**
   * GET /api/my-skripsi/{id}
   */
  getMySkripsiDetail: async (id: number | string): Promise<Skripsi> => {
    const response = await api.get<SingleDataResponse<Skripsi>>(`/my-skripsi/${id}`);
    return response.data.data;
  },

  /**
   * POST /api/my-skripsi (Multipart Form-Data)
   */
  createMySkripsi: async (values: MySkripsiFormValues): Promise<Skripsi> => {
    const formData = buildSkripsiFormData(values, false);
    const response = await api.post<SingleDataResponse<Skripsi>>('/my-skripsi', formData);
    return response.data.data;
  },

  /**
   * POST /api/my-skripsi/{id} dengan _method=PUT (Multipart Form-Data)
   */
  updateMySkripsi: async (
    id: number | string,
    values: MySkripsiFormValues
  ): Promise<Skripsi> => {
    const formData = buildSkripsiFormData(values, true);
    const response = await api.post<SingleDataResponse<Skripsi>>(
      `/my-skripsi/${id}`,
      formData
    );
    return response.data.data;
  },

  /**
   * DELETE /api/my-skripsi/{id}
   */
  deleteMySkripsi: async (id: number | string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/my-skripsi/${id}`);
    return response.data;
  },
};
