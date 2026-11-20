import type { Kategori, ProgramStudi } from '../../types/api.types';
import { Filter, RefreshCw, Search } from '../ui/Icons';

export interface SkripsiFilterBarProps {
  q: string;
  kategoriId: string;
  programStudiId: string;
  tahun: string;
  kategoriList: Kategori[];
  prodiList: ProgramStudi[];
  onChangeQ: (value: string) => void;
  onChangeKategori: (value: string) => void;
  onChangeProdi: (value: string) => void;
  onChangeTahun: (value: string) => void;
  onReset: () => void;
  onSubmit?: (e: React.FormEvent) => void;
  searchPlaceholder?: string;
}

const YEAR_OPTIONS = Array.from({ length: 8 }, (_, idx) => String(2026 - idx));

export function SkripsiFilterBar({
  q,
  kategoriId,
  programStudiId,
  tahun,
  kategoriList,
  prodiList,
  onChangeQ,
  onChangeKategori,
  onChangeProdi,
  onChangeTahun,
  onReset,
  onSubmit,
  searchPlaceholder = 'Cari judul, kata kunci, penulis, atau abstrak skripsi...',
}: SkripsiFilterBarProps) {
  const hasActiveFilter = Boolean(q || kategoriId || programStudiId || tahun);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (onSubmit) onSubmit(e);
      }}
      className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-5 shadow-2xs space-y-3"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3">
        {/* Search Input */}
        <div className="sm:col-span-2 lg:col-span-5 relative">
          <Search
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={q}
            onChange={(e) => onChangeQ(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15 transition-all"
          />
        </div>

        {/* Kategori Filter */}
        <div className="lg:col-span-3">
          <select
            value={kategoriId}
            onChange={(e) => onChangeKategori(e.target.value)}
            aria-label="Filter Kategori Skripsi"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs sm:text-sm text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15 transition-all"
          >
            <option value="">Semua Kategori</option>
            {kategoriList.map((k) => (
              <option key={k.id} value={String(k.id)}>
                {k.nama}
              </option>
            ))}
          </select>
        </div>

        {/* Program Studi Filter */}
        <div className="lg:col-span-2">
          <select
            value={programStudiId}
            onChange={(e) => onChangeProdi(e.target.value)}
            aria-label="Filter Program Studi"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs sm:text-sm text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15 transition-all"
          >
            <option value="">Semua Prodi</option>
            {prodiList.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.kode} — {p.nama}
              </option>
            ))}
          </select>
        </div>

        {/* Tahun Filter */}
        <div className="sm:col-span-2 lg:col-span-2 flex items-center gap-2">
          <select
            value={tahun}
            onChange={(e) => onChangeTahun(e.target.value)}
            aria-label="Filter Tahun"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-xs sm:text-sm font-mono text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15 transition-all"
          >
            <option value="">Semua Tahun</option>
            {YEAR_OPTIONS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              title="Reset Filter"
              className="inline-flex items-center justify-center rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-amber-800 hover:bg-amber-100 transition-colors shrink-0"
            >
              <RefreshCw size={16} />
            </button>
          )}
        </div>
      </div>

      {hasActiveFilter && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Filter size={12} className="text-amber-600" />
            Filter aktif diterapkan pada katalog skripsi
          </span>
          <button
            type="button"
            onClick={onReset}
            className="font-bold text-amber-700 hover:text-amber-800"
          >
            Bersihkan semua filter
          </button>
        </div>
      )}
    </form>
  );
}
