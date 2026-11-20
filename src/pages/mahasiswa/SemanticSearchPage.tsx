import React, { useCallback, useEffect, useState } from 'react';
import { repositoryApi } from '../../api/repository.api';
import { SkripsiCard } from '../../components/skripsi/SkripsiCard';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  History,
  Search,
  Sparkles,
  Trash2,
  X,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import type {
  PaginationMeta,
  SearchHistoryItem,
  SemanticSearchResponse,
  Skripsi,
} from '../../types/api.types';

const EXAMPLE_PROMPTS = [
  'sistem temu kembali informasi menggunakan vector embedding dan nlp',
  'deteksi dini anomali trafik jaringan dengan deep learning bi-lstm',
  'prediksi ketepatan waktu kelulusan mahasiswa menggunakan xgboost dan shap',
  'arsitektur microservices berbasis event-driven apache kafka',
];

const SESSION_CACHE_KEY = 'semantic_search_state_v1';

interface CachedSemanticState {
  token: string | null;
  query: string;
  activeQuery: string | null;
  results: Skripsi[];
  meta: PaginationMeta | null;
  page: number;
  emptyMessage: string | null;
  history: SearchHistoryItem[] | null;
}

let memoryCache: CachedSemanticState | null = null;
const responsePageCache = new Map<string, SemanticSearchResponse>();

function getInitialCachedState(): CachedSemanticState {
  const currentToken = localStorage.getItem('auth_token');

  if (memoryCache && memoryCache.token === currentToken) {
    return memoryCache;
  }

  try {
    const raw = sessionStorage.getItem(SESSION_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CachedSemanticState;
      if (parsed && parsed.token === currentToken) {
        memoryCache = parsed;
        return parsed;
      }
    }
  } catch {
    // ignore storage parse error
  }

  return {
    token: currentToken,
    query: '',
    activeQuery: null,
    results: [],
    meta: null,
    page: 1,
    emptyMessage: null,
    history: null,
  };
}

function saveCachedState(next: CachedSemanticState) {
  memoryCache = next;
  try {
    sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota / storage error
  }
}

export function SemanticSearchPage() {
  const initial = getInitialCachedState();

  const [meta, setMeta] = useState<PaginationMeta | null>(initial.meta);
  const [page, setPage] = useState<number>(initial.page);

  const [query, setQuery] = useState<string>(initial.query);
  const [activeQuery, setActiveQuery] = useState<string | null>(initial.activeQuery);
  const [results, setResults] = useState<Skripsi[]>(initial.results);
  const [emptyMessage, setEmptyMessage] = useState<string | null>(initial.emptyMessage);
  const [searching, setSearching] = useState(false);

  const [history, setHistory] = useState<SearchHistoryItem[]>(initial.history ?? []);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(initial.history === null);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [savingId, setSavingId] = useState<number | null>(null);

  // Sync state changes to memory + sessionStorage so navigating to detail & back preserves everything
  useEffect(() => {
    saveCachedState({
      token: localStorage.getItem('auth_token'),
      query,
      activeQuery,
      results,
      meta,
      page,
      emptyMessage,
      history,
    });
  }, [query, activeQuery, results, meta, page, emptyMessage, history]);

  const fetchHistory = useCallback(async (showSkeleton = false) => {
    if (showSkeleton) {
      setLoadingHistory(true);
    }
    try {
      const items = await repositoryApi.getSearchHistory();
      setHistory(items);
    } catch {
      // ignore initial history load error
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (initial.history === null) {
      fetchHistory(true);
    }
    repositoryApi
      .getSavedSkripsi()
      .then((items) => {
        const ids = items.map((item) => item.skripsi?.id ?? item.skripsi_id ?? item.id);
        setSavedIds(ids);
      })
      .catch(() => {});
  }, [fetchHistory, initial.history]);

  const executeSemanticSearch = async (
    targetQuery: string,
    targetPage: number = 1,
    useCacheIfAvailable: boolean = false
  ) => {
    const trimmed = targetQuery.trim();
    if (trimmed.length < 3) {
      toast.error(
        'Kata kunci terlalu pendek',
        'Masukkan minimal 3 karakter untuk pencarian AI Semantic Search.'
      );
      return;
    }

    const currentToken = localStorage.getItem('auth_token') || '';
    const cacheKey = `${currentToken}::${trimmed.toLowerCase()}::${targetPage}`;

    setQuery(trimmed);
    setActiveQuery(trimmed);
    setPage(targetPage);
    setEmptyMessage(null);

    if (useCacheIfAvailable && responsePageCache.has(cacheKey)) {
      const cachedRes = responsePageCache.get(cacheKey)!;
      setResults(cachedRes.data || []);
      setMeta(cachedRes.meta || null);
      if ((!cachedRes.data || cachedRes.data.length === 0) && cachedRes.message) {
        setEmptyMessage(cachedRes.message);
      }
      return;
    }

    setSearching(true);

    try {
      const res = await repositoryApi.semanticSearch(trimmed, targetPage);
      responsePageCache.set(cacheKey, res);
      setResults(res.data || []);
      setMeta(res.meta || null);

      if ((!res.data || res.data.length === 0) && res.message) {
        setEmptyMessage(res.message);
      }
      // Refresh search history after a new search on page 1 completes
      if (targetPage === 1) {
        fetchHistory(false);
      }
    } catch (err) {
      toast.error('Pencarian Semantik Gagal', extractErrorMessage(err));
    } finally {
      setSearching(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (!activeQuery || searching) return;
    const clampedPage = meta
      ? Math.min(meta.last_page, Math.max(1, newPage))
      : Math.max(1, newPage);
    if (clampedPage === (meta?.current_page ?? page)) return;
    executeSemanticSearch(activeQuery, clampedPage, true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSemanticSearch(query, 1, false);
  };

  const handleDeleteHistoryItem = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await repositoryApi.deleteSearchHistory(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      toast.info('Riwayat dihapus', 'Item riwayat pencarian telah dihapus.');
    } catch (err) {
      toast.error('Gagal menghapus riwayat', extractErrorMessage(err));
    }
  };

  const handleClearAllHistory = async () => {
    try {
      await repositoryApi.clearAllSearchHistory();
      setHistory([]);
      toast.success('Semua riwayat dihapus', 'Daftar riwayat pencarian Anda telah dikosongkan.');
    } catch (err) {
      toast.error('Gagal menghapus semua riwayat', extractErrorMessage(err));
    }
  };

  const handleToggleSave = async (skripsi: Skripsi) => {
    setSavingId(skripsi.id);
    const alreadySaved = savedIds.includes(skripsi.id);

    try {
      if (alreadySaved) {
        await repositoryApi.unsaveSkripsi(skripsi.id);
        setSavedIds((prev) => prev.filter((id) => id !== skripsi.id));
        toast.info('Dihapus dari Simpanan', 'Skripsi dihapus dari daftar simpanan.');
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

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* AI Semantic Hero Search Box — Tema Kuning Kampus Cokro (UNCP) */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-yellow-400 via-amber-400 to-yellow-500 text-slate-950 border border-amber-300/90 p-4 sm:p-8 lg:p-10 shadow-md">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 2px 2px, rgba(15,23,42,0.35) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-3.5 sm:space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/90 px-3.5 py-1 text-[11px] sm:text-xs font-bold text-yellow-300 shadow-2xs">
            <Sparkles size={13} />
            <span>AI Vector Embedding & Cosine Similarity Search</span>
          </div>

          <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Pencarian Semantik Skripsi Cerdas UNCP
          </h1>

          <p className="text-xs sm:text-base text-slate-900/90 font-medium leading-relaxed">
            Jelaskan topik penelitian, metodologi, algoritma, atau permasalahan yang ingin Anda cari
            menggunakan bahasa alami. AI akan mencocokkan makna vektor terlepas dari perbedaan
            istilah kata kunci.
          </p>

          <form onSubmit={handleSubmit} className="pt-1 sm:pt-2">
            <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl bg-white p-2 shadow-xl border border-amber-300">
              <div className="flex-1 flex items-center pl-2.5 sm:pl-3 min-w-0">
                <Cpu size={19} className="text-amber-600 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari topik, metode, atau permasalahan skripsi (min. 3 karakter)..."
                  className="w-full min-w-0 bg-transparent px-2.5 sm:px-3 py-2 sm:py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="p-1.5 text-slate-400 hover:text-slate-600 shrink-0"
                    aria-label="Bersihkan input pencarian"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={searching || query.trim().length < 3}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 hover:bg-slate-900 disabled:opacity-50 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-extrabold text-yellow-300 shadow-sm transition-colors cursor-pointer shrink-0"
              >
                <Search size={16} />
                <span>{searching ? 'Menganalisis Vektor...' : 'Cari Semantik'}</span>
              </button>
            </div>
          </form>

          {/* Quick Prompt Suggestions */}
          <div className="pt-1.5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-1.5 sm:gap-2">
            <span className="text-xs font-extrabold text-slate-900">Contoh kueri alami:</span>
            {EXAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => executeSemanticSearch(sample, 1, true)}
                className="rounded-xl sm:rounded-full bg-white/80 hover:bg-white border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-slate-900 transition-colors text-left leading-snug shadow-2xs"
              >
                "{sample}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Panel Riwayat Pencarian (GET / DELETE /api/search-history) */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
            <History size={16} className="text-amber-600 shrink-0" />
            <span>Riwayat Pencarian Semantik Anda</span>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-mono font-bold text-amber-900">
              {history.length}
            </span>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClearAllHistory}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <Trash2 size={13} />
              <span>Hapus Semua</span>
            </button>
          )}
        </div>

        {loadingHistory ? (
          <div className="flex flex-wrap gap-2 animate-pulse">
            <div className="h-8 w-40 sm:w-48 rounded-full bg-slate-100" />
            <div className="h-8 w-44 sm:w-56 rounded-full bg-slate-100" />
          </div>
        ) : history.length === 0 ? (
          <p className="text-xs text-slate-500">
            Belum ada riwayat pencarian tersimpan. Kueri yang Anda cari akan otomatis tercatat di
            sini untuk akses cepat.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() => executeSemanticSearch(item.query, 1, true)}
                className="group max-w-full inline-flex items-center gap-2 rounded-full bg-slate-50 hover:bg-yellow-50 border border-slate-200 hover:border-amber-300 pl-3 pr-2 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 cursor-pointer transition-all"
              >
                <span className="truncate">{item.query}</span>
                <button
                  type="button"
                  onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                  className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600 transition-colors"
                  title="Hapus riwayat ini"
                  aria-label={`Hapus riwayat ${item.query}`}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hasil Pencarian Semantik */}
      {searching ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-800">
            <Sparkles size={16} className="animate-spin text-amber-600 shrink-0" />
            <span>Menghitung kemiripan vektor embedding terhadap kueri "{activeQuery}"...</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4 animate-pulse"
              >
                <div className="h-6 w-36 rounded bg-amber-100" />
                <div className="h-6 w-full rounded bg-slate-200" />
                <div className="h-16 w-full rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      ) : activeQuery ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Hasil Pencarian Semantik ({meta?.total ?? results.length} Dokumen)
              </h2>
              <p className="text-xs text-slate-500">
                Diurutkan berdasarkan skor kemiripan vektor tertinggi untuk kueri:{' '}
                <strong className="text-amber-800">"{activeQuery}"</strong>
              </p>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-amber-800">
                <Sparkles size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {emptyMessage || 'Tidak ditemukan skripsi yang relevan dengan pencarian Anda.'}
              </h3>
              <p className="mx-auto max-w-md text-xs text-slate-500">
                Coba gunakan deskripsi topik atau kata kunci domain keilmuan yang lebih umum.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {results.map((skripsi) => (
                <SkripsiCard
                  key={skripsi.id}
                  skripsi={skripsi}
                  isSaved={savedIds.includes(skripsi.id)}
                  onToggleSave={handleToggleSave}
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
                  disabled={searching || meta.current_page <= 1}
                  onClick={() => handlePageChange(meta.current_page - 1)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200 disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  disabled={searching || meta.current_page >= meta.last_page}
                  onClick={() => handlePageChange(meta.current_page + 1)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200 disabled:opacity-40"
                >
                  <span>Berikutnya</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
