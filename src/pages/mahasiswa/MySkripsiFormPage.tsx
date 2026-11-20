import React, { useEffect, useState } from 'react';
import { mahasiswaApi } from '../../api/mahasiswa.api';
import { repositoryApi } from '../../api/repository.api';
import { formatFileSize } from '../../components/skripsi/StatusBadge';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileArchive,
  FileText,
  ShieldCheck,
  Upload,
  X,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { useNavigate, useParams } from '../../lib/router';
import type { Kategori, Skripsi } from '../../types/api.types';

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB (20480 KB)
const MAX_SOURCE_BYTES = 50 * 1024 * 1024; // 50 MB (51200 KB)

export function MySkripsiFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [existingSkripsi, setExistingSkripsi] = useState<Skripsi | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [judul, setJudul] = useState('');
  const [kategoriId, setKategoriId] = useState('');
  const [tahun, setTahun] = useState(String(new Date().getFullYear()));
  const [kataKunci, setKataKunci] = useState('');
  const [abstrak, setAbstrak] = useState('');
  const [fileSkripsi, setFileSkripsi] = useState<File | null>(null);
  const [fileSourceCode, setFileSourceCode] = useState<File | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoadingInitial(true);
      try {
        const kats = await repositoryApi.getKategori();
        if (!active) return;
        setKategoriList(kats);
        if (kats.length > 0 && !isEdit) {
          setKategoriId(String(kats[0].id));
        }

        if (isEdit && id) {
          const detail = await mahasiswaApi.getMySkripsiDetail(id);
          if (!active) return;
          setExistingSkripsi(detail);
          setJudul(detail.judul);
          setAbstrak(detail.abstrak);
          setKataKunci(detail.kata_kunci);
          setTahun(String(detail.tahun));

          const matchedKat =
            kats.find(
              (k) =>
                k.id === detail.kategori_id ||
                k.nama.toLowerCase() === (detail.kategori?.nama || '').toLowerCase()
            ) || kats[0];
          if (matchedKat) {
            setKategoriId(String(matchedKat.id));
          }
        }
      } catch (err) {
        toast.error('Gagal memuat data formulir', extractErrorMessage(err));
      } finally {
        if (active) setLoadingInitial(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const validateAndSelectPdf = (file: File | null) => {
    if (!file) {
      setFileSkripsi(null);
      return;
    }
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      toast.error('Format Berkas Tidak Valid', 'File skripsi wajib berformat PDF (.pdf).');
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast.error(
        'Ukuran PDF Melebihi Batas',
        `Ukuran file ${formatFileSize(file.size)} melebihi batas maksimum 20 MB.`
      );
      return;
    }
    setFileSkripsi(file);
  };

  const validateAndSelectSource = (file: File | null) => {
    if (!file) {
      setFileSourceCode(null);
      return;
    }
    const lower = file.name.toLowerCase();
    const validExt = ['.zip', '.rar', '.tar', '.gz'].some((ext) => lower.endsWith(ext));
    if (!validExt) {
      toast.error(
        'Format Arsip Tidak Valid',
        'Source code wajib berformat .zip, .rar, .tar, atau .gz.'
      );
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      toast.error(
        'Ukuran Source Code Melebihi Batas',
        `Ukuran file ${formatFileSize(file.size)} melebihi batas maksimum 50 MB.`
      );
      return;
    }
    setFileSourceCode(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!judul.trim() || judul.trim().length > 255) {
      setFormError('Judul skripsi wajib diisi (maksimal 255 karakter).');
      return;
    }
    if (!kategoriId) {
      setFormError('Silakan pilih Kategori Skripsi.');
      return;
    }
    if (!/^\d{4}$/.test(tahun.trim())) {
      setFormError('Tahun wajib berupa 4 digit angka (contoh: 2026).');
      return;
    }
    if (!kataKunci.trim() || kataKunci.trim().length > 255) {
      setFormError('Kata kunci wajib diisi dan dipisahkan dengan koma (maksimal 255 karakter).');
      return;
    }
    if (!abstrak.trim()) {
      setFormError('Abstrak penelitian wajib diisi secara lengkap.');
      return;
    }
    if (!isEdit && !fileSkripsi) {
      setFormError('File PDF Skripsi wajib diunggah untuk pengajuan skripsi baru.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await mahasiswaApi.updateMySkripsi(id, {
          kategori_id: Number(kategoriId),
          judul,
          abstrak,
          kata_kunci: kataKunci,
          tahun: Number(tahun),
          file_skripsi: fileSkripsi,
          file_source_code: fileSourceCode,
        });
        toast.success(
          'Skripsi Berhasil Diperbarui',
          'Perubahan data skripsi telah dikirim ke antrean verifikasi.'
        );
      } else {
        await mahasiswaApi.createMySkripsi({
          kategori_id: Number(kategoriId),
          judul,
          abstrak,
          kata_kunci: kataKunci,
          tahun: Number(tahun),
          file_skripsi: fileSkripsi,
          file_source_code: fileSourceCode,
        });
        toast.success(
          'Skripsi Berhasil Diunggah',
          'Dokumen skripsi Anda kini berstatus Menunggu Verifikasi Kepala Perpustakaan.'
        );
      }
      navigate('/my-skripsi');
    } catch (err) {
      const msg = extractErrorMessage(err);
      setFormError(msg);
      toast.error('Gagal Menyimpan Skripsi', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-slate-200 p-8 space-y-4 animate-pulse">
        <div className="h-7 w-48 rounded bg-slate-200" />
        <div className="h-12 w-full rounded bg-slate-100" />
        <div className="h-36 w-full rounded bg-slate-100" />
      </div>
    );
  }

  const existingPdf = existingSkripsi?.files?.find((f) => f.jenis === 'skripsi');
  const existingSource = existingSkripsi?.files?.find((f) => f.jenis === 'source_code');

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/my-skripsi')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200"
        >
          <ArrowLeft size={15} />
          <span>Kembali ke Skripsi Saya</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
        <div className="border-b border-amber-200/70 bg-gradient-to-r from-yellow-50/90 via-amber-50/40 to-white px-4 py-4 sm:px-6 sm:py-5">
          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900">
            {isEdit ? 'Edit & Perbarui Dokumen Skripsi' : 'Unggah Skripsi Baru'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Pastikan metadata judul, abstrak, dan kata kunci sesuai dengan lembar pengesahan agar
            optimal saat diindeks oleh AI Semantic Search.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 lg:p-8 space-y-5">
          {isEdit && existingSkripsi?.catatan && (
            <div
              className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                existingSkripsi.status === 'ditolak'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <ShieldCheck
                size={18}
                className={
                  existingSkripsi.status === 'ditolak'
                    ? 'text-rose-600 mt-0.5 shrink-0'
                    : 'text-amber-600 mt-0.5 shrink-0'
                }
              />
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider">
                  Catatan Verifikasi Kepala Perpustakaan
                </p>
                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line break-words">
                  {existingSkripsi.catatan}
                </p>
              </div>
            </div>
          )}

          {formError && (
            <div className="flex items-start gap-3 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
              <AlertCircle size={18} className="text-rose-600 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="font-bold">Validasi Gagal</p>
                <p className="text-xs mt-0.5 break-words">{formError}</p>
              </div>
            </div>
          )}

          {/* Judul */}
          <div>
            <label
              htmlFor="judul"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Judul Lengkap Skripsi <span className="text-rose-600">*</span>
            </label>
            <input
              id="judul"
              type="text"
              required
              maxLength={255}
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Implementasi Semantic Search Menggunakan Vector Embedding pada Repository Perpustakaan"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 sm:px-4 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15"
            />
            <p className="mt-1 text-[11px] text-slate-400 text-right font-mono">
              {judul.length}/255
            </p>
          </div>

          {/* Kategori & Tahun */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="kategori_id"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Kategori Topik Skripsi <span className="text-rose-600">*</span>
              </label>
              <select
                id="kategori_id"
                required
                value={kategoriId}
                onChange={(e) => setKategoriId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15"
              >
                <option value="" disabled>
                  -- Pilih Kategori --
                </option>
                {kategoriList.map((k) => (
                  <option key={k.id} value={String(k.id)}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tahun"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Tahun Lulus / Sidang <span className="text-rose-600">*</span>
              </label>
              <input
                id="tahun"
                type="number"
                required
                min={2000}
                max={2099}
                value={tahun}
                onChange={(e) => setTahun(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15"
              />
            </div>
          </div>

          {/* Kata Kunci */}
          <div>
            <label
              htmlFor="kata_kunci"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Kata Kunci (Dipisahkan dengan Koma) <span className="text-rose-600">*</span>
            </label>
            <input
              id="kata_kunci"
              type="text"
              required
              maxLength={255}
              value={kataKunci}
              onChange={(e) => setKataKunci(e.target.value)}
              placeholder="semantic search, vector embedding, nlp, skripsi"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 sm:px-4 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15"
            />
          </div>

          {/* Abstrak */}
          <div>
            <label
              htmlFor="abstrak"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Abstrak Lengkap <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="abstrak"
              required
              rows={7}
              value={abstrak}
              onChange={(e) => setAbstrak(e.target.value)}
              placeholder="Tuliskan latar belakang, tujuan penelitian, metode yang diusulkan, serta hasil evaluasi penelitian secara lengkap..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 sm:p-4 text-sm text-slate-800 leading-relaxed focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15"
            />
          </div>

          {/* Upload File Skripsi (PDF) & Source Code (ZIP/RAR) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* PDF Upload Box */}
            <div className="rounded-2xl border-2 border-dashed border-slate-200 hover:border-amber-400 bg-slate-50/50 p-4 transition-colors flex flex-col justify-between min-w-0">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileText size={15} className="text-amber-600 shrink-0" />
                    <span>Naskah Skripsi (.pdf)</span>
                    {!isEdit && <span className="text-rose-600">*</span>}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">Maks. 20 MB</span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                  {isEdit
                    ? 'Opsional saat edit. Biarkan kosong jika tidak ingin mengganti file PDF sebelumnya.'
                    : 'Wajib diunggah. Gabungkan bab lengkap beserta lembar pengesahan dalam satu berkas PDF.'}
                </p>

                {existingPdf && !fileSkripsi && (
                  <div className="mb-3 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-600 flex items-center justify-between min-w-0">
                    <span className="truncate font-medium">
                      Saat ini: {existingPdf.nama_file}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0 ml-2">
                      {formatFileSize(existingPdf.ukuran)}
                    </span>
                  </div>
                )}

                {fileSkripsi && (
                  <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950 flex items-center justify-between min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 size={14} className="text-amber-600 shrink-0" />
                      <span className="truncate font-semibold">{fileSkripsi.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFileSkripsi(null)}
                      className="p-1 text-amber-700 hover:text-rose-600 shrink-0"
                    >
                      <X size={13} />
                    </button>
                  </div>
                )}
              </div>

              <label className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-yellow-400/25 hover:bg-yellow-400/45 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition-colors">
                <Upload size={14} />
                <span>{fileSkripsi ? 'Ganti File PDF' : 'Pilih Berkas PDF'}</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => validateAndSelectPdf(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {/* Source Code Upload Box */}
            <div className="rounded-2xl border-2 border-dashed border-slate-200 hover:border-amber-400 bg-slate-50/50 p-4 transition-colors flex flex-col justify-between min-w-0">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileArchive size={15} className="text-amber-700 shrink-0" />
                    <span>Source Code (Opsional)</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">Maks. 50 MB</span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                  Format yang didukung:{' '}
                  <code className="font-mono text-[11px]">.zip, .rar, .tar, .gz</code>. Berisi kode
                  program atau dataset eksperimen.
                </p>

                {existingSource && !fileSourceCode && (
                  <div className="mb-3 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-600 flex items-center justify-between min-w-0">
                    <span className="truncate font-medium">
                      Saat ini: {existingSource.nama_file}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0 ml-2">
                      {formatFileSize(existingSource.ukuran)}
                    </span>
                  </div>
                )}

                {fileSourceCode && (
                  <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950 flex items-center justify-between min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 size={14} className="text-amber-600 shrink-0" />
                      <span className="truncate font-semibold">{fileSourceCode.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFileSourceCode(null)}
                      className="p-1 text-amber-700 hover:text-rose-600 shrink-0"
                    >
                      <X size={13} />
                    </button>
                  </div>
                )}
              </div>

              <label className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-amber-50 hover:border-amber-300 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors">
                <Upload size={14} />
                <span>{fileSourceCode ? 'Ganti File Arsip' : 'Pilih Arsip ZIP/RAR'}</span>
                <input
                  type="file"
                  accept=".zip,.rar,.tar,.gz"
                  className="hidden"
                  onChange={(e) => validateAndSelectSource(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate('/my-skripsi')}
              className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 disabled:opacity-60 px-6 py-2.5 text-xs font-extrabold text-slate-950 shadow-xs transition-colors cursor-pointer"
            >
              <Upload size={15} />
              <span>
                {submitting
                  ? 'Mengunggah Berkas...'
                  : isEdit
                    ? 'Simpan Perubahan'
                    : 'Unggah Skripsi Sekarang'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
