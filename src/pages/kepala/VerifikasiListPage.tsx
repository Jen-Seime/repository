import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { repositoryApi } from '../../api/repository.api';
import { SkripsiFilterBar } from '../../components/skripsi/SkripsiFilterBar';
import { StatusBadge, formatFileSize } from '../../components/skripsi/StatusBadge';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileArchive,
  FileText,
  GraduationCap,
  ShieldCheck,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { Link } from '../../lib/router';
import type {
  Kategori,
  PaginationMeta,
  ProgramStudi,
  Skripsi,
} from '../../types/api.types';

export function VerifikasiListPage() {
  const [items, setItems] = useState<Skripsi[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [prodiList, setProdiList] = useState<ProgramStudi[]>([]);

  const [q, setQ] = useState('');
  const [kategoriId, setKategoriId] = useState('');
  const [programStudiId, setProgramStudiId] = useState('');
  const [tahun, setTahun] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    repositoryApi.getKategori().then(setKategoriList).catch(() => {});
    repositoryApi.getProgramStudi().then(setProdiList).catch(() => {});
  }, []);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getVerifikasiList({
        q: q.trim() || undefined,
        kategori_id: kategoriId || undefined,
        program_studi_id: programStudiId || undefined,
        tahun: tahun || undefined,
        page,
        per_page: 10,
      });
      setItems(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      toast.error('Gagal memuat antrean verifikasi', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, kategoriId, programStudiId, tahun, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPending();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchPending]);

  const handleResetFilters = () => {
    setQ('');
    setKategoriId('');
    setProgramStudiId('');
    setTahun('');
    setPage(1);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <ShieldCheck size={15} className="text-amber-600" />
            <span>Verifikasi & Validasi Kepala Perpustakaan</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Antrean Verifikasi Skripsi
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Tinjau kelengkapan berkas skripsi berstatus{' '}
            <span className="font-semibold text-amber-800">Menunggu</span>. Persetujuan akan
            otomatis memicu pembuatan Vector Embedding AI.
          </p>
        </div>

        <div className="inline-flex items-center justify-center sm:justify-start gap-2 rounded-2xl bg-yellow-400/25 border border-amber-300 px-4 py-2.5 text-xs font-extrabold text-slate-900 shrink-0">
          <Clock size={16} className="text-amber-700 shrink-0" />
          <span>{meta?.total ?? items.length} Skripsi Menunggu Review</span>
        </div>
      </div>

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
        searchPlaceholder="Cari judul skripsi, nama mahasiswa, atau NIM..."
      />

      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={24} />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Antrean Verifikasi Kosong
          </h3>
          <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-500">
            Seluruh pengajuan skripsi yang sesuai filter telah selesai diverifikasi.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="md:hidden space-y-3">
            {items.map((skripsi) => {
              const pdfFile = skripsi.files?.find((f) => f.jenis === 'skripsi');
              const sourceFile = skripsi.files?.find((f) => f.jenis === 'source_code');

              return (
                <div
                  key={skripsi.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-400/25 text-amber-800 border border-amber-300/60">
                        <GraduationCap size={17} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {skripsi.mahasiswa?.nama || 'Mahasiswa'}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          NIM: {skripsi.mahasiswa?.nim || '-'}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={skripsi.status} />
                  </div>

                  <div>
                    <Link
                      to={`/verifikasi/${skripsi.id}`}
                      className="text-sm font-extrabold text-slate-900 hover:text-amber-700 leading-snug line-clamp-2 break-words"
                    >
                      {skripsi.judul}
                    </Link>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      {skripsi.kategori?.nama && (
                        <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 font-bold text-amber-900">
                          {skripsi.kategori.nama}
                        </span>
                      )}
                      {skripsi.program_studi?.nama && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                          {skripsi.program_studi.nama} ({skripsi.program_studi.kode})
                        </span>
                      )}
                      <span className="font-mono text-slate-500">• {skripsi.tahun}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    {pdfFile ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px]">
                        <FileText size={12} className="text-amber-600 shrink-0" />
                        <span className="truncate max-w-[150px]">{pdfFile.nama_file}</span>
                        <span className="font-mono text-slate-400">
                          ({formatFileSize(pdfFile.ukuran)})
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs text-rose-600 font-semibold">Tanpa PDF</span>
                    )}
                    {sourceFile && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px]">
                        <FileArchive size={12} className="text-amber-700 shrink-0" />
                        <span className="truncate max-w-[140px]">{sourceFile.nama_file}</span>
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/verifikasi/${skripsi.id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-3.5 py-2.5 text-xs font-extrabold text-slate-950 shadow-2xs transition-colors"
                  >
                    <span>Review & Verifikasi</span>
                    <ChevronRight size={14} />
                  </Link>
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
                    <th className="px-5 py-3.5">Mahasiswa & Prodi</th>
                    <th className="px-5 py-3.5">Judul & Kategori Skripsi</th>
                    <th className="px-5 py-3.5">Lampiran Berkas</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((skripsi) => {
                    const pdfFile = skripsi.files?.find((f) => f.jenis === 'skripsi');
                    const sourceFile = skripsi.files?.find((f) => f.jenis === 'source_code');

                    return (
                      <tr key={skripsi.id} className="hover:bg-amber-50/30 transition-colors">
                        <td className="px-5 py-4 align-top">
                          <div className="flex items-start gap-2.5">
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-400/25 text-amber-800 border border-amber-300/60">
                              <GraduationCap size={16} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">
                                {skripsi.mahasiswa?.nama || 'Mahasiswa'}
                              </p>
                              <p className="font-mono text-xs text-slate-500">
                                {skripsi.mahasiswa?.nim || '-'}
                              </p>
                              {skripsi.program_studi?.nama && (
                                <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                  {skripsi.program_studi.nama} ({skripsi.program_studi.kode})
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top max-w-md">
                          <Link
                            to={`/verifikasi/${skripsi.id}`}
                            className="font-bold text-slate-900 hover:text-amber-700 line-clamp-2 leading-snug"
                          >
                            {skripsi.judul}
                          </Link>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            {skripsi.kategori?.nama && (
                              <span className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 font-bold text-amber-900">
                                {skripsi.kategori.nama}
                              </span>
                            )}
                            <span className="font-mono">Tahun {skripsi.tahun}</span>
                          </div>
                          {skripsi.catatan && (
                            <p className="mt-2 rounded-lg bg-amber-50/80 border border-amber-200/80 px-2.5 py-1.5 text-xs text-amber-900 line-clamp-2">
                              <span className="font-semibold">Catatan: </span>
                              {skripsi.catatan}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 align-top">
                          <div className="flex flex-col gap-1.5">
                            {pdfFile ? (
                              <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                                <FileText size={13} className="text-amber-600 shrink-0" />
                                <span className="truncate max-w-36">{pdfFile.nama_file}</span>
                                <span className="font-mono text-[11px] text-slate-400">
                                  ({formatFileSize(pdfFile.ukuran)})
                                </span>
                              </span>
                            ) : (
                              <span className="text-xs text-rose-600">Tanpa PDF</span>
                            )}
                            {sourceFile && (
                              <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                                <FileArchive size={13} className="text-amber-700 shrink-0" />
                                <span className="truncate max-w-36">{sourceFile.nama_file}</span>
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <StatusBadge status={skripsi.status} />
                        </td>

                        <td className="px-5 py-4 align-top text-right">
                          <Link
                            to={`/verifikasi/${skripsi.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-2xs transition-colors"
                          >
                            <span>Review & Verifikasi</span>
                            <ChevronRight size={14} />
                          </Link>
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
