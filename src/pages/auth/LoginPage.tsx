import React, { useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { Navigate, useNavigate } from '../../lib/router';

const CURRENT_YEAR = new Date().getFullYear();

export function LoginPage() {
  const { isAuthenticated, role, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && role) {
    const dest =
      role === 'kepala_perpustakaan' || role === 'super_admin' ? '/dashboard' : '/repository';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await login({
        email: email.trim(),
        password,
      });

      const roleLabel =
        result.role === 'super_admin'
          ? 'Super Admin'
          : result.role === 'kepala_perpustakaan'
            ? 'Kepala Perpustakaan'
            : 'Mahasiswa';

      toast.success(`Selamat datang, ${result.user.name}!`, `Berhasil masuk sebagai ${roleLabel}.`);

      const dest =
        result.role === 'kepala_perpustakaan' || result.role === 'super_admin'
          ? '/dashboard'
          : '/repository';
      navigate(dest, { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Email atau kata sandi salah.');
      setErrorMessage(msg);
      toast.error('Gagal Masuk', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-amber-50/60 via-slate-50 to-slate-100 relative overflow-hidden">
      {/* UNCP Yellow Top Accent Bar */}
      <div className="h-2 w-full bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500" />

      {/* Main Centered Login Card */}
      <div className="flex-1 flex items-center justify-center px-3.5 py-6 sm:px-4 sm:py-10">
        <div className="w-full max-w-md">
          <div className="rounded-2xl bg-white border border-amber-200/90 shadow-xl shadow-amber-950/5 overflow-hidden">
            {/* Institutional Header — Kuning Kampus Cokro */}
            <div className="px-4 pt-5 pb-4 sm:px-8 sm:pt-7 sm:pb-6 text-center border-b border-amber-300/80 bg-gradient-to-br from-yellow-400 via-amber-400 to-yellow-500">
              <div className="mx-auto mb-2.5 sm:mb-3.5 flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-xl sm:rounded-2xl bg-white p-1.5 sm:p-2 border border-amber-300 shadow-sm">
                <img
                  src="/uncp.png"
                  alt="Logo Universitas Cokroaminoto Palopo"
                  className="h-9 w-9 sm:h-12 sm:w-12 object-contain"
                />
              </div>
              <h1 className="text-base sm:text-xl font-extrabold text-slate-950 tracking-tight">
                Repository Skripsi Digital
              </h1>
              <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900/90">
                Universitas Cokroaminoto Palopo
              </p>
            </div>

            {/* Form Body */}
            <div className="p-5 sm:p-8 space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Masuk ke Sistem</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Masukkan email dan kata sandi akun yang terdaftar.
                </p>
              </div>

              {errorMessage && (
                <div className="flex items-start gap-3 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800">
                  <AlertCircle size={18} className="text-rose-600 mt-0.5 shrink-0" />
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-bold">Gagal Masuk</p>
                    <p className="text-xs text-rose-700 leading-relaxed break-words">{errorMessage}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Masukkan alamat email"
                      className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-3 focus:ring-amber-500/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-3 focus:ring-amber-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full flex items-center justify-center rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 hover:from-yellow-500 hover:to-amber-500 border border-amber-500/40 disabled:opacity-60 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm transition-all cursor-pointer"
                  >
                    {submitting ? 'Memproses...' : 'Masuk'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <p className="mt-4 sm:mt-5 text-center text-xs text-slate-500 px-2">
            Jika mengalami kendala akses akun, silakan hubungi petugas Perpustakaan UNCP.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 px-4 text-center text-xs text-slate-500">
        &copy; {CURRENT_YEAR} UPT Perpustakaan Universitas Cokroaminoto Palopo
      </footer>
    </div>
  );
}
