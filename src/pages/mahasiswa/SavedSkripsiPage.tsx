import { useCallback, useEffect, useState } from 'react';
import { repositoryApi } from '../../api/repository.api';
import { SkripsiCard } from '../../components/skripsi/SkripsiCard';
import { Bookmark, BookOpen, Sparkles } from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { Link } from '../../lib/router';
import type { SavedSkripsiItem, Skripsi } from '../../types/api.types';

function normalizeSavedSkripsi(item: SavedSkripsiItem): Skripsi | null {
  if (item.skripsi && item.skripsi.judul) {
    return item.skripsi;
  }
  if (item.judul) {
    return {
      id: item.skripsi_id || item.id,
      judul: item.judul,
      abstrak: item.abstrak || '',
      kata_kunci: item.kata_kunci || '',
      tahun: item.tahun || new Date().getFullYear(),
      status: item.status || 'disetujui',
      di_upload: item.di_upload || item.created_at || '',
      catatan: item.catatan ?? null,
      program_studi: item.program_studi,
      kategori: item.kategori,
      mahasiswa: item.mahasiswa,
      files: item.files,
    };
  }
  return null;
}

export function SavedSkripsiPage() {
  const [savedList, setSavedList] = useState<Skripsi[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    try {
      const rawItems = await repositoryApi.getSavedSkripsi();
      const mapped = rawItems
        .map(normalizeSavedSkripsi)
        .filter((s): s is Skripsi => s !== null);
      setSavedList(mapped);
    } catch (err) {
      toast.error('Gagal memuat daftar simpanan', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  const handleUnsave = async (skripsi: Skripsi) => {
    setRemovingId(skripsi.id);
    try {
      await repositoryApi.unsaveSkripsi(skripsi.id);
      setSavedList((prev) => prev.filter((item) => item.id !== skripsi.id));
      toast.info('Dihapus dari Simpanan', `"${skripsi.judul.slice(0, 45)}..." telah dihapus.`);
    } catch (err) {
      toast.error('Gagal menghapus simpanan', extractErrorMessage(err));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <Bookmark size={15} className="text-amber-600" />
            <span>Koleksi Referensi Pribadi</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Skripsi Tersimpan (Bookmark)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Daftar skripsi pilihan yang Anda simpan sebagai referensi tinjauan pustaka penelitian.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/search"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors"
          >
            <Sparkles size={15} />
            <span>Cari Referensi AI</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4 animate-pulse"
            >
              <div className="h-6 w-28 rounded bg-slate-200" />
              <div className="h-6 w-full rounded bg-slate-200" />
              <div className="h-16 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : savedList.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-amber-800 border border-amber-200">
            <Bookmark size={26} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Belum Ada Skripsi yang Disimpan</h3>
            <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-500">
              Jelajahi katalog repositori atau gunakan AI Semantic Search untuk menyimpan skripsi
              yang relevan dengan topik penelitian Anda.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
            <Link
              to="/repository"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700"
            >
              <BookOpen size={15} />
              <span>Jelajahi Katalog</span>
            </Link>
            <Link
              to="/search"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950"
            >
              <Sparkles size={15} />
              <span>AI Semantic Search</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {savedList.map((skripsi) => (
            <SkripsiCard
              key={skripsi.id}
              skripsi={skripsi}
              isSaved={true}
              onToggleSave={handleUnsave}
              savingId={removingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
