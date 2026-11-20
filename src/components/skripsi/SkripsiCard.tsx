import { Link } from '../../lib/router';
import type { Skripsi } from '../../types/api.types';
import {
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  ChevronRight,
  FileArchive,
  FileText,
  GraduationCap,
  Tag,
} from '../ui/Icons';
import { SimilarityBadge, StatusBadge, formatFileSize, splitKeywords } from './StatusBadge';

export interface SkripsiCardProps {
  skripsi: Skripsi;
  detailHref?: string;
  showStatus?: boolean;
  isSaved?: boolean;
  onToggleSave?: (skripsi: Skripsi) => void;
  savingId?: number | null;
  actionsSlot?: React.ReactNode;
}

export function SkripsiCard({
  skripsi,
  detailHref,
  showStatus = false,
  isSaved = false,
  onToggleSave,
  savingId = null,
  actionsSlot,
}: SkripsiCardProps) {
  const targetUrl = detailHref || `/repository/${skripsi.id}`;
  const keywords = splitKeywords(skripsi.kata_kunci);
  const pdfFile = skripsi.files?.find((f) => f.jenis === 'skripsi');
  const sourceFile = skripsi.files?.find((f) => f.jenis === 'source_code');

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-6 shadow-2xs hover:shadow-md hover:border-amber-300 transition-all min-w-0">
      <div>
        {/* Top Metadata & Badges */}
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
            {skripsi.kategori?.nama && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 border border-amber-200/80">
                <Tag size={12} className="text-amber-600 shrink-0" />
                <span className="truncate max-w-[180px] sm:max-w-none">{skripsi.kategori.nama}</span>
              </span>
            )}
            {skripsi.program_studi?.nama && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                <Building2 size={12} className="text-slate-500 shrink-0" />
                <span className="truncate max-w-[160px] sm:max-w-none">{skripsi.program_studi.nama}</span>
                {skripsi.program_studi.kode && (
                  <span className="font-mono text-[11px] font-semibold text-slate-500">
                    ({skripsi.program_studi.kode})
                  </span>
                )}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-mono font-semibold text-slate-700">
              <Calendar size={12} className="text-slate-500 shrink-0" />
              {skripsi.tahun}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <SimilarityBadge similarity={skripsi.similarity} />
            {showStatus && <StatusBadge status={skripsi.status} />}
            {onToggleSave && (
              <button
                type="button"
                disabled={savingId === skripsi.id}
                onClick={() => onToggleSave(skripsi)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  isSaved
                    ? 'bg-yellow-400/25 border-amber-400 text-amber-950 hover:bg-yellow-400/40'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-amber-50 hover:border-amber-200 hover:text-slate-900'
                }`}
                title={isSaved ? 'Hapus dari Simpanan' : 'Simpan Skripsi'}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck size={14} className="text-amber-700" />
                    <span className="hidden sm:inline">Tersimpan</span>
                  </>
                ) : (
                  <>
                    <Bookmark size={14} />
                    <span className="hidden sm:inline">Simpan</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-amber-700 transition-colors leading-snug break-words">
          <Link to={targetUrl} className="focus:outline-none">
            {skripsi.judul}
          </Link>
        </h3>

        {/* Author Row */}
        {skripsi.mahasiswa && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <GraduationCap size={14} className="text-amber-600 shrink-0" />
              <span>{skripsi.mahasiswa.nama || 'Mahasiswa'}</span>
            </span>
            {skripsi.mahasiswa.nim && (
              <span className="font-mono text-[11px] sm:text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                NIM: {skripsi.mahasiswa.nim}
              </span>
            )}
          </div>
        )}

        {/* Abstract Preview */}
        <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
          {skripsi.abstrak}
        </p>

        {/* Keywords */}
        {keywords.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {keywords.slice(0, 5).map((kw, idx) => (
              <span
                key={`${kw}-${idx}`}
                className="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-[11px] sm:text-xs font-medium text-slate-600 border border-slate-200/80"
              >
                #{kw}
              </span>
            ))}
            {keywords.length > 5 && (
              <span className="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-mono text-slate-500">
                +{keywords.length - 5}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Info & CTA */}
      <div className="mt-4 sm:mt-5 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {pdfFile && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[11px] sm:text-xs text-slate-600">
              <FileText size={13} className="text-amber-600 shrink-0" />
              <span className="font-semibold">PDF</span>
              <span className="font-mono text-[10px] sm:text-[11px] text-slate-400">
                ({formatFileSize(pdfFile.ukuran)})
              </span>
            </span>
          )}
          {sourceFile && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[11px] sm:text-xs text-slate-600">
              <FileArchive size={13} className="text-amber-700 shrink-0" />
              <span className="font-semibold">Code</span>
              <span className="font-mono text-[10px] sm:text-[11px] text-slate-400">
                ({formatFileSize(sourceFile.ukuran)})
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {actionsSlot}
          <Link
            to={targetUrl}
            className="inline-flex items-center gap-1 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400/80 text-slate-950 px-3.5 py-1.5 text-xs font-extrabold shadow-2xs transition-colors"
          >
            <span>Baca Detail</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
