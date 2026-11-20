import { STORAGE_BASE_URL } from '../../api/axios';
import type { SkripsiFile } from '../../types/api.types';
import { Dialog } from '../ui/Dialog';
import { Download, FileText } from '../ui/Icons';
import { formatFileSize } from './StatusBadge';

interface PdfPreviewModalProps {
  file: SkripsiFile | null;
  judulSkripsi?: string;
  onClose: () => void;
}

export function getFileUrl(path: string): string {
  if (!path) return '#';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/storage\//,
      `${STORAGE_BASE_URL}/`
    );
  }
  const cleanPath = path.replace(/^\/+/, '').replace(/^storage\//, '');
  return `${STORAGE_BASE_URL}/${cleanPath}`;
}

export function PdfPreviewModal({ file, judulSkripsi, onClose }: PdfPreviewModalProps) {
  if (!file) return null;

  const fileUrl = getFileUrl(file.path);

  return (
    <Dialog
      open={Boolean(file)}
      onClose={onClose}
      title={file.nama_file}
      description={
        judulSkripsi
          ? `${judulSkripsi} (${formatFileSize(file.ukuran)})`
          : `Ukuran dokumen: ${formatFileSize(file.ukuran)}`
      }
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-amber-50/60 border border-amber-200/80 px-3.5 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-yellow-400/30 text-amber-800 border border-amber-300/60">
              <FileText size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs sm:text-sm font-bold text-slate-900">{file.nama_file}</p>
              <p className="text-[11px] sm:text-xs font-mono text-slate-500">
                Jenis: {file.jenis.toUpperCase()} • Ukuran: {formatFileSize(file.ukuran)}
              </p>
            </div>
          </div>

          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            download={file.nama_file}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition-colors shrink-0"
          >
            <Download size={15} />
            <span>Unduh / Buka Tab Baru</span>
          </a>
        </div>

        <div className="h-[56vh] sm:h-[64vh] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          <iframe
            src={fileUrl}
            title={file.nama_file}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </Dialog>
  );
}
