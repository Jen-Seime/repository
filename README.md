# 📚 Sistem Repository Perpustakaan Skripsi (Frontend)
### *AI Semantic Search & Academic Archive Management*

Aplikasi antarmuka web (Frontend) berbasis **React 19**, **TypeScript**, dan **Vite** untuk sistem pengelolaan repositori skripsi digital kampus. Sistem ini terintegrasi penuh dengan backend REST API (Laravel Sanctum) dan didukung teknologi **AI Semantic Search (Vector Embedding)** untuk pencarian karya ilmiah berbasis pemahaman makna dan kemiripan konteks.

---

## 🌟 Fitur Utama

Sistem menerapkan **Role-Based Access Control (RBAC)** dengan 3 jenis peran pengguna:

### 1. 🎓 Mahasiswa
* **Eksplorasi Katalog Skripsi:** Menjelajahi dokumen skripsi yang telah disetujui (`disetujui`) lengkap dengan filter kategori, program studi, tahun akademik, serta kata kunci.
* **AI Semantic Search:** Fitur pencarian cerdas berbasis vektor AI yang memahami makna abstrak skripsi, menyajikan skor kemiripan (*similarity score*), serta menyimpan riwayat pencarian (*search history*).
* **Manajemen Skripsi Mandiri (*My Skripsi*):**
  * Unggah naskah skripsi lengkap (berkas PDF) dan arsip kode sumber/program (*source code* format ZIP/RAR).
  * Memantau status verifikasi secara real-time (`menunggu`, `disetujui`, `ditolak`).
  * Melihat catatan verifikasi atau revisi perbaikan dari Kepala Perpustakaan.
  * Memperbarui (*edit*) berkas lampiran atau informasi skripsi.
* **Simpan Skripsi (*Bookmark*):** Menyimpan daftar skripsi referensi favorit untuk diakses kembali dengan cepat.
* **Pratinjau PDF Langsung (*In-App Preview*):** Membaca naskah skripsi langsung di peramban tanpa harus mengunduh terlebih dahulu.

### 2. 🏛️ Kepala Perpustakaan (Admin)
* **Dashboard Statistik & Analitik:** Ringkasan jumlah total skripsi, mahasiswa terdaftar, distribusi status berkas, serta tren publikasi per tahun.
* **Antrean & Verifikasi Skripsi:**
  * Memeriksa kelengkapan berkas skripsi dan source code mahasiswa.
  * **Setujui (*Approve*):** Menyetujui skripsi (otomatis memicu pembuatan *AI Vector Embedding* di backend untuk pencarian semantik).
  * **Tolak (*Reject*):** Menolak skripsi dengan memberikan catatan revisi yang jelas kepada mahasiswa.
* **Manajemen Mahasiswa:** Kelola data akun mahasiswa (tambah akun, ubah data, aktifkan/nonaktifkan status akun, dan hapus akun).
* **Master Data:** Manajemen data referensi Program Studi dan Kategori Skripsi.

### 3. 🛡️ Super Admin
* Memiliki seluruh hak akses Kepala Perpustakaan.
* **Manajemen Akun Admin:** Menambah, mengubah, serta mengelola status aktif/nonaktif akun Kepala Perpustakaan.
* **Pengaturan AI (*AI Settings*):** Konfigurasi parameter model semantik dan pemeliharaan *vector embedding*.

---

## 🛠️ Tech Stack

* **Framework & UI Library:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
* **Build Tool & Bundler:** [Vite 8](https://vitejs.dev/) (Fast HMR & ESM)
* **Styling & Design System:** [Tailwind CSS](https://tailwindcss.com/) (*Modern Academic Clean UI*)
* **Ikonografi:** [Lucide Icons](https://lucide.dev/)
* **HTTP Client:** [Axios](https://axios-http.com/) dengan interceptor Bearer Token & penanganan error 401 otomatis
* **Routing:** Custom Client-Side Router dengan proteksi rute (`ProtectedRoute` & `RoleRoute`)
* **Linter & Code Quality:** [Oxlint](https://oxc.rs/)

---

## 📁 Struktur Direktori

```text
repository/
├── public/                     # Aset statis publik
├── src/
│   ├── api/                    # Integrasi REST API (Axios instance & endpoint)
│   │   ├── axios.ts            # Konfigurasi instance Axios, interceptor token & error
│   │   ├── auth.api.ts         # Endpoint autentikasi (login, logout, profil)
│   │   ├── repository.api.ts   # Endpoint katalog skripsi, semantic search, bookmark
│   │   ├── mahasiswa.api.ts    # Endpoint manajemen skripsi mahasiswa (multipart form)
│   │   └── admin.api.ts        # Endpoint verifikasi, statistik, akun mahasiswa & admin
│   ├── components/             # Komponen UI modular
│   │   ├── layout/             # AppShell, Sidebar, Topbar, RoleGuard
│   │   ├── skripsi/            # SkripsiCard, SkripsiFilterBar, StatusBadge, PdfPreviewModal
│   │   └── ui/                 # Dialog modal, Toast notifikasi, Ikon
│   ├── context/
│   │   └── AuthContext.tsx     # Pengelolaan state autentikasi & sesi pengguna
│   ├── lib/
│   │   └── router.tsx          # Router internal & navigasi
│   ├── pages/                  # Halaman aplikasi berdasarkan modul & peran
│   │   ├── auth/               # LoginPage
│   │   ├── shared/             # RepositoryListPage, RepositoryDetailPage, ProfilePage
│   │   ├── mahasiswa/          # SemanticSearchPage, MySkripsiPage, MySkripsiFormPage, SavedSkripsiPage
│   │   ├── kepala/             # DashboardStatistikPage, VerifikasiListPage, VerifikasiDetailPage, MahasiswaListPage, MasterDataPage
│   │   └── superadmin/         # KelolaAdminPage, AiSettingsPage
│   ├── types/
│   │   └── api.types.ts        # Deklarasi tipe TypeScript untuk model data & response API
│   ├── App.tsx                 # Root component & konfigurasi rute
│   └── main.tsx                # Entry point aplikasi React
├── .env.example                # Template variabel lingkungan
├── package.json                # Daftar dependensi dan script npm
└── vite.config.ts              # Konfigurasi Vite
```

---

## 📋 Prasyarat Sistem (Prerequisites)

Pastikan lingkungan lokal Anda telah terpasang:
* **Node.js:** Versi `18.x` atau yang lebih baru (disarankan LTS `v20.x` / `v22.x`)
* **npm:** Versi `9.x` atau yang lebih baru (bisa juga menggunakan `pnpm` atau `yarn`)
* **Backend Laravel:** Pastikan server backend REST API repositori skripsi sudah berjalan (default port: `8000`).

---

## 🚀 Langkah-Langkah Instalasi & Menjalankan

Ikuti langkah-langkah berikut untuk menjalankan proyek di lingkungan pengembangan:

### 1. Masuk ke Direktori Proyek
Buka terminal dan arahkan ke direktori proyek:
```bash
cd /home/jen-seime/fronend/Project/repository
```

### 2. Pasang Dependensi (*Install Dependencies*)
Jalankan perintah berikut untuk mengunduh semua paket dependensi:
```bash
npm install
```

### 3. Konfigurasi Variabel Lingkungan (*Environment Variables*)
Salin file template `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```

Buka file `.env` dan sesuaikan alamat URL backend API Anda:
```env
# Alamat URL Backend API Laravel
VITE_API_BASE_URL=http://localhost:8000/api

# Alamat URL Penyimpanan Berkas Statis (File PDF / Source Code)
VITE_STORAGE_BASE_URL=http://localhost:8000/storage
```

> [!TIP]
> Jika backend menggunakan domain lokal (misal: Lerd / Valet / Docker), contoh:
> ```env
> VITE_API_BASE_URL=http://repository-skripsi.test/api
> VITE_STORAGE_BASE_URL=http://repository-skripsi.test/storage
> ```

### 4. Menjalankan Server Pengembangan (*Development Server*)
Jalankan Vite development server:
```bash
npm run dev
```

Buka peramban (browser) dan akses:
```
http://localhost:5173
```

---

## 🌐 Menjalankan Akses di Jaringan Lokal (Akses dari HP / Perangkat Lain)

Jika Anda ingin membuka aplikasi dari smartphone atau laptop lain dalam satu jaringan Wi-Fi:

1. **Jalankan Vite dengan host 0.0.0.0:**
   ```bash
   npm run dev -- --host 0.0.0.0
   ```
2. **Sesuaikan `.env` dengan IP Laptop Anda:**
   Pastikan `VITE_API_BASE_URL` dan `VITE_STORAGE_BASE_URL` menggunakan alamat IP lokal laptop (misal: `192.168.1.10` atau `10.65.193.194`):
   ```env
   VITE_API_BASE_URL=http://10.65.193.194:8000/api
   VITE_STORAGE_BASE_URL=http://10.65.193.194:8000/storage
   ```
   *(Jangan lupa restart Vite server setelah mengubah `.env`)*
3. **Buka Port Firewall (Pengguna Linux/Ubuntu):**
   Jika menggunakan firewall `ufw`, izinkan port `5173` dan `8000`:
   ```bash
   sudo ufw allow 5173/tcp
   sudo ufw allow 8000/tcp
   ```

---

## 📦 Perintah Script yang Tersedia

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan Vite development server dengan Hot Module Replacement (HMR). |
| `npm run build` | Menjalankan type-checking TypeScript (`tsc -b`) dan mem-build bundle produksi ke folder `dist/`. |
| `npm run preview` | Menjalankan preview lokal dari hasil build folder `dist/`. |
| `npm run lint` | Menjalankan linter kode menggunakan Oxlint. |

---

## 📄 Lisensi

