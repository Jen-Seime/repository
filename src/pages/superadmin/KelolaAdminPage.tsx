import React, { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { Dialog } from '../../components/ui/Dialog';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  XCircle,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import type { PaginationMeta, ProfilUser } from '../../types/api.types';

export function KelolaAdminPage() {
  const [items, setItems] = useState<ProfilUser[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  // Filters
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Form Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<ProfilUser | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Row Actions
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingAdmin, setDeletingAdmin] = useState<ProfilUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAdminList({
        q: q.trim() || undefined,
        is_active:
          statusFilter === 'active'
            ? 1
            : statusFilter === 'inactive'
              ? 0
              : undefined,
        page,
        per_page: 15,
      });
      setItems(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      toast.error('Gagal memuat daftar akun admin', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAdmins();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchAdmins]);

  const handleResetFilters = () => {
    setQ('');
    setStatusFilter('');
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingAdmin(null);
    setName('');
    setEmail('');
    setPassword('');
    setIsActive(true);
    setFormOpen(true);
  };

  const openEditModal = (admin: ProfilUser) => {
    setEditingAdmin(admin);
    setName(admin.name);
    setEmail(admin.email);
    setPassword('');
    setIsActive(admin.is_active ?? true);
    setFormOpen(true);
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error('Data belum lengkap', 'Nama dan email admin wajib diisi.');
      return;
    }

    if (!editingAdmin && password.length < 8) {
      toast.error('Password terlalu pendek', 'Password wajib minimal 8 karakter.');
      return;
    }

    if (editingAdmin && password.trim() && password.trim().length < 8) {
      toast.error('Password terlalu pendek', 'Password baru wajib minimal 8 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingAdmin) {
        const res = await adminApi.updateAdmin(editingAdmin.id, {
          name: name.trim(),
          email: email.trim(),
          ...(password.trim() ? { password: password.trim() } : {}),
          is_active: isActive,
        });
        toast.success(res.message || 'Akun admin berhasil diperbarui');
      } else {
        const res = await adminApi.createAdmin({
          name: name.trim(),
          email: email.trim(),
          password,
          is_active: isActive,
        });
        toast.success(res.message || 'Akun admin berhasil ditambahkan');
      }
      setFormOpen(false);
      fetchAdmins();
    } catch (err) {
      toast.error('Gagal menyimpan akun admin', extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (admin: ProfilUser) => {
    const currentActive = admin.is_active ?? true;
    setTogglingId(admin.id);
    try {
      const res = await adminApi.toggleAdminStatus(admin.id, !currentActive);
      setItems((prev) =>
        prev.map((item) =>
          item.id === admin.id
            ? res.data || { ...item, is_active: !currentActive }
            : item
        )
      );
      toast.success(
        res.message ||
          (!currentActive
            ? 'Akun admin berhasil diaktifkan'
            : 'Akun admin berhasil dinonaktifkan'),
        !currentActive
          ? `${admin.name} kini dapat kembali login sebagai Kepala Perpustakaan.`
          : `Seluruh sesi token login aktif milik ${admin.name} telah dicabut.`
      );
    } catch (err) {
      toast.error('Gagal mengubah status akun admin', extractErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAdmin) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteAdmin(deletingAdmin.id);
      toast.success(res.message || 'Akun admin berhasil dihapus');
      setDeletingAdmin(null);
      fetchAdmins();
    } catch (err) {
      toast.error('Gagal menghapus akun admin', extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(q || statusFilter);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <UserCog size={15} className="text-amber-600" />
            <span>Otoritas Eksklusif Super Admin UNCP</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Kelola Akun Admin (Kepala Perpustakaan)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Kelola akun pejabat Kepala Perpustakaan (`kepala_perpustakaan`), atur status aktif/nonaktif
            beserta pencabutan sesi instan.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Tambah Admin Baru</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3">
          <div className="sm:col-span-7 relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama atau email Kepala Perpustakaan..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter Status Akun Admin"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none"
            >
              <option value="">Semua Status Akun</option>
              <option value="active">Status: Aktif</option>
              <option value="inactive">Status: Nonaktif</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex items-center justify-end">
            <button
              type="button"
              disabled={!hasFilters}
              onClick={handleResetFilters}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 disabled:opacity-40 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
            >
              <RefreshCw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* List / Table */}
      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-3 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-amber-800">
            <UserCog size={24} />
          </div>
          <p className="text-base font-bold text-slate-900">Belum Ada Akun Admin</p>
          <p className="text-xs sm:text-sm text-slate-500">
            Tidak ditemukan akun Kepala Perpustakaan yang sesuai dengan kriteria pencarian.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="md:hidden space-y-3">
            {items.map((admin) => {
              const active = admin.is_active ?? true;
              return (
                <div
                  key={admin.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? 'bg-yellow-400/25 text-amber-800 border border-amber-300/60'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        <ShieldCheck size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">{admin.name}</p>
                        <p className="text-xs text-slate-500 inline-flex items-center gap-1 break-all">
                          <Mail size={11} className="text-slate-400 shrink-0" />
                          <span className="truncate">{admin.email}</span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                        active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {active ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                      <span>{active ? 'Aktif' : 'Nonaktif'}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-amber-900">
                      <ShieldCheck size={13} className="text-amber-600" />
                      <span>Kepala Perpustakaan</span>
                    </span>
                    <span className="text-slate-500">
                      {admin.created_at
                        ? new Date(admin.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '-'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(admin)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 px-2.5 py-2 text-xs font-semibold text-slate-700"
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={togglingId === admin.id}
                      onClick={() => handleToggleStatus(admin)}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-semibold disabled:opacity-50 ${
                        active
                          ? 'border-amber-200 bg-amber-50 text-amber-800'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <Power size={13} />
                      <span>
                        {togglingId === admin.id ? '...' : active ? 'Nonaktif' : 'Aktifkan'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingAdmin(admin)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50/70 px-2.5 py-2 text-xs font-semibold text-rose-700"
                    >
                      <Trash2 size={13} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Nama & Email Admin</th>
                    <th className="px-5 py-3.5">Role Sistem</th>
                    <th className="px-5 py-3.5">Status Akun</th>
                    <th className="px-5 py-3.5">Tanggal Dibuat</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((admin) => {
                    const active = admin.is_active ?? true;
                    return (
                      <tr key={admin.id} className="hover:bg-amber-50/30 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                active
                                  ? 'bg-yellow-400/25 text-amber-800 border border-amber-300/60'
                                  : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              <ShieldCheck size={17} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{admin.name}</p>
                              <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                                <Mail size={12} className="text-slate-400" />
                                <span>{admin.email}</span>
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-900">
                            <ShieldCheck size={13} className="text-amber-600" />
                            <span>Kepala Perpustakaan</span>
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold border ${
                              active
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {active ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                            <span>{active ? 'Aktif' : 'Nonaktif'}</span>
                          </span>
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-600">
                          {admin.created_at ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar size={13} className="text-slate-400" />
                              {new Date(admin.created_at).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(admin)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                            >
                              <Pencil size={13} />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              disabled={togglingId === admin.id}
                              onClick={() => handleToggleStatus(admin)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                active
                                  ? 'border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-amber-800'
                                  : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              <Power size={13} />
                              <span>
                                {togglingId === admin.id
                                  ? '...'
                                  : active
                                    ? 'Nonaktifkan'
                                    : 'Aktifkan'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingAdmin(admin)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/60 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors"
                            >
                              <Trash2 size={13} />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 px-4 py-3 sm:px-5 sm:py-3.5 shadow-2xs">
          <p className="text-xs text-slate-600 text-center sm:text-left">
            Halaman <span className="font-mono font-bold text-slate-900">{meta.current_page}</span>{' '}
            dari <span className="font-mono font-bold text-slate-900">{meta.last_page}</span>
          </p>
          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              disabled={meta.current_page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={meta.current_page >= meta.last_page}
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200 disabled:opacity-40"
            >
              <span>Berikutnya</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Admin */}
      <Dialog
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        title={editingAdmin ? 'Edit Akun Admin (Kepala Perpustakaan)' : 'Tambah Akun Admin Baru'}
        description={
          editingAdmin
            ? 'Perbarui informasi nama, email, kata sandi, atau status aktif akun Kepala Perpustakaan.'
            : 'Buat akun Kepala Perpustakaan baru untuk memverifikasi skripsi dan mengelola data master.'
        }
      >
        <form onSubmit={handleSaveAdmin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Nama Lengkap & Gelar <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Dr. Hendra Wijaya, M.Kom."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Email Institusi <span className="text-rose-600">*</span>
            </label>
            <input
              type="email"
              required
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hendra.perpus@universitas.ac.id"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Kata Sandi (Password){' '}
              {editingAdmin ? (
                <span className="text-slate-400 font-normal normal-case">
                  (Kosongkan jika tidak ingin mengubah password)
                </span>
              ) : (
                <span className="text-rose-600">*</span>
              )}
            </label>
            <input
              type="password"
              required={!editingAdmin}
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                editingAdmin ? 'Minimal 8 karakter jika diisi...' : 'Minimal 8 karakter'
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:bg-white focus:outline-none"
            />
          </div>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-slate-800">Status Akun Aktif</p>
              <p className="text-[11px] text-slate-500">
                Jika dinonaktifkan, seluruh token login aktif milik admin ini langsung dicabut.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
            />
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 disabled:opacity-60 px-5 py-2 text-xs font-extrabold text-slate-950 cursor-pointer"
            >
              {submitting
                ? 'Menyimpan...'
                : editingAdmin
                  ? 'Simpan Perubahan'
                  : 'Tambah Admin'}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Dialog Konfirmasi Hapus Admin */}
      <Dialog
        open={Boolean(deletingAdmin)}
        onClose={() => !deleting && setDeletingAdmin(null)}
        title="Hapus Akun Admin"
        description="Tindakan ini akan menghapus akun Kepala Perpustakaan beserta seluruh sesi loginnya secara permanen."
      >
        <div className="space-y-4">
          {deletingAdmin && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 space-y-1">
              <p className="font-bold">{deletingAdmin.name}</p>
              <p className="font-mono">{deletingAdmin.email}</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setDeletingAdmin(null)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Trash2 size={14} />
              <span>{deleting ? 'Menghapus...' : 'Ya, Hapus Admin'}</span>
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
