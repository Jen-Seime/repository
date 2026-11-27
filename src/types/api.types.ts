export type UserRole = 'mahasiswa' | 'kepala_perpustakaan' | 'super_admin';

export type SkripsiStatus = 'menunggu' | 'disetujui' | 'ditolak';

export type SkripsiFileType =
  | 'skripsi'
  | 'source_code'
  | 'dokumentasi'
  | 'dataset'
  | 'presentasi'
  | 'lainnya';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MahasiswaProfileInfo {
  id?: number;
  nim: string;
  angkatan: number | string;
  program_studi_id?: number;
  program_studi: string | null;
}

export interface ProfilUser extends User {
  mahasiswa?: MahasiswaProfileInfo | null;
}

export interface LoginResponse {
  message: string;
  data: {
    user: User;
    role: UserRole;
    token: string;
  };
}

export interface Kategori {
  id: number;
  nama: string;
  slug: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProgramStudi {
  id: number;
  kode: string;
  nama: string;
  created_at?: string;
  updated_at?: string;
}

export interface SkripsiFile {
  id: number;
  jenis: SkripsiFileType | string;
  nama_file: string;
  path: string;
  ukuran: number;
}

export interface Skripsi {
  id: number;
  judul: string;
  abstrak: string;
  kata_kunci: string;
  tahun: number;
  status: SkripsiStatus;
  di_upload: string;
  similarity?: number | null;
  catatan?: string | null;
  kategori_id?: number;
  program_studi_id?: number;
  program_studi?: {
    id?: number;
    kode: string | null;
    nama: string | null;
  };
  kategori?: {
    id?: number;
    nama: string | null;
  };
  mahasiswa?: {
    id: number;
    nama: string | null;
    nim: string | null;
  };
  files?: SkripsiFile[];
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number | null;
  to?: number | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  links?: PaginationLinks;
  meta?: PaginationMeta;
}

export interface SingleDataResponse<T> {
  data: T;
  message?: string;
}

export interface SemanticSearchResponse {
  query: string;
  data: Skripsi[];
  links?: PaginationLinks;
  meta?: PaginationMeta;
  message?: string;
}

export interface SearchHistoryItem {
  id: number;
  query: string;
  created_at: string;
}

export interface SavedSkripsiItem {
  id: number;
  mahasiswa_id?: number;
  skripsi_id: number;
  created_at?: string;
  updated_at?: string;
  skripsi?: Skripsi;
  // Fallback if backend ever returns SkripsiResource directly
  judul?: string;
  abstrak?: string;
  kata_kunci?: string;
  tahun?: number;
  status?: SkripsiStatus;
  di_upload?: string;
  catatan?: string | null;
  program_studi?: Skripsi['program_studi'];
  kategori?: Skripsi['kategori'];
  mahasiswa?: Skripsi['mahasiswa'];
  files?: SkripsiFile[];
}

export interface AiSettings {
  has_api_key: boolean;
  base_url: string;
  text_model: string;
  embedding_model: string;
  embedding_dimensions?: number | null;
}

export interface AiSettingsInput {
  base_url: string;
  api_key?: string;
  text_model: string;
  embedding_model: string;
  embedding_dimensions?: number | null;
}

export interface AiTestResult {
  ok: boolean;
  reply?: string;
  message?: string;
}

export interface StatistikData {
  total_skripsi: number;
  total_mahasiswa: number;
  per_status: {
    menunggu: number;
    disetujui: number;
    ditolak: number;
  };
  per_tahun: Array<{
    tahun: number;
    total: number;
  }>;
}

export interface RepositoryQueryParams {
  q?: string;
  search?: string;
  kategori_id?: number | string;
  program_studi_id?: number | string;
  tahun?: number | string;
  per_page?: number;
  page?: number;
}

export interface MahasiswaQueryParams {
  q?: string;
  search?: string;
  program_studi_id?: number | string;
  angkatan?: number | string;
  is_active?: string | boolean | number;
  per_page?: number;
  page?: number;
}

export interface CreateMahasiswaPayload {
  name: string;
  email: string;
  password: string;
  nim: string;
  program_studi_id: number;
  angkatan: number;
  is_active?: boolean;
}

export interface UpdateMahasiswaPayload {
  name: string;
  email: string;
  password?: string;
  nim: string;
  program_studi_id: number;
  angkatan: number;
  is_active?: boolean;
}

export interface AdminQueryParams {
  q?: string;
  search?: string;
  is_active?: string | boolean | number;
  per_page?: number;
  page?: number;
}

export interface CreateAdminPayload {
  name: string;
  email: string;
  password: string;
  is_active?: boolean;
}

export interface UpdateAdminPayload {
  name: string;
  email: string;
  password?: string;
  is_active?: boolean;
}
