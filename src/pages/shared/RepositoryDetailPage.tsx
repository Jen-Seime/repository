import { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { mahasiswaApi } from '../../api/mahasiswa.api';
import { repositoryApi } from '../../api/repository.api';
import { PdfPreviewModal, getFileUrl } from '../../components/skripsi/PdfPreviewModal';
import {
  SimilarityBadge,
  StatusBadge,
  formatFileSize,
  splitKeywords,
} from '../../components/skripsi/StatusBadge';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  Cpu,
  Download,
  Eye,
  FileArchive,
  FileText,
  GraduationCap,
  ShieldCheck,
  Tag,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useParams } from '../../lib/router';
import type { Skripsi, SkripsiFile } from '../../types/api.types';

export function RepositoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { role } = useAuth();
  const navigate = useNavigate();

  const [skripsi, setSkripsi] = useState<Skripsi | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [regeneratingEmbedding, setRegeneratingEmbedding] = useState(false);
  const [previewFile, setPreviewFile] = useState<SkripsiFile | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    repositoryApi
      .getRepositoryDetail(id)
      .catch(async (primaryErr) => {
        if (role === 'mahasiswa') {
          return mahasiswaApi.getMySkripsiDetail(id);
        }
        throw primaryErr;
      })
      .then((data) => {
        setSkripsi(data);
      })
      .catch((err) => {
        toast.error('Gagal memuat detail skripsi', extractErrorMessage(err));
      })
      .finally(() => setLoading(false));

    if (role === 'mahasiswa') {
      repositoryApi
        .getSavedSkripsi()
        .then((items) => {
          const found = items.some(
            (item) => Number(item.skripsi?.id ?? item.skripsi_id ?? item.id) === Number(id)
          );
          setIsSaved(found);
        })
        .catch(() => {});
    }
  }, [id, role]);

  const handleToggleBookmark = async () => {
    if (!skripsi || role !== 'mahasiswa') return;
    setSavingBookmark(true);
    try {
      if (isSaved) {
        await repositoryApi.unsaveSkripsi(skripsi.id);
        setIsSaved(false);
        toast.info('Dihapus dari Simpanan', 'Skripsi dihapus dari daftar bookmark Anda.');
      } else {
        await repositoryApi.saveSkripsi(skripsi.id);
        setIsSaved(true);
        toast.success('Skripsi Disimpan', 'Skripsi ditambahkan ke daftar simpanan Anda.');
      }
    } catch (err) {
      toast.error('Gagal memperbarui simpanan', extractErrorMessage(err));
    } finally {
      setSavingBookmark(false);
    }
  };

  const handleRegenerateEmbedding = async () => {
    if (!skripsi) return;
    setRegeneratingEmbedding(true);
    try {
      const res = await adminApi.regenerateEmbedding(skripsi.id);
      toast.success(
        res.message || 'Embedding berhasil dibuat',
        'Vektor semantik skripsi telah diperbarui di database.'
      );
    } catch (err) {
      toast.error('Gagal membuat ulang embedding', extractErrorMessage(err));
    } finally {
      setRegeneratingEmbedding(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 space-y-5 animate-pulse">
        <div className="h-6 w-36 rounded bg-slate-200" />
        <div className="h-9 w-4/5 rounded bg-slate-200" />
        <div className="h-5 w-1/2 rounded bg-slate-100" />
        <div className="h-44 w-full rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (!skripsi) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-4">
        <p className="text-base font-bold text-slate-800">Dokumen Skripsi Tidak Ditemukan</p>
        <button
          type="button"
          onClick={() => navigate('/repository')}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft size={15} />
          Kembali ke Katalog Repository
        </button>
      </div>
    );
  }

  const keywords = splitKeywords(skripsi.kata_kunci);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200 transition-colors"
        >
          <ArrowLeft size={15} />
          <span>Kembali</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {role === 'mahasiswa' && (
            <button
              type="button"
              disabled={savingBookmark}
              onClick={handleToggleBookmark}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 sm:px-4 py-2 text-xs font-extrabold transition-colors ${
                isSaved
                  ? 'bg-yellow-400 border-amber-400 text-slate-950 hover:bg-amber-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-200'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck size={15} />
                  <span>Tersimpan</span>
                </>
              ) : (
                <>
                  <Bookmark size={15} />
                  <span>Simpan Skripsi</span>
                </>
              )}
            </button>
          )}

          {(role === 'kepala_perpustakaan' || role === 'super_admin') &&
            skripsi.status === 'disetujui' && (
              <button
                type="button"
                disabled={regeneratingEmbedding}
                onClick={handleRegenerateEmbedding}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-yellow-400/90 hover:bg-yellow-400 px-3.5 sm:px-4 py-2 text-xs font-extrabold text-slate-950 transition-colors"
              >
                <Cpu size={15} />
                <span>
                  {regeneratingEmbedding
                    ? 'Membuat Vector...'
                    : 'Generate Ulang AI Embedding'}
                </span>
              </button>
            )}
        </div>
      </div>

      {/* Main Academic Document Card */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
        {/* Header Banner */}
        <div className="border-b border-amber-200/70 bg-gradient-to-r from-yellow-50/90 via-amber-50/40 to-white p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3.5 sm:mb-4">
            <StatusBadge status={skripsi.status} />
            <SimilarityBadge similarity={skripsi.similarity} />
            {skripsi.kategori?.nama && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100/80 px-2.5 sm:px-3 py-1 text-xs font-bold text-amber-950 border border-amber-300/70">
                <Tag size={13} className="text-amber-700 shrink-0" />
                <span>{skripsi.kategori.nama}</span>
              </span>
            )}
            {skripsi.program_studi?.nama && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 border border-slate-200 px-2.5 sm:px-3 py-1 text-xs font-medium text-slate-700">
                <Building2 size={13} className="text-slate-500 shrink-0" />
                <span>{skripsi.program_studi.nama}</span>
                {skripsi.program_studi.kode && (
                  <span className="font-mono text-xs text-slate-500">
                    ({skripsi.program_studi.kode})
                  </span>
                )}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 border border-slate-200 px-2.5 sm:px-3 py-1 text-xs font-mono font-semibold text-slate-700">
              <Calendar size={13} className="text-slate-500 shrink-0" />
              Tahun {skripsi.tahun}
            </span>
          </div>

          <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 leading-snug break-words">
            {skripsi.judul}
          </h1>

          {/* Author Metadata */}
          <div className="mt-4 sm:mt-5 pt-4 sm:pt-5 border-t border-amber-200/60 grid grid-cols-1 sm:flex sm:flex-wrap items-start sm:items-center gap-3.5 sm:gap-6 text-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400 border border-amber-400 text-slate-950 shadow-2xs">
                <GraduationCap size={20} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Penulis Skripsi</p>
                <p className="font-bold text-slate-900">
                  {skripsi.mahasiswa?.nama || 'Mahasiswa'}
                </p>
              </div>
            </div>

            {skripsi.mahasiswa?.nim && (
              <div>
                <p className="text-xs font-medium text-slate-500">Nomor Induk Mahasiswa (NIM)</p>
                <p className="font-mono text-sm font-semibold text-slate-800">
                  {skripsi.mahasiswa.nim}
                </p>
              </div>
            )}

            {skripsi.di_upload && (
              <div>
                <p className="text-xs font-medium text-slate-500">Tanggal Unggah</p>
                <p className="text-sm font-medium text-slate-800">
                  {new Date(skripsi.di_upload).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8">
          {/* Catatan Verifikasi (jika ada) */}
          {skripsi.catatan && (
            <section className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4 sm:p-5 flex items-start gap-3">
              <ShieldCheck size={18} className="text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Catatan Verifikasi Perpustakaan
                </h2>
                <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed whitespace-pre-line break-words">
                  {skripsi.catatan}
                </p>
              </div>
            </section>
          )}

          {/* Abstrak Section */}
          <section className="space-y-2.5 sm:space-y-3">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500">
              Abstrak Penelitian
            </h2>
            <div className="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-4 sm:p-6">
              <p className="text-xs sm:text-base text-slate-700 leading-relaxed whitespace-pre-line break-words">
                {skripsi.abstrak}
              </p>
            </div>
          </section>

          {/* Kata Kunci Chips */}
          {keywords.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500">
                Kata Kunci (Keywords)
              </h2>
              <div className="flex flex-wrap gap-2">
                {keywords.map((kw, idx) => (
                  <span
                    key={`${kw}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200/80 px-3 py-1.5 text-xs font-bold text-amber-900"
                  >
                    <Tag size={12} className="text-amber-600 shrink-0" />
                    <span>{kw}</span>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Lampiran & Unduhan File */}
          <section className="space-y-3">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500">
              Berkas Lampiran & Unduhan ({skripsi.files?.length || 0} File)
            </h2>

            {!skripsi.files || skripsi.files.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                Belum ada lampiran berkas yang tersedia pada dokumen skripsi ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {skripsi.files.map((file) => {
                  const isPdf =
                    file.jenis === 'skripsi' || file.nama_file.toLowerCase().endsWith('.pdf');
                  const downloadUrl = getFileUrl(file.path);

                  return (
                    <div
                      key={file.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-amber-300 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            isPdf
                              ? 'bg-yellow-400/25 text-amber-800 border border-amber-300/60'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {isPdf ? <FileText size={22} /> : <FileArchive size={22} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs sm:text-sm font-bold text-slate-900">
                            {file.nama_file}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-500">
                            <span className="uppercase font-semibold text-slate-600">
                              {file.jenis === 'skripsi'
                                ? 'Dokumen Skripsi (PDF)'
                                : 'Source Code (ZIP/RAR)'}
                            </span>
                            <span>•</span>
                            <span className="font-mono">{formatFileSize(file.ukuran)}</span>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`grid ${isPdf ? 'grid-cols-2' : 'grid-cols-1'} sm:flex items-center gap-2 shrink-0 w-full sm:w-auto`}
                      >
                        {isPdf && (
                          <button
                            type="button"
                            onClick={() => setPreviewFile(file)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors"
                          >
                            <Eye size={14} />
                            <span>Pratinjau</span>
                          </button>
                        )}
                        <a
                          href={downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={file.nama_file}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 transition-colors"
                        >
                          <Download size={14} />
                          <span>Unduh</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      <PdfPreviewModal
        file={previewFile}
        judulSkripsi={skripsi.judul}
        onClose={() => setPreviewFile(null)}
      />
    </div>
  );
}
