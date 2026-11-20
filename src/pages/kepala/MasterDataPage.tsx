import React, { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { repositoryApi } from '../../api/repository.api';
import { Dialog } from '../../components/ui/Dialog';
import {
  Building2,
  Database,
  Pencil,
  Plus,
  Tag,
  Trash2,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import type { Kategori, ProgramStudi } from '../../types/api.types';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function MasterDataPage() {
  const [activeTab, setActiveTab] = useState<'kategori' | 'prodi'>('kategori');

  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [prodiList, setProdiList] = useState<ProgramStudi[]>([]);
  const [loading, setLoading] = useState(true);

  // Kategori Modal State
  const [katModalOpen, setKatModalOpen] = useState(false);
  const [editingKategori, setEditingKategori] = useState<Kategori | null>(null);
  const [katNama, setKatNama] = useState('');
  const [katSlug, setKatSlug] = useState('');
  const [savingKat, setSavingKat] = useState(false);

  // Program Studi Modal State
  const [prodiModalOpen, setProdiModalOpen] = useState(false);
  const [editingProdi, setEditingProdi] = useState<ProgramStudi | null>(null);
  const [prodiKode, setProdiKode] = useState('');
  const [prodiNama, setProdiNama] = useState('');
  const [savingProdi, setSavingProdi] = useState(false);

  const fetchAllMaster = useCallback(async () => {
    setLoading(true);
    try {
      const [kats, prodis] = await Promise.all([
        repositoryApi.getKategori(),
        repositoryApi.getProgramStudi(),
      ]);
      setKategoriList(kats);
      setProdiList(prodis);
    } catch (err) {
      toast.error('Gagal memuat data master', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllMaster();
  }, [fetchAllMaster]);

  // Kategori Handlers
  const openCreateKategori = () => {
    setEditingKategori(null);
    setKatNama('');
    setKatSlug('');
    setKatModalOpen(true);
  };

  const openEditKategori = (kat: Kategori) => {
    setEditingKategori(kat);
    setKatNama(kat.nama);
    setKatSlug(kat.slug);
    setKatModalOpen(true);
  };

  const handleSaveKategori = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!katNama.trim()) return;
    const finalSlug = katSlug.trim() || slugify(katNama);
    setSavingKat(true);

    try {
      if (editingKategori) {
        const res = await adminApi.updateKategori(editingKategori.id, {
          nama: katNama.trim(),
          slug: finalSlug,
        });
        toast.success(res.message || 'Kategori berhasil diperbarui');
      } else {
        const res = await adminApi.createKategori({
          nama: katNama.trim(),
          slug: finalSlug,
        });
        toast.success(res.message || 'Kategori berhasil dibuat');
      }
      setKatModalOpen(false);
      fetchAllMaster();
    } catch (err) {
      toast.error('Gagal menyimpan kategori', extractErrorMessage(err));
    } finally {
      setSavingKat(false);
    }
  };

  const handleDeleteKategori = async (kat: Kategori) => {
    try {
      const res = await adminApi.deleteKategori(kat.id);
      toast.success(res.message || 'Kategori berhasil dihapus');
      setKategoriList((prev) => prev.filter((item) => item.id !== kat.id));
    } catch (err) {
      toast.error('Gagal menghapus kategori', extractErrorMessage(err));
    }
  };

  // Program Studi Handlers
  const openCreateProdi = () => {
    setEditingProdi(null);
    setProdiKode('');
    setProdiNama('');
    setProdiModalOpen(true);
  };

  const openEditProdi = (prodi: ProgramStudi) => {
    setEditingProdi(prodi);
    setProdiKode(prodi.kode);
    setProdiNama(prodi.nama);
    setProdiModalOpen(true);
  };

  const handleSaveProdi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodiKode.trim() || !prodiNama.trim()) return;
    setSavingProdi(true);

    try {
      if (editingProdi) {
        const res = await adminApi.updateProgramStudi(editingProdi.id, {
          kode: prodiKode.trim().toUpperCase(),
          nama: prodiNama.trim(),
        });
        toast.success(res.message || 'Program Studi berhasil diperbarui');
      } else {
        const res = await adminApi.createProgramStudi({
          kode: prodiKode.trim().toUpperCase(),
          nama: prodiNama.trim(),
        });
        toast.success(res.message || 'Program Studi berhasil dibuat');
      }
      setProdiModalOpen(false);
      fetchAllMaster();
    } catch (err) {
      toast.error('Gagal menyimpan program studi', extractErrorMessage(err));
    } finally {
      setSavingProdi(false);
    }
  };

  const handleDeleteProdi = async (prodi: ProgramStudi) => {
    try {
      const res = await adminApi.deleteProgramStudi(prodi.id);
      toast.success(res.message || 'Program Studi berhasil dihapus');
      setProdiList((prev) => prev.filter((item) => item.id !== prodi.id));
    } catch (err) {
      toast.error('Gagal menghapus program studi', extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <Database size={15} className="text-amber-600" />
            <span>Konfigurasi Data Referensi UNCP</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Manajemen Master Data
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Kelola daftar Kategori Topik Skripsi dan Program Studi yang digunakan pada repositori.
          </p>
        </div>

        {activeTab === 'kategori' ? (
          <button
            type="button"
            onClick={openCreateKategori}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>Tambah Kategori Baru</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={openCreateProdi}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>Tambah Program Studi</span>
          </button>
        )}
      </div>

      {/* Tabs Switcher */}
      <div className="grid grid-cols-2 sm:inline-flex rounded-2xl bg-white border border-slate-200 p-1 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('kategori')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 sm:px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'kategori'
              ? 'bg-yellow-400 text-slate-950 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Tag size={14} className="shrink-0" />
          <span className="truncate">Kategori ({kategoriList.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('prodi')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 sm:px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
            activeTab === 'prodi'
              ? 'bg-yellow-400 text-slate-950 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 size={14} className="shrink-0" />
          <span className="truncate">Program Studi ({prodiList.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-12 rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : activeTab === 'kategori' ? (
        <>
          {/* Mobile Card View (< md) */}
          <div className="md:hidden space-y-2.5">
            {kategoriList.map((kat) => (
              <div
                key={kat.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Tag size={14} className="text-amber-600 shrink-0" />
                    <span className="truncate">{kat.nama}</span>
                  </p>
                  <p className="font-mono text-xs text-slate-500 truncate mt-0.5">{kat.slug}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditKategori(kat)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <Pencil size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteKategori(kat)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Nama Kategori</th>
                  <th className="px-5 py-3.5">Slug URL</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kategoriList.map((kat) => (
                  <tr key={kat.id} className="hover:bg-amber-50/30 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      <span className="inline-flex items-center gap-2">
                        <Tag size={14} className="text-amber-600" />
                        {kat.nama}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {kat.slug}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditKategori(kat)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Pencil size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteKategori(kat)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                        >
                          <Trash2 size={13} />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="md:hidden space-y-2.5">
            {prodiList.map((prodi) => (
              <div
                key={prodi.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="rounded-xl bg-yellow-400/25 border border-amber-300 px-2.5 py-1 font-mono text-xs font-extrabold text-amber-950 shrink-0">
                    {prodi.kode}
                  </span>
                  <p className="font-bold text-sm text-slate-900 truncate">{prodi.nama}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditProdi(prodi)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <Pencil size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProdi(prodi)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Kode Prodi</th>
                  <th className="px-5 py-3.5">Nama Program Studi</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prodiList.map((prodi) => (
                  <tr key={prodi.id} className="hover:bg-amber-50/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-yellow-400/25 border border-amber-300 px-2.5 py-1 font-mono text-xs font-extrabold text-amber-950">
                        {prodi.kode}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {prodi.nama}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProdi(prodi)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Pencil size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProdi(prodi)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                        >
                          <Trash2 size={13} />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Modal Tambah / Edit Kategori */}
      <Dialog
        open={katModalOpen}
        onClose={() => setKatModalOpen(false)}
        title={editingKategori ? 'Edit Kategori Skripsi' : 'Tambah Kategori Skripsi'}
        description="Slug URL akan dibuat secara otomatis dari nama kategori."
      >
        <form onSubmit={handleSaveKategori} className="space-y-4">
          <div>
            <label
              htmlFor="kat-nama"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Nama Kategori <span className="text-rose-600">*</span>
            </label>
            <input
              id="kat-nama"
              type="text"
              required
              value={katNama}
              onChange={(e) => {
                setKatNama(e.target.value);
                setKatSlug(slugify(e.target.value));
              }}
              placeholder="Contoh: Rekayasa Perangkat Lunak"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="kat-slug"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Slug URL <span className="text-rose-600">*</span>
            </label>
            <input
              id="kat-slug"
              type="text"
              required
              value={katSlug}
              onChange={(e) => setKatSlug(slugify(e.target.value))}
              placeholder="rekayasa-perangkat-lunak"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono text-slate-700 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setKatModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingKat}
              className="rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 disabled:opacity-50 px-5 py-2 text-xs font-extrabold text-slate-950 cursor-pointer"
            >
              {savingKat ? 'Menyimpan...' : 'Simpan Kategori'}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Modal Tambah / Edit Program Studi */}
      <Dialog
        open={prodiModalOpen}
        onClose={() => setProdiModalOpen(false)}
        title={editingProdi ? 'Edit Program Studi' : 'Tambah Program Studi'}
        description="Masukkan kode singkatan dan nama resmi program studi."
      >
        <form onSubmit={handleSaveProdi} className="space-y-4">
          <div>
            <label
              htmlFor="prodi-kode"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Kode Program Studi <span className="text-rose-600">*</span>
            </label>
            <input
              id="prodi-kode"
              type="text"
              required
              maxLength={10}
              value={prodiKode}
              onChange={(e) => setProdiKode(e.target.value.toUpperCase())}
              placeholder="Contoh: TI atau SI"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prodi-nama"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Nama Program Studi <span className="text-rose-600">*</span>
            </label>
            <input
              id="prodi-nama"
              type="text"
              required
              value={prodiNama}
              onChange={(e) => setProdiNama(e.target.value)}
              placeholder="Contoh: Teknik Informatika"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setProdiModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingProdi}
              className="rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 disabled:opacity-50 px-5 py-2 text-xs font-extrabold text-slate-950 cursor-pointer"
            >
              {savingProdi ? 'Menyimpan...' : 'Simpan Program Studi'}
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
