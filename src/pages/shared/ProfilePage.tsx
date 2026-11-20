import { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Mail,
  ShieldCheck,
  UserCircle,
  XCircle,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import type { ProfilUser } from '../../types/api.types';

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(!profile);
  const [data, setData] = useState<ProfilUser | null>(profile);

  useEffect(() => {
    setLoading(true);
    refreshProfile()
      .then((res) => {
        if (res) setData(res);
      })
      .catch((err) => {
        toast.error('Gagal memuat profil', extractErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [refreshProfile]);

  const activeProfile: ProfilUser | null =
    data ||
    (user
      ? {
          ...user,
          mahasiswa: null,
        }
      : null);

  const roleBadgeLabel =
    activeProfile?.role === 'super_admin'
      ? 'Super Admin'
      : activeProfile?.role === 'kepala_perpustakaan'
        ? 'Kepala Perpustakaan'
        : 'Mahasiswa';

  const roleBadgeClass =
    activeProfile?.role === 'super_admin'
      ? 'bg-amber-200/80 text-amber-950 border border-amber-300'
      : activeProfile?.role === 'kepala_perpustakaan'
        ? 'bg-yellow-200 text-slate-900 border border-yellow-300'
        : 'bg-emerald-100 text-emerald-800 border border-emerald-200';

  const roleDescription =
    activeProfile?.role === 'super_admin'
      ? 'Super Administrator (Hak Akses Penuh & Kelola Admin)'
      : activeProfile?.role === 'kepala_perpustakaan'
        ? 'Kepala Perpustakaan (Verifikator & Admin)'
        : 'Mahasiswa (Penulis & Peneliti)';

  const isActive = activeProfile?.is_active ?? true;

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-8 shadow-2xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 pb-5 sm:pb-6 border-b border-slate-100">
          <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-yellow-400 border border-amber-400 text-slate-950 shadow-xs">
            <UserCircle size={34} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 break-words">
                {activeProfile?.name || 'Pengguna'}
              </h1>
              <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${roleBadgeClass}`}>
                {roleBadgeLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                <span>{isActive ? 'Akun Aktif' : 'Nonaktif'}</span>
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Profil Akun Sistem Repository Universitas Cokroaminoto Palopo
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-8 space-y-4 animate-pulse">
            <div className="h-12 rounded-xl bg-slate-100" />
            <div className="h-12 rounded-xl bg-slate-100" />
          </div>
        ) : (
          <div className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="rounded-xl bg-amber-50/40 border border-amber-200/70 p-4 min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Mail size={14} className="text-amber-600 shrink-0" />
                <span>Alamat Email Institusi</span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900 break-all">
                {activeProfile?.email || '-'}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50/40 border border-amber-200/70 p-4 min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <ShieldCheck size={14} className="text-amber-600 shrink-0" />
                <span>Peran Sistem (Role)</span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">{roleDescription}</p>
            </div>

            {activeProfile?.role === 'mahasiswa' && activeProfile.mahasiswa && (
              <>
                <div className="rounded-xl bg-amber-50/40 border border-amber-200/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <GraduationCap size={14} className="text-amber-600 shrink-0" />
                    <span>Nomor Induk Mahasiswa (NIM)</span>
                  </div>
                  <p className="mt-1.5 font-mono text-sm font-bold text-slate-900">
                    {activeProfile.mahasiswa.nim}
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50/40 border border-amber-200/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Calendar size={14} className="text-amber-600 shrink-0" />
                    <span>Tahun Angkatan</span>
                  </div>
                  <p className="mt-1.5 font-mono text-sm font-bold text-slate-900">
                    {activeProfile.mahasiswa.angkatan}
                  </p>
                </div>

                <div className="sm:col-span-2 rounded-xl bg-amber-50/40 border border-amber-200/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Building2 size={14} className="text-amber-600 shrink-0" />
                    <span>Program Studi</span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">
                    {activeProfile.mahasiswa.program_studi || '-'}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
