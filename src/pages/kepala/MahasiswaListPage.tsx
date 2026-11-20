import React, { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { repositoryApi } from '../../api/repository.api';
import { Dialog } from '../../components/ui/Dialog';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Mail,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  Users,
  XCircle,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import type {
  PaginationMeta,
  ProfilUser,
  ProgramStudi,
} from '../../types/api.types';

export function MahasiswaListPage() {
  const [items, setItems] = useState<ProfilUser[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [prodiList, setProdiList] = useState<ProgramStudi[]>([]);

  // Filter states
  const [q, setQ] = useState('');
  const [programStudiId, setProgramStudiId] = useState('');
  const [angkatanFilter, setAngkatanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Add / Edit Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ProfilUser | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nim, setNim] = useState('');
  const [formProdiId, setFormProdiId] = useState('');
  const [angkatan, setAngkatan] = useState(String(new Date().getFullYear()));
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Action states
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingUser, setDeletingUser] = useState<ProfilUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    repositoryApi
      .getProgramStudi()
      .then((list) => {
        setProdiList(list);
        if (list.length > 0) {
          setFormProdiId(String(list[0].id));
        }
      })
      .catch(() => {});
  }, []);

  const fetchMahasiswa = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getMahasiswaList({
        q: q.trim() || undefined,
        program_studi_id: programStudiId || undefined,
        angkatan: angkatanFilter.trim() || undefined,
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
      toast.error('Gagal memuat daftar akun mahasiswa', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, programStudiId, angkatanFilter, statusFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMahasiswa();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchMahasiswa]);

  const handleResetFilters = () => {
    setQ('');
    setProgramStudiId('');
    setAngkatanFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setPassword('');
    setNim('');
    setFormProdiId(prodiList[0] ? String(prodiList[0].id) : '');
    setAngkatan(String(new Date().getFullYear()));
    setIsActive(true);
    setFormOpen(true);
  };

  const openEditModal = (mhs: ProfilUser) => {
    setEditingUser(mhs);
    setName(mhs.name);
    setEmail(mhs.email);
    setPassword('');
    setNim(mhs.mahasiswa?.nim || '');
    const matchedProdiId =
      mhs.mahasiswa?.program_studi_id ||
      prodiList.find((p) => p.nama === mhs.mahasiswa?.program_studi)?.id ||
      prodiList[0]?.id ||
      '';
    setFormProdiId(String(matchedProdiId));
    setAngkatan(String(mhs.mahasiswa?.angkatan || new Date().getFullYear()));
    setIsActive(mhs.is_active ?? true);
    setFormOpen(true);
  };

  const handleSaveMahasiswa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !nim.trim() || !formProdiId || !angkatan.trim()) {
      toast.error('Data belum lengkap', 'Mohon lengkapi seluruh field wajib.');
      return;
    }

    if (!editingUser && password.length < 8) {
      toast.error('Password terlalu pendek', 'Password wajib minimal 8 karakter.');
      return;
    }

    if (editingUser && password.trim() && password.trim().length < 8) {
      toast.error('Password terlalu pendek', 'Password baru wajib minimal 8 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingUser) {
        const res = await adminApi.updateMahasiswa(editingUser.id, {
          name: name.trim(),
          email: email.trim(),
          ...(password.trim() ? { password: password.trim() } : {}),
          nim: nim.trim(),
          program_studi_id: Number(formProdiId),
          angkatan: Number(angkatan),
          is_active: isActive,
        });
        toast.success(res.message || 'Akun mahasiswa berhasil diperbarui');
      } else {
        const res = await adminApi.createMahasiswa({
          name: name.trim(),
          email: email.trim(),
          password,
          nim: nim.trim(),
          program_studi_id: Number(formProdiId),
          angkatan: Number(angkatan),
          is_active: isActive,
        });
        toast.success(res.message || 'Akun mahasiswa berhasil ditambahkan');
      }
      setFormOpen(false);
      fetchMahasiswa();
    } catch (err) {
      toast.error('Gagal menyimpan akun mahasiswa', extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (mhs: ProfilUser) => {
    const currentActive = mhs.is_active ?? true;
    setTogglingId(mhs.id);
    try {
      const res = await adminApi.toggleMahasiswaStatus(mhs.id, !currentActive);
      setItems((prev) =>
        prev.map((item) =>
          item.id === mhs.id
            ? res.data || { ...item, is_active: !currentActive }
            : item
        )
      );
      toast.success(
        res.message ||
          (!currentActive
            ? 'Akun mahasiswa berhasil diaktifkan'
            : 'Akun mahasiswa berhasil dinonaktifkan'),
        !currentActive
          ? `${mhs.name} kini dapat kembali login ke sistem.`
          : `Sesi token login ${mhs.name} telah dicabut.`
      );
    } catch (err) {
      toast.error('Gagal mengubah status akun', extractErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteMahasiswa(deletingUser.id);
      toast.success(res.message || 'Akun mahasiswa berhasil dihapus');
      setDeletingUser(null);
      fetchMahasiswa();
    } catch (err) {
      toast.error('Gagal menghapus akun mahasiswa', extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(q || programStudiId || angkatanFilter || statusFilter);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <Users size={15} className="text-amber-600" />
            <span>Manajemen Pengguna Akademik UNCP</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Kelola Akun Mahasiswa
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Tambah, perbarui, nonaktifkan/aktifkan kembali akses login, atau hapus akun mahasiswa.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>Tambah Mahasiswa</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3">
          {/* Search */}
          <div className="sm:col-span-2 lg:col-span-4 relative">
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
              placeholder="Cari nama, email, atau NIM mahasiswa..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Program Studi */}
          <div className="lg:col-span-3">
            <select
              value={programStudiId}
              onChange={(e) => {
                setProgramStudiId(e.target.value);
                setPage(1);
              }}
              aria-label="Filter Program Studi"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none"
            >
              <option value="">Semua Program Studi</option>
              {prodiList.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.nama} ({p.kode})
                </option>
              ))}
            </select>
          </div>

          {/* Angkatan */}
          <div className="lg:col-span-2">
            <input
              type="number"
              min={2000}
              max={2100}
              value={angkatanFilter}
              onChange={(e) => {
                setAngkatanFilter(e.target.value);
                setPage(1);
              }}
              placeholder="Angkatan (mis. 2021)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 font-mono text-xs sm:text-sm text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Status Akun */}
          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter Status Akun"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none"
            >
              <option value="">Semua Status</option>
              <option value="active">Status: Aktif</option>
              <option value="inactive">Status: Nonaktif</option>
            </select>
          </div>

          {/* Reset */}
          <div className="lg:col-span-1 flex items-center justify-end">
            <button
              type="button"
              disabled={!hasFilters}
              onClick={handleResetFilters}
              title="Reset Filter"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 disabled:opacity-40 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
            >
              <RefreshCw size={14} />
              <span className="lg:hidden">Reset Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* List / Table */}
      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-3 animate-pulse">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-14 rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-amber-800">
            <Users size={24} />
          </div>
          <p className="text-base font-bold text-slate-900">Tidak Ada Data Mahasiswa</p>
          <p className="text-xs sm:text-sm text-slate-500">
            Belum ada akun mahasiswa yang sesuai dengan filter pencarian.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="md:hidden space-y-3">
            {items.map((mhs) => {
              const active = mhs.is_active ?? true;
              return (
                <div
                  key={mhs.id}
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
                        <GraduationCap size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">{mhs.name}</p>
                        <p className="text-xs text-slate-500 inline-flex items-center gap-1 break-all">
                          <Mail size={11} className="text-slate-400 shrink-0" />
                          <span className="truncate">{mhs.email}</span>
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

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        NIM / Angkatan
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {mhs.mahasiswa?.nim || '-'} ({mhs.mahasiswa?.angkatan || '-'})
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Program Studi
                      </span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {mhs.mahasiswa?.program_studi || '-'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(mhs)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 px-2.5 py-2 text-xs font-semibold text-slate-700"
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={togglingId === mhs.id}
                      onClick={() => handleToggleStatus(mhs)}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-semibold disabled:opacity-50 ${
                        active
                          ? 'border-amber-200 bg-amber-50 text-amber-800'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <Power size={13} />
                      <span>
                        {togglingId === mhs.id ? '...' : active ? 'Nonaktif' : 'Aktifkan'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingUser(mhs)}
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
                    <th className="px-5 py-3.5">Mahasiswa & Email</th>
                    <th className="px-5 py-3.5">NIM</th>
                    <th className="px-5 py-3.5">Program Studi</th>
                    <th className="px-5 py-3.5">Angkatan</th>
                    <th className="px-5 py-3.5">Status Akun</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((mhs) => {
                    const active = mhs.is_active ?? true;
                    return (
                      <tr key={mhs.id} className="hover:bg-amber-50/30 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                active
                                  ? 'bg-yellow-400/25 text-amber-800 border border-amber-300/60'
                                  : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              <GraduationCap size={17} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{mhs.name}</p>
                              <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                                <Mail size={12} className="text-slate-400" />
                                <span>{mhs.email}</span>
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-800">
                          {mhs.mahasiswa?.nim || '-'}
                        </td>

                        <td className="px-5 py-4 text-slate-700">
                          {mhs.mahasiswa?.program_studi || '-'}
                        </td>

                        <td className="px-5 py-4 font-mono text-xs text-slate-600">
                          {mhs.mahasiswa?.angkatan || '-'}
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

                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(mhs)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                              title="Edit Akun Mahasiswa"
                            >
                              <Pencil size={13} />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              disabled={togglingId === mhs.id}
                              onClick={() => handleToggleStatus(mhs)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                active
                                  ? 'border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-amber-800'
                                  : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                              }`}
                              title={
                                active
                                  ? 'Nonaktifkan akun & cabut sesi token login'
                                  : 'Aktifkan kembali akun mahasiswa'
                              }
                            >
                              <Power size={13} />
                              <span>
                                {togglingId === mhs.id
                                  ? '...'
                                  : active
                                    ? 'Nonaktifkan'
                                    : 'Aktifkan'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingUser(mhs)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/60 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors"
                              title="Hapus Akun Mahasiswa"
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
            dari <span className="font-mono font-bold text-slate-900">{meta.last_page}</span> •
            Total <span className="font-mono font-bold text-slate-900">{meta.total}</span> mahasiswa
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

      {/* Modal Tambah / Edit Mahasiswa */}
      <Dialog
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        title={editingUser ? 'Edit Akun Mahasiswa' : 'Tambah Akun Mahasiswa Baru'}
        description={
          editingUser
            ? 'Perbarui data profil akademik atau kata sandi akun mahasiswa.'
            : 'Daftarkan akun mahasiswa baru agar dapat mengakses layanan repositori skripsi.'
        }
      >
        <form onSubmit={handleSaveMahasiswa} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Nama Lengkap Mahasiswa <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={255}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Ahmad Fauzi"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Nomor Induk Mahasiswa (NIM) <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={30}
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="Contoh: 210101001"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Tahun Angkatan <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                required
                min={2000}
                max={2100}
                value={angkatan}
                onChange={(e) => setAngkatan(e.target.value)}
                placeholder="2021"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Program Studi <span className="text-rose-600">*</span>
              </label>
              <select
                required
                value={formProdiId}
                onChange={(e) => setFormProdiId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              >
                <option value="" disabled>
                  Pilih Program Studi
                </option>
                {prodiList.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.nama} ({p.kode})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Email Institusi <span className="text-rose-600">*</span>
              </label>
              <input
                type="email"
                required
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ahmad.fauzi@mahasiswa.ac.id"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Kata Sandi (Password){' '}
                {editingUser ? (
                  <span className="text-slate-400 font-normal normal-case">
                    (Kosongkan jika tidak ingin mengubah password)
                  </span>
                ) : (
                  <span className="text-rose-600">*</span>
                )}
              </label>
              <input
                type="password"
                required={!editingUser}
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  editingUser ? 'Minimal 8 karakter jika diisi...' : 'Minimal 8 karakter'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-slate-800">Status Akun Aktif</p>
              <p className="text-[11px] text-slate-500">
                Jika dinonaktifkan, mahasiswa tidak dapat login ke dalam aplikasi.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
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
                : editingUser
                  ? 'Simpan Perubahan'
                  : 'Tambah Mahasiswa'}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Dialog Konfirmasi Hapus Mahasiswa */}
      <Dialog
        open={Boolean(deletingUser)}
        onClose={() => !deleting && setDeletingUser(null)}
        title="Hapus Akun Mahasiswa"
        description="Tindakan ini akan menghapus akun mahasiswa beserta akses loginnya secara permanen."
      >
        <div className="space-y-4">
          {deletingUser && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 space-y-1">
              <p className="font-bold">{deletingUser.name}</p>
              <p className="font-mono">
                NIM: {deletingUser.mahasiswa?.nim || '-'} • {deletingUser.email}
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setDeletingUser(null)}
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
              <span>{deleting ? 'Menghapus...' : 'Ya, Hapus Akun'}</span>
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
