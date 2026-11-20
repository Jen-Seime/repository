import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  LayoutDashboard,
  RefreshCw,
  ShieldCheck,
  TableIcon,
  Users,
  XCircle,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { Link } from '../../lib/router';
import type { StatistikData } from '../../types/api.types';

// Validated dataviz palette constants (from dataviz/references/palette.md)
const SERIES_BLUE = '#2a78d6';
const STATUS_GOOD = '#0ca30c';
const STATUS_WARNING = '#fab219';
const STATUS_CRITICAL = '#d03b3b';
const GRIDLINE_COLOR = '#e1e0d9';
const AXIS_COLOR = '#c3c2b7';
const MUTED_INK = '#898781';
const PRIMARY_INK = '#0b0b0b';

export function DashboardStatistikPage() {
  const [stats, setStats] = useState<StatistikData | null>(null);
  const [loading, setLoading] = useState(true);

  const [yearViewMode, setYearViewMode] = useState<'chart' | 'table'>('chart');
  const [statusViewMode, setStatusViewMode] = useState<'chart' | 'table'>('chart');

  const [hoveredYear, setHoveredYear] = useState<{
    tahun: number;
    total: number;
  } | null>(null);

  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getStatistik();
      setStats(data);
    } catch (err) {
      toast.error('Gagal memuat statistik dashboard', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const sortedYears = useMemo(() => {
    if (!stats?.per_tahun) return [];
    return [...stats.per_tahun].sort((a, b) => a.tahun - b.tahun);
  }, [stats]);

  const statusRows = useMemo(() => {
    const disetujui = stats?.per_status?.disetujui ?? 0;
    const menunggu = stats?.per_status?.menunggu ?? 0;
    const ditolak = stats?.per_status?.ditolak ?? 0;
    const sum = Math.max(1, disetujui + menunggu + ditolak);

    return [
      {
        key: 'disetujui',
        label: 'Disetujui (Terindeks AI)',
        count: disetujui,
        share: ((disetujui / sum) * 100).toFixed(1),
        color: STATUS_GOOD,
        icon: CheckCircle2,
        textOnFill: '#ffffff',
      },
      {
        key: 'menunggu',
        label: 'Menunggu Verifikasi',
        count: menunggu,
        share: ((menunggu / sum) * 100).toFixed(1),
        color: STATUS_WARNING,
        icon: Clock,
        textOnFill: '#0b0b0b',
      },
      {
        key: 'ditolak',
        label: 'Ditolak (Perlu Revisi)',
        count: ditolak,
        share: ((ditolak / sum) * 100).toFixed(1),
        color: STATUS_CRITICAL,
        icon: XCircle,
        textOnFill: '#ffffff',
      },
    ];
  }, [stats]);

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-2xl bg-white border border-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-white border border-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-80 rounded-2xl bg-white border border-slate-200" />
          <div className="lg:col-span-5 h-80 rounded-2xl bg-white border border-slate-200" />
        </div>
      </div>
    );
  }

  const maxYearVal = Math.max(10, ...sortedYears.map((y) => y.total));
  const cleanCeiling = Math.ceil(maxYearVal / 10) * 10;
  const yTicks = [0, Math.round(cleanCeiling * 0.25), Math.round(cleanCeiling * 0.5), Math.round(cleanCeiling * 0.75), cleanCeiling];

  const totalStatusCount = statusRows.reduce((acc, r) => acc + r.count, 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-50/90 via-white to-amber-50/60 border border-amber-200/80 p-4 sm:p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <LayoutDashboard size={15} className="text-amber-600" />
            <span>Analitik & Pemantauan Koleksi UNCP</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Dashboard Kepala Perpustakaan
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Ringkasan statistik repositori skripsi, proporsi verifikasi, serta distribusi publikasi
            tahunan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={fetchStats}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors"
          >
            <RefreshCw size={14} />
            <span>Muat Ulang</span>
          </button>
          <Link
            to="/verifikasi"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-xs transition-colors"
          >
            <ShieldCheck size={15} />
            <span>Antrean Verifikasi ({stats?.per_status?.menunggu ?? 0})</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      {/* 4 KPI Stat Tiles (following dataviz Figures contract: sentence case label, proportional figures) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Total dokumen skripsi</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow-400/25 text-amber-800 border border-amber-300/60">
              <BookOpen size={18} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 proportional-nums tracking-tight">
              {(stats?.total_skripsi ?? 0).toLocaleString('id-ID')}
            </p>
            <p className="mt-1 text-xs text-slate-500">Seluruh status unggahan di sistem</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Total mahasiswa terdaftar</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 proportional-nums tracking-tight">
              {(stats?.total_mahasiswa ?? 0).toLocaleString('id-ID')}
            </p>
            <p className="mt-1 text-xs text-slate-500">Kontributor lintas program studi</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Skripsi disetujui</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 proportional-nums tracking-tight">
              {(stats?.per_status?.disetujui ?? 0).toLocaleString('id-ID')}
            </p>
            <p className="mt-1 text-xs text-emerald-700 font-medium">
              Aktif di katalog & terindeks vektor AI
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Menunggu verifikasi</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Clock size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <div>
              <p className="text-2xl sm:text-3xl font-semibold text-slate-900 proportional-nums tracking-tight">
                {(stats?.per_status?.menunggu ?? 0).toLocaleString('id-ID')}
              </p>
              <p className="mt-1 text-xs text-amber-700 font-medium">
                Membutuhkan tinjauan Kepala Perpus
              </p>
            </div>
            <Link
              to="/verifikasi"
              className="text-xs font-bold text-amber-800 hover:text-amber-950 underline shrink-0"
            >
              Tinjau →
            </Link>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Chart 1: Jumlah Skripsi Disetujui per Tahun (Single-series Column Chart) */}
        <section
          className="lg:col-span-7 rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs flex flex-col justify-between"
          style={{ backgroundColor: '#fcfcfb' }}
          aria-label="Grafik jumlah skripsi disetujui per tahun"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Jumlah Skripsi Disetujui per Tahun
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Distribusi publikasi skripsi terverifikasi berdasarkan tahun kelulusan
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setYearViewMode('chart')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                    yearViewMode === 'chart'
                      ? 'bg-yellow-400 text-slate-950'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 size={13} />
                  <span>Grafik</span>
                </button>
                <button
                  type="button"
                  onClick={() => setYearViewMode('table')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                    yearViewMode === 'table'
                      ? 'bg-yellow-400 text-slate-950'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <TableIcon size={13} />
                  <span>Tabel</span>
                </button>
              </div>
            </div>

            {yearViewMode === 'table' ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Tahun Akademik</th>
                      <th className="px-4 py-3 text-right">Skripsi Disetujui</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {sortedYears.map((row) => (
                      <tr key={row.tahun} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-mono font-medium text-slate-900">
                          {row.tahun}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                          {row.total.toLocaleString('id-ID')} dokumen
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : sortedYears.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-sm text-slate-500">
                Belum ada data skripsi disetujui per tahun.
              </div>
            ) : (
              <div className="relative">
                {/* Interactive Hover Readout Banner */}
                <div className="h-7 mb-2 flex items-center justify-between text-xs">
                  {hoveredYear ? (
                    <div className="inline-flex items-center gap-2 rounded-lg bg-slate-900 text-white px-3 py-1 shadow-xs">
                      <span
                        className="h-2.5 w-2.5 rounded-xs"
                        style={{ backgroundColor: SERIES_BLUE }}
                      />
                      <span className="font-mono font-semibold">Tahun {hoveredYear.tahun}:</span>
                      <span className="font-bold tabular-nums">
                        {hoveredYear.total} skripsi disetujui
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-500">
                      Arahkan kursor pada kolom tahun untuk melihat detail jumlah dokumen
                    </span>
                  )}
                </div>

                {/* SVG Column Chart — Mark specs: <= 24px wide, 4px rounded top, square baseline, hairline solid gridlines */}
                <svg
                  viewBox="0 0 560 240"
                  className="w-full h-60 overflow-visible"
                  role="img"
                  aria-label="Diagram batang jumlah skripsi disetujui per tahun"
                >
                  {/* Solid hairline gridlines & Y-axis ticks */}
                  {yTicks.map((tickVal) => {
                    const chartTop = 20;
                    const chartBottom = 200;
                    const chartHeight = chartBottom - chartTop;
                    const y = chartBottom - (tickVal / cleanCeiling) * chartHeight;

                    return (
                      <g key={tickVal}>
                        <line
                          x1={44}
                          x2={540}
                          y1={y}
                          y2={y}
                          stroke={tickVal === 0 ? AXIS_COLOR : GRIDLINE_COLOR}
                          strokeWidth={1}
                        />
                        <text
                          x={36}
                          y={y + 4}
                          textAnchor="end"
                          fill={MUTED_INK}
                          fontSize="11"
                          style={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          {tickVal}
                        </text>
                      </g>
                    );
                  })}

                  {/* Columns */}
                  {sortedYears.map((item, idx) => {
                    const plotLeft = 56;
                    const plotWidth = 472;
                    const bandWidth = plotWidth / sortedYears.length;
                    const centerX = plotLeft + bandWidth * idx + bandWidth / 2;
                    const barWidth = 22; // <= 24px mark spec
                    const barX = centerX - barWidth / 2;

                    const chartTop = 20;
                    const chartBottom = 200;
                    const chartHeight = chartBottom - chartTop;
                    const barHeight = Math.max(
                      2,
                      (item.total / cleanCeiling) * chartHeight
                    );
                    const barY = chartBottom - barHeight;
                    const r = Math.min(4, barHeight / 2);

                    // Rounded top cap (4px), square at baseline
                    const d = `
                      M ${barX},${chartBottom}
                      L ${barX},${barY + r}
                      Q ${barX},${barY} ${barX + r},${barY}
                      L ${barX + barWidth - r},${barY}
                      Q ${barX + barWidth},${barY} ${barX + barWidth},${barY + r}
                      L ${barX + barWidth},${chartBottom}
                      Z
                    `;

                    const isHovered = hoveredYear?.tahun === item.tahun;
                    const isLatestOrMax =
                      idx === sortedYears.length - 1 || item.total === maxYearVal;

                    return (
                      <g
                        key={item.tahun}
                        onMouseEnter={() => setHoveredYear(item)}
                        onMouseLeave={() => setHoveredYear(null)}
                        className="cursor-pointer"
                      >
                        {/* Invisible larger hit target covering the full band */}
                        <rect
                          x={plotLeft + bandWidth * idx}
                          y={chartTop}
                          width={bandWidth}
                          height={chartHeight + 28}
                          fill={isHovered ? 'rgba(42, 120, 214, 0.06)' : 'transparent'}
                          rx={6}
                        />

                        {/* Bar path */}
                        <path
                          d={d}
                          fill={SERIES_BLUE}
                          opacity={hoveredYear && !isHovered ? 0.55 : 1}
                        />

                        {/* Selective direct label on cap (latest/max or hovered) */}
                        {(isLatestOrMax || isHovered) && (
                          <text
                            x={centerX}
                            y={barY - 6}
                            textAnchor="middle"
                            fill={PRIMARY_INK}
                            fontSize="11"
                            fontWeight="600"
                            style={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {item.total}
                          </text>
                        )}

                        {/* X-axis label */}
                        <text
                          x={centerX}
                          y={222}
                          textAnchor="middle"
                          fill={isHovered ? PRIMARY_INK : MUTED_INK}
                          fontSize="12"
                          fontWeight={isHovered ? '700' : '500'}
                          style={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          {item.tahun}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>
        </section>

        {/* Chart 2: Proporsi Status Skripsi (Status Palette + Segmented Bar & Donut + Legend with Icons) */}
        <section
          className="lg:col-span-5 rounded-2xl border border-slate-200 p-6 shadow-2xs flex flex-col justify-between"
          style={{ backgroundColor: '#fcfcfb' }}
          aria-label="Proporsi status verifikasi skripsi"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Proporsi Status Skripsi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Rasio dokumen disetujui, menunggu, dan ditolak
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setStatusViewMode('chart')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    statusViewMode === 'chart'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 size={13} />
                  <span>Visual</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatusViewMode('table')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    statusViewMode === 'table'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <TableIcon size={13} />
                  <span>Tabel</span>
                </button>
              </div>
            </div>

            {statusViewMode === 'table' ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Status Skripsi</th>
                      <th className="px-4 py-3 text-right">Jumlah</th>
                      <th className="px-4 py-3 text-right">Proporsi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {statusRows.map((row) => {
                      const Icon = row.icon;
                      return (
                        <tr key={row.key} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-medium text-slate-900 flex items-center gap-2">
                            <Icon size={14} />
                            <span>{row.label}</span>
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                            {row.count}
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-600">
                            {row.share}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Interactive SVG Donut Chart with 2px surface gap */}
                <div className="flex items-center justify-center py-1">
                  <svg
                    viewBox="0 0 180 180"
                    className="w-40 h-40 overflow-visible"
                    role="img"
                    aria-label="Diagram donat proporsi status skripsi"
                  >
                    {(() => {
                      const radius = 66;
                      const circumference = 2 * Math.PI * radius;
                      let cumulativeAngle = 0;

                      return statusRows.map((row) => {
                        if (row.count <= 0) return null;
                        const fraction = row.count / Math.max(1, totalStatusCount);
                        const arcLen = Math.max(0, fraction * circumference - 2); // 2px surface gap
                        const offset = -cumulativeAngle;
                        cumulativeAngle += fraction * circumference;
                        const isHovered = hoveredStatus === row.key;

                        return (
                          <circle
                            key={row.key}
                            cx={90}
                            cy={90}
                            r={radius}
                            fill="transparent"
                            stroke={row.color}
                            strokeWidth={isHovered ? 22 : 18}
                            strokeDasharray={`${arcLen} ${circumference}`}
                            strokeDashoffset={offset}
                            transform="rotate(-90 90 90)"
                            className="cursor-pointer transition-all"
                            opacity={hoveredStatus && !isHovered ? 0.55 : 1}
                            onMouseEnter={() => setHoveredStatus(row.key)}
                            onMouseLeave={() => setHoveredStatus(null)}
                          />
                        );
                      });
                    })()}
                    <text
                      x={90}
                      y={86}
                      textAnchor="middle"
                      fill={PRIMARY_INK}
                      fontSize="22"
                      fontWeight="700"
                    >
                      {totalStatusCount}
                    </text>
                    <text
                      x={90}
                      y={104}
                      textAnchor="middle"
                      fill={MUTED_INK}
                      fontSize="11"
                      fontWeight="500"
                    >
                      Total Skripsi
                    </text>
                  </svg>
                </div>

                {/* Tall Segmented Bar (28px tall, 2px surface gap between segments, 4px corners) */}
                <div
                  className="flex h-7 w-full items-stretch gap-[2px] overflow-hidden"
                  role="img"
                  aria-label={`Proporsi status dari ${totalStatusCount} skripsi`}
                >
                  {statusRows.map((row) => {
                    if (row.count <= 0) return null;
                    const pctNum = Number(row.share);
                    const showInlineShare = pctNum >= 14;

                    return (
                      <div
                        key={row.key}
                        style={{
                          width: `${pctNum}%`,
                          backgroundColor: row.color,
                          color: row.textOnFill,
                        }}
                        onMouseEnter={() => setHoveredStatus(row.key)}
                        onMouseLeave={() => setHoveredStatus(null)}
                        title={`${row.label}: ${row.count} dokumen (${row.share}%)`}
                        className="rounded-[4px] flex items-center px-2 text-xs font-bold transition-opacity cursor-pointer"
                      >
                        {showInlineShare ? `${Math.round(pctNum)}%` : null}
                      </div>
                    );
                  })}
                </div>

                {/* Legend with Icon + Status Label + Count & Share (text wears text tokens, never series color) */}
                <div className="space-y-2.5 pt-1">
                  {statusRows.map((row) => {
                    const Icon = row.icon;
                    const isHovered = hoveredStatus === row.key;

                    return (
                      <div
                        key={row.key}
                        onMouseEnter={() => setHoveredStatus(row.key)}
                        onMouseLeave={() => setHoveredStatus(null)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                          isHovered
                            ? 'bg-slate-100/90 border-slate-300'
                            : 'bg-white border-slate-200/80'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 rounded-xs shrink-0"
                            style={{ backgroundColor: row.color }}
                          />
                          <Icon size={14} className="text-slate-600" />
                          <span className="font-semibold text-slate-900">{row.label}</span>
                        </div>

                        <div className="flex items-center gap-3 tabular-nums">
                          <span className="font-bold text-slate-900">{row.count} dokumen</span>
                          <span className="font-mono text-slate-500 w-12 text-right">
                            {row.share}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
