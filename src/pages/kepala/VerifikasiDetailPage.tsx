import { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { PdfPreviewModal, getFileUrl } from '../../components/skripsi/PdfPreviewModal';
import {
  StatusBadge,
  formatFileSize,
  splitKeywords,
} from '../../components/skripsi/StatusBadge';
import { Dialog } from '../../components/ui/Dialog';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  FileArchive,
  FileText,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Tag,
  XCircle,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { useNavigate, useParams } from '../../lib/router';
import type { Skripsi, SkripsiFile } from '../../types/api.types';

export function VerifikasiDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [skripsi, setSkripsi] = useState<Skripsi | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewFile, setPreviewFile] = useState<SkripsiFile | null>(null);

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [catatan, setCatatan] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    adminApi
      .getVerifikasiDetail(id)
      .then(setSkripsi)
      .catch((err) => {
        toast.error('Gagal memuat detail verifikasi', extractErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skripsi) return;
    setSubmittingAction(true);
    try {
      const res = await adminApi.approveSkripsi(skripsi.id, catatan);
      toast.success(
        res.message || 'Skripsi berhasil disetujui',
        'Vector Embedding AI telah dibuat secara otomatis untuk pencarian semantik.'
      );
      setApproveModalOpen(false);
      navigate('/verifikasi');
    } catch (err) {
      toast.error('Gagal menyetujui skripsi', extractErrorMessage(err));
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skripsi) return;
    if (!catatan.trim()) {
      toast.error('Catatan wajib diisi', 'Berikan alasan penolakan agar mahasiswa dapat merevisi.');
      return;
    }
    setSubmittingAction(true);
    try {
      const res = await adminApi.rejectSkripsi(skripsi.id, catatan);
      toast.info(res.message || 'Skripsi berhasil ditolak', 'Status skripsi diubah menjadi Ditolak.');
      setRejectModalOpen(false);
      navigate('/verifikasi');
    } catch (err) {
      toast.error('Gagal menolak skripsi', extractErrorMessage(err));
    } finally {
      setSubmittingAction(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 space-y-4 animate-pulse">
        <div className="h-6 w-36 rounded bg-slate-200" />
        <div className="h-8 w-4/5 rounded bg-slate-200" />
        <div className="h-40 w-full rounded bg-slate-100" />
      </div>
    );
  }

  if (!skripsi) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-4">
        <p className="text-base font-bold text-slate-900">Data Skripsi Tidak Ditemukan</p>
        <button
          type="button"
          onClick={() => navigate('/verifikasi')}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft size={15} />
          Kembali ke Antrean Verifikasi
        </button>
      </div>
    );
  }

  const keywords = splitKeywords(skripsi.kata_kunci);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs">
        <button
          type="button"
          onClick={() => navigate('/verifikasi')}
          className="inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200"
        >
          <ArrowLeft size={15} />
          <span>Kembali ke Antrean</span>
        </button>

        <div className="grid grid-cols-1 sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setCatatan('');
              setRejectModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-4 py-2.5 text-xs font-bold text-rose-700 transition-colors cursor-pointer"
          >
            <XCircle size={16} />
            <span>Tolak Skripsi (Reject)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCatatan('Dokumen lengkap dan format sesuai pedoman perpustakaan.');
              setApproveModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer"
          >
            <CheckCircle2 size={16} />
            <span>Setujui Skripsi & Buat AI Embedding</span>
          </button>
        </div>
      </div>

      {/* Document Review Card */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
        <div className="border-b border-amber-200/70 bg-gradient-to-br from-yellow-50/90 via-amber-50/40 to-white p-4 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3.5 sm:mb-4">
            <StatusBadge status={skripsi.status} />
            {skripsi.kategori?.nama && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100/80 px-2.5 sm:px-3 py-1 text-xs font-bold text-amber-950 border border-amber-300/80">
                <Tag size={13} className="text-amber-700 shrink-0" />
                <span>{skripsi.kategori.nama}</span>
              </span>
            )}
            {skripsi.program_studi?.nama && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 sm:px-3 py-1 text-xs font-semibold text-slate-700 border border-slate-200">
                <Building2 size={13} className="text-amber-600 shrink-0" />
                <span>
                  {skripsi.program_studi.nama} ({skripsi.program_studi.kode})
                </span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 sm:px-3 py-1 text-xs font-mono font-bold text-slate-700 border border-slate-200">
              <Calendar size={13} className="text-amber-600 shrink-0" />
              <span>Tahun {skripsi.tahun}</span>
            </span>
          </div>

          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug break-words">
            {skripsi.judul}
          </h1>

          <div className="mt-4 pt-4 sm:mt-5 sm:pt-5 border-t border-amber-200/70 flex flex-wrap items-center gap-4 sm:gap-6 text-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400 text-slate-950 font-bold shadow-2xs">
                <GraduationCap size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Mahasiswa Pengunggah</p>
                <p className="font-bold text-slate-900">
                  {skripsi.mahasiswa?.nama || 'Mahasiswa'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500">NIM</p>
              <p className="font-mono font-semibold text-slate-900">
                {skripsi.mahasiswa?.nim || '-'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-8 space-y-6 sm:space-y-7">
          {/* Catatan Verifikasi Sebelumnya (jika ada) */}
          {skripsi.catatan && (
            <section className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 sm:p-5 flex items-start gap-3">
              <ShieldCheck size={18} className="text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <h2 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Catatan Verifikasi Terakhir
                </h2>
                <p className="text-xs sm:text-sm text-amber-900 leading-relaxed whitespace-pre-line break-words">
                  {skripsi.catatan}
                </p>
              </div>
            </section>
          )}

          {/* Berkas Lampiran */}
          <section className="space-y-3">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500">
              Pemeriksaan Berkas Lampiran ({skripsi.files?.length || 0} File)
            </h2>

            {!skripsi.files || skripsi.files.length === 0 ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                Peringatan: Mahasiswa belum melampirkan file PDF skripsi.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {skripsi.files.map((file) => {
                  const isPdf =
                    file.jenis === 'skripsi' || file.nama_file.toLowerCase().endsWith('.pdf');
                  return (
                    <div
                      key={file.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            isPdf
                              ? 'bg-yellow-400/25 text-amber-800 border border-amber-300'
                              : 'bg-slate-900 text-yellow-300'
                          }`}
                        >
                          {isPdf ? <FileText size={22} /> : <FileArchive size={22} />}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {file.nama_file}
                          </p>
                          <p className="text-xs font-mono text-slate-500">
                            {file.jenis.toUpperCase()} • {formatFileSize(file.ukuran)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
                        {isPdf && (
                          <button
                            type="button"
                            onClick={() => setPreviewFile(file)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 px-3 py-2 text-xs font-semibold text-slate-700"
                          >
                            <Eye size={14} />
                            <span>Pratinjau PDF</span>
                          </button>
                        )}
                        <a
                          href={getFileUrl(file.path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={file.nama_file}
                          className={`${
                            isPdf ? '' : 'col-span-2'
                          } inline-flex items-center justify-center gap-1.5 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950`}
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

          {/* Abstrak */}
          <section className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500">
              Teks Abstrak (Sumber Vector Embedding AI)
            </h2>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line break-words">
                {skripsi.abstrak}
              </p>
            </div>
          </section>

          {/* Kata Kunci */}
          <section className="space-y-2">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500">
              Kata Kunci
            </h2>
            <div className="flex flex-wrap gap-2">
              {keywords.map((kw, idx) => (
                <span
                  key={`${kw}-${idx}`}
                  className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-900"
                >
                  #{kw}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Modal Setujui Skripsi (Approve + Auto Generate AI Embedding) */}
      <Dialog
        open={approveModalOpen}
        onClose={() => !submittingAction && setApproveModalOpen(false)}
        title="Setujui Skripsi & Generate Vector Embedding AI"
        description="Skripsi yang disetujui akan dipublikasikan ke katalog repository dan diindeks oleh mesin AI Semantic Search."
      >
        <form onSubmit={handleApprove} className="space-y-4">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-3 text-xs text-amber-950">
            <Cpu size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Pembuatan Vector Embedding Otomatis</p>
              <p className="mt-0.5 leading-relaxed">
                Saat Anda menekan tombol Setujui, backend secara otomatis mengeksekusi{' '}
                <code className="font-mono">EmbeddingService</code> untuk mengubah judul, abstrak,
                dan kata kunci menjadi vektor semantik.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="approve-catatan"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Catatan Verifikasi (Opsional)
            </label>
            <textarea
              id="approve-catatan"
              rows={3}
              maxLength={1000}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Dokumen lengkap dan format sesuai pedoman perpustakaan."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={submittingAction}
              onClick={() => setApproveModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submittingAction}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-5 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
            >
              {submittingAction ? (
                <>
                  <Sparkles size={14} className="animate-spin" />
                  <span>Menyetujui & Membuat AI Embedding...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} />
                  <span>Konfirmasi Setujui Skripsi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Modal Tolak Skripsi (Reject) */}
      <Dialog
        open={rejectModalOpen}
        onClose={() => !submittingAction && setRejectModalOpen(false)}
        title="Tolak Pengajuan Skripsi (Reject)"
        description="Berikan catatan perbaikan yang jelas agar mahasiswa dapat memperbarui unggahan berkasnya."
      >
        <form onSubmit={handleReject} className="space-y-4">
          <div>
            <label
              htmlFor="reject-catatan"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Catatan Alasan Penolakan <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="reject-catatan"
              required
              rows={4}
              maxLength={1000}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: File PDF belum menyertakan lembar pengesahan bertanda tangan basah / stempel."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm text-slate-900 focus:border-rose-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={submittingAction}
              onClick={() => setRejectModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submittingAction}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 px-5 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
            >
              <XCircle size={14} />
              <span>{submittingAction ? 'Memproses Penolakan...' : 'Konfirmasi Tolak Skripsi'}</span>
            </button>
          </div>
        </form>
      </Dialog>

      <PdfPreviewModal
        file={previewFile}
        judulSkripsi={skripsi.judul}
        onClose={() => setPreviewFile(null)}
      />
    </div>
  );
}
