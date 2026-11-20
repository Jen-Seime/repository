import { useCallback, useEffect, useState } from 'react';
import { repositoryApi } from '../../api/repository.api';
import { SkripsiCard } from '../../components/skripsi/SkripsiCard';
import { SkripsiFilterBar } from '../../components/skripsi/SkripsiFilterBar';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { Link } from '../../lib/router';
import type {
  Kategori,
  PaginationMeta,
  ProgramStudi,
  Skripsi,
} from '../../types/api.types';

export function RepositoryListPage() {
  const { role } = useAuth();

  const [skripsiList, setSkripsiList] = useState<Skripsi[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [prodiList, setProdiList] = useState<ProgramStudi[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [savingId, setSavingId] = useState<number | null>(null);

  const [q, setQ] = useState('');
  const [kategoriId, setKategoriId] = useState('');
  const [programStudiId, setProgramStudiId] = useState('');
  const [tahun, setTahun] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    repositoryApi.getKategori().then(setKategoriList).catch(() => {});
    repositoryApi.getProgramStudi().then(setProdiList).catch(() => {});

    if (role === 'mahasiswa') {
      repositoryApi
        .getSavedSkripsi()
        .then((items) => {
          const ids = items.map((item) => item.skripsi?.id ?? item.skripsi_id ?? item.id);
          setSavedIds(ids);
        })
        .catch(() => {});
    }
  }, [role]);

  const fetchRepository = useCallback(async () => {
    setLoading(true);
    try {
      const res = await repositoryApi.getRepositoryList({
        q: q.trim() || undefined,
        kategori_id: kategoriId || undefined,
        program_studi_id: programStudiId || undefined,
        tahun: tahun || undefined,
        page,
        per_page: 9,
      });
      setSkripsiList(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      toast.error('Gagal memuat katalog skripsi', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, kategoriId, programStudiId, tahun, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRepository();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchRepository]);

  const handleToggleSave = async (skripsi: Skripsi) => {
    if (role !== 'mahasiswa') return;
    setSavingId(skripsi.id);
    const alreadySaved = savedIds.includes(skripsi.id);

    try {
      if (alreadySaved) {
        await repositoryApi.unsaveSkripsi(skripsi.id);
        setSavedIds((prev) => prev.filter((id) => id !== skripsi.id));
        toast.info('Dihapus dari Simpanan', `"${skripsi.judul.slice(0, 45)}..." dihapus.`);
      } else {
        await repositoryApi.saveSkripsi(skripsi.id);
        setSavedIds((prev) => [...prev, skripsi.id]);
        toast.success('Skripsi Disimpan', 'Ditambahkan ke daftar Skripsi Tersimpan.');
      }
    } catch (err) {
      toast.error('Gagal memperbarui simpanan', extractErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  const handleResetFilters = () => {
    setQ('');
    setKategoriId('');
    setProgramStudiId('');
    setTahun('');
    setPage(1);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <BookOpen size={15} className="text-amber-600" />
            <span>Katalog Digital Terverifikasi UNCP</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Eksplorasi Repository Skripsi
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Telusuri karya ilmiah dan skripsi mahasiswa Universitas Cokroaminoto Palopo yang telah
            diverifikasi oleh perpustakaan.
          </p>
        </div>

        {role === 'mahasiswa' && (
          <Link
            to="/search"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors shrink-0"
          >
            <Sparkles size={16} />
            <span>AI Semantic Search</span>
          </Link>
        )}
      </div>

      {/* Filter Bar */}
      <SkripsiFilterBar
        q={q}
        kategoriId={kategoriId}
        programStudiId={programStudiId}
        tahun={tahun}
        kategoriList={kategoriList}
        prodiList={prodiList}
        onChangeQ={(val) => {
          setQ(val);
          setPage(1);
        }}
        onChangeKategori={(val) => {
          setKategoriId(val);
          setPage(1);
        }}
        onChangeProdi={(val) => {
          setProgramStudiId(val);
          setPage(1);
        }}
        onChangeTahun={(val) => {
          setTahun(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      {/* Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
        <span>
          Menampilkan{' '}
          <strong className="font-semibold text-slate-800">{skripsiList.length}</strong> skripsi
          {meta?.total !== undefined && (
            <>
              {' '}
              dari total <strong className="font-mono text-slate-800">{meta.total}</strong> dokumen
              disetujui
            </>
          )}
        </span>
        {meta && meta.last_page > 1 && (
          <span className="font-mono">
            Halaman {meta.current_page} / {meta.last_page}
          </span>
        )}
      </div>

      {/* Content Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4 animate-pulse"
            >
              <div className="flex gap-2">
                <div className="h-6 w-24 rounded-lg bg-slate-200" />
                <div className="h-6 w-16 rounded-lg bg-slate-100" />
              </div>
              <div className="h-5 w-full rounded bg-slate-200" />
              <div className="h-5 w-4/5 rounded bg-slate-200" />
              <div className="h-16 w-full rounded bg-slate-100" />
              <div className="h-8 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : skripsiList.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 border border-amber-200">
            <BookOpen size={24} />
          </div>
          <h3 className="text-base font-bold text-slate-900">Tidak Ada Skripsi Ditemukan</h3>
          <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-500">
            Tidak ada dokumen skripsi yang cocok dengan kombinasi kata kunci atau filter yang Anda
            pilih.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 transition-colors"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {skripsiList.map((skripsi) => (
            <SkripsiCard
              key={skripsi.id}
              skripsi={skripsi}
              isSaved={savedIds.includes(skripsi.id)}
              onToggleSave={role === 'mahasiswa' ? handleToggleSave : undefined}
              savingId={savingId}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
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
    </div>
  );
}
