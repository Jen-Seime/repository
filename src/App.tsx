import { AppShell } from './components/layout/AppShell';
import {
  ProtectedRoute,
  RoleRoute,
  RootRedirect,
} from './components/layout/RoleGuard';
import { Toaster } from './components/ui/Toast';
import { AuthProvider } from './context/AuthContext';
import { BrowserRouter, Navigate, Route, Routes } from './lib/router';
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardStatistikPage } from './pages/kepala/DashboardStatistikPage';
import { MahasiswaListPage } from './pages/kepala/MahasiswaListPage';
import { MasterDataPage } from './pages/kepala/MasterDataPage';
import { VerifikasiDetailPage } from './pages/kepala/VerifikasiDetailPage';
import { VerifikasiListPage } from './pages/kepala/VerifikasiListPage';
import { MySkripsiFormPage } from './pages/mahasiswa/MySkripsiFormPage';
import { MySkripsiPage } from './pages/mahasiswa/MySkripsiPage';
import { SavedSkripsiPage } from './pages/mahasiswa/SavedSkripsiPage';
import { SemanticSearchPage } from './pages/mahasiswa/SemanticSearchPage';
import { ProfilePage } from './pages/shared/ProfilePage';
import { RepositoryDetailPage } from './pages/shared/RepositoryDetailPage';
import { RepositoryListPage } from './pages/shared/RepositoryListPage';
import { AiSettingsPage } from './pages/superadmin/AiSettingsPage';
import { KelolaAdminPage } from './pages/superadmin/KelolaAdminPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public / Guest Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Root Redirect based on Role */}
          <Route path="/" element={<RootRedirect />} />

          {/* Shared Authenticated Routes (Mahasiswa, Kepala Perpustakaan, Super Admin) */}
          <Route
            path="/repository"
            element={
              <ProtectedRoute>
                <AppShell>
                  <RepositoryListPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/repository/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <RepositoryDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ProfilePage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route path="/profil" element={<Navigate to="/profile" replace />} />

          {/* Mahasiswa Role Routes */}
          <Route
            path="/search"
            element={
              <RoleRoute allowedRoles={['mahasiswa']}>
                <AppShell>
                  <SemanticSearchPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/my-skripsi"
            element={
              <RoleRoute allowedRoles={['mahasiswa']}>
                <AppShell>
                  <MySkripsiPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/my-skripsi/create"
            element={
              <RoleRoute allowedRoles={['mahasiswa']}>
                <AppShell>
                  <MySkripsiFormPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/my-skripsi/:id/edit"
            element={
              <RoleRoute allowedRoles={['mahasiswa']}>
                <AppShell>
                  <MySkripsiFormPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <RoleRoute allowedRoles={['mahasiswa']}>
                <AppShell>
                  <SavedSkripsiPage />
                </AppShell>
              </RoleRoute>
            }
          />

          {/* Kepala Perpustakaan & Super Admin Role Routes */}
          <Route
            path="/dashboard"
            element={
              <RoleRoute allowedRoles={['kepala_perpustakaan', 'super_admin']}>
                <AppShell>
                  <DashboardStatistikPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/verifikasi"
            element={
              <RoleRoute allowedRoles={['kepala_perpustakaan', 'super_admin']}>
                <AppShell>
                  <VerifikasiListPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/verifikasi/:id"
            element={
              <RoleRoute allowedRoles={['kepala_perpustakaan', 'super_admin']}>
                <AppShell>
                  <VerifikasiDetailPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/mahasiswa"
            element={
              <RoleRoute allowedRoles={['kepala_perpustakaan', 'super_admin']}>
                <AppShell>
                  <MahasiswaListPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/master"
            element={
              <RoleRoute allowedRoles={['kepala_perpustakaan', 'super_admin']}>
                <AppShell>
                  <MasterDataPage />
                </AppShell>
              </RoleRoute>
            }
          />

          {/* Super Admin Exclusive Route */}
          <Route
            path="/admin"
            element={
              <RoleRoute allowedRoles={['super_admin']}>
                <AppShell>
                  <KelolaAdminPage />
                </AppShell>
              </RoleRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <RoleRoute allowedRoles={['super_admin']}>
                <AppShell>
                  <AiSettingsPage />
                </AppShell>
              </RoleRoute>
            }
          />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Global Toast Notification Layer */}
        <Toaster />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
