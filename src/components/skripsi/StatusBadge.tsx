import { CheckCircle2, Clock, Sparkles, XCircle } from '../ui/Icons';
import type { SkripsiStatus } from '../../types/api.types';

export function StatusBadge({ status }: { status: SkripsiStatus }) {
  if (status === 'disetujui') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
        <CheckCircle2 size={13} className="text-emerald-600" />
        Disetujui
      </span>
    );
  }

  if (status === 'ditolak') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
        <XCircle size={13} className="text-rose-600" />
        Ditolak
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
      <Clock size={13} className="text-amber-600" />
      Menunggu Verifikasi
    </span>
  );
}

export function SimilarityBadge({ similarity }: { similarity?: number | null }) {
  if (similarity === undefined || similarity === null) return null;

  const pct = (similarity * 100).toFixed(1);
  const isHigh = similarity >= 0.78;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-xs font-bold border shadow-2xs ${
        isHigh
          ? 'bg-yellow-400 text-slate-950 border-amber-400'
          : 'bg-amber-50 text-amber-900 border-amber-200'
      }`}
      title="Skor kemiripan vektor semantik AI (Cosine Similarity)"
    >
      <Sparkles size={13} />
      <span>Kemiripan: {pct}%</span>
    </span>
  );
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function splitKeywords(kataKunci?: string): string[] {
  if (!kataKunci) return [];
  return kataKunci
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
}
