import { useCallback, useEffect, useState } from 'react';
import { mahasiswaApi } from '../../api/mahasiswa.api';
import { PdfPreviewModal } from '../../components/skripsi/PdfPreviewModal';
import {
  StatusBadge,
  formatFileSize,
  splitKeywords,
} from '../../components/skripsi/StatusBadge';
import { Dialog } from '../../components/ui/Dialog';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileArchive,
  FileText,
  Pencil,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { Link } from '../../lib/router';
import type { Skripsi, SkripsiFile } from '../../types/api.types';

export function MySkripsiPage() {
  const [items, setItems] = useState<Skripsi[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Skripsi | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [previewFile, setPreviewFile] = useState<{
    file: SkripsiFile;
    judul: string;
  } | null>(null);

  const fetchMySkripsi = useCallback(async () => {
    setLoading(true);
    try {
      const data = await mahasiswaApi.getMySkripsiList();
      setItems(data);
    } catch (err) {
      toast.error('Gagal memuat daftar skripsi Anda', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMySkripsi();
  }, [fetchMySkripsi]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await mahasiswaApi.deleteMySkripsi(deleteTarget.id);
      toast.success(res.message || 'Skripsi berhasil dihapus');
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error('Gagal menghapus skripsi', extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <FileText size={15} className="text-amber-600" />
            <span>Manajemen Karya Ilmiah Mahasiswa</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Skripsi Saya
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Unggah naskah skripsi PDF dan kode sumber (source code), serta pantau status verifikasi
            Kepala Perpustakaan.
          </p>
        </div>

        <Link
          to="/my-skripsi/create"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors shrink-0"
        >
          <Plus size={17} />
          <span>Unggah Skripsi Baru</span>
        </Link>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4 animate-pulse"
            >
              <div className="h-6 w-36 rounded bg-slate-200" />
              <div className="h-6 w-3/4 rounded bg-slate-200" />
              <div className="h-16 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-amber-800 border border-amber-200">
            <FileText size={28} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Belum Ada Skripsi Diunggah</h3>
            <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-500">
              Anda belum mengunggah dokumen skripsi. Klik tombol di bawah untuk mengunggah file PDF
              skripsi beserta arsip source code Anda.
            </p>
          </div>
          <Link
            to="/my-skripsi/create"
            className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xs transition-colors"
          >
            <Plus size={16} />
            <span>Unggah Skripsi Pertama Anda</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((skripsi) => {
            const keywords = splitKeywords(skripsi.kata_kunci);
            const pdfFile = skripsi.files?.find((f) => f.jenis === 'skripsi');
            const sourceFile = skripsi.files?.find((f) => f.jenis === 'source_code');

            return (
              <div
                key={skripsi.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-2xs hover:border-amber-300 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={skripsi.status} />
                    {skripsi.kategori?.nama && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200/80 px-2.5 py-1 text-xs font-bold text-amber-900">
                        <Tag size={12} className="text-amber-600 shrink-0" />
                        <span>{skripsi.kategori.nama}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-mono font-semibold text-slate-700">
                      <Calendar size={12} />
                      {skripsi.tahun}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                    <Link
                      to={`/my-skripsi/${skripsi.id}/edit`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-yellow-400/20 hover:bg-yellow-400/40 px-3 py-2 sm:py-1.5 text-xs font-bold text-slate-900 transition-colors"
                    >
                      <Pencil size={14} />
                      <span>Edit Berkas</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(skripsi)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 px-3 py-2 sm:py-1.5 text-xs font-semibold text-rose-700 transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="text-base sm:text-xl font-extrabold text-slate-900 leading-snug break-words">
                    <Link
                      to={`/repository/${skripsi.id}`}
                      className="hover:text-amber-700 transition-colors"
                    >
                      {skripsi.judul}
                    </Link>
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {skripsi.abstrak}
                  </p>
                </div>

                {/* Catatan Verifikasi Kepala Perpustakaan */}
                {(skripsi.catatan || skripsi.status === 'ditolak') && (
                  <div
                    className={`rounded-xl border p-3.5 sm:p-4 ${
                      skripsi.status === 'ditolak'
                        ? 'bg-rose-50/90 border-rose-200 text-rose-900'
                        : skripsi.status === 'disetujui'
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50/80 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {skripsi.status === 'ditolak' ? (
                          <AlertCircle size={17} className="text-rose-600 shrink-0 mt-0.5" />
                        ) : skripsi.status === 'disetujui' ? (
                          <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Clock size={17} className="text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                            <ShieldCheck size={13} className="shrink-0" />
                            <span>
                              {skripsi.status === 'ditolak'
                                ? 'Catatan Penolakan / Revisi Kepala Perpustakaan'
                                : skripsi.status === 'disetujui'
                                  ? 'Catatan Persetujuan Kepala Perpustakaan'
                                  : 'Catatan Verifikasi Kepala Perpustakaan'}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line break-words">
                            {skripsi.catatan ||
                              'Pengajuan skripsi ditolak. Silakan periksa kembali kelengkapan berkas PDF dan perbarui pengajuan Anda.'}
                          </p>
                        </div>
                      </div>

                      {skripsi.status === 'ditolak' && (
                        <Link
                          to={`/my-skripsi/${skripsi.id}/edit`}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-2 sm:py-1.5 text-xs font-bold text-white shadow-2xs transition-colors shrink-0"
                        >
                          <Pencil size={13} />
                          <span>Perbaiki & Unggah Ulang</span>
                        </Link>
                      )}
                    </div>
                  </div>
                )}

                {keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {keywords.map((kw, idx) => (
                      <span
                        key={`${kw}-${idx}`}
                        className="rounded-md bg-slate-50 border border-slate-200 px-2.5 py-0.5 text-[11px] sm:text-xs text-slate-600"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}

                {/* Attached Files Summary */}
                <div className="pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    {pdfFile ? (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewFile({ file: pdfFile, judul: skripsi.judul })
                        }
                        className="max-w-full inline-flex items-center gap-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-950 transition-colors"
                      >
                        <FileText size={14} className="text-amber-700 shrink-0" />
                        <span className="truncate max-w-[160px] sm:max-w-52">{pdfFile.nama_file}</span>
                        <span className="font-mono text-[11px] text-amber-700 shrink-0">
                          ({formatFileSize(pdfFile.ukuran)})
                        </span>
                        <Eye size={13} className="shrink-0" />
                      </button>
                    ) : (
                      <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                        Belum ada file PDF
                      </span>
                    )}

                    {sourceFile && (
                      <span className="max-w-full inline-flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        <FileArchive size={14} className="text-amber-700 shrink-0" />
                        <span className="truncate max-w-[160px] sm:max-w-52">{sourceFile.nama_file}</span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          ({formatFileSize(sourceFile.ukuran)})
                        </span>
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-slate-400">
                    Diunggah:{' '}
                    {skripsi.di_upload
                      ? new Date(skripsi.di_upload).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '-'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Dokumen Skripsi"
        description="Tindakan ini akan menghapus data skripsi beserta berkas lampirannya secara permanen."
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-900">
            Apakah Anda yakin ingin menghapus skripsi berjudul:
            <p className="mt-1 font-bold">"{deleteTarget?.judul}"</p>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white"
            >
              {deleting ? 'Menghapus...' : 'Ya, Hapus Skripsi'}
            </button>
          </div>
        </div>
      </Dialog>

      <PdfPreviewModal
        file={previewFile?.file || null}
        judulSkripsi={previewFile?.judul}
        onClose={() => setPreviewFile(null)}
      />
    </div>
  );
}
