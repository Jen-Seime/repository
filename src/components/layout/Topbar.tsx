import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from '../../lib/router';
import { LogOut, Menu, Sparkles, UserCircle } from '../ui/Icons';
import { toast } from '../ui/Toast';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logout berhasil', 'Sesi Anda telah diakhiri dengan aman.');
    navigate('/login', { replace: true });
  };

  const roleLabel =
    role === 'super_admin'
      ? 'Super Admin'
      : role === 'kepala_perpustakaan'
        ? 'Kepala Perpustakaan'
        : 'Mahasiswa';

  return (
    <header className="sticky top-0 z-20 border-b border-amber-200/80 bg-white/95 backdrop-blur-md">
      {/* Top UNCP Gold Line on Mobile */}
      <div className="h-1 w-full bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 lg:hidden" />

      <div className="flex h-14 sm:h-16 items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        {/* Left: Hamburger + Brand */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300 bg-yellow-50/90 text-slate-900 hover:bg-yellow-100 shrink-0 transition-colors"
            aria-label="Buka menu navigasi"
          >
            <Menu size={18} />
          </button>

          {/* Mobile Brand Identity */}
          <Link to="/" className="flex lg:hidden items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50/80 border border-amber-200/90 p-1">
              <img
                src="/uncp.png"
                alt="Logo UNCP"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-slate-900 leading-tight">
                Repository UNCP
              </p>
              <p className="truncate text-[10px] font-semibold text-amber-800 leading-tight">
                Kampus Cokro
              </p>
            </div>
          </Link>

          {/* Desktop Brand Status */}
          <div className="hidden lg:inline-flex items-center gap-2.5 text-xs font-semibold text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 ring-4 ring-yellow-400/25" />
            <span>Sistem Repository Skripsi — Universitas Cokroaminoto Palopo</span>
          </div>
        </div>

        {/* Right: Uniform Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {role === 'mahasiswa' && (
            <Link
              to="/search"
              title="Pencarian Semantik AI"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-yellow-400 hover:bg-amber-400 border border-amber-400 px-2.5 sm:px-3.5 text-xs font-extrabold text-slate-950 shadow-xs transition-colors"
            >
              <Sparkles size={14} className="text-slate-950 shrink-0" />
              <span className="hidden sm:inline">Cari dengan AI</span>
              <span className="sm:hidden">AI</span>
            </Link>
          )}

          <Link
            to="/profile"
            title={user?.name ? `${user.name} (${roleLabel})` : 'Profil Pengguna'}
            aria-label="Profil Pengguna"
            className="inline-flex h-9 w-9 sm:w-auto items-center justify-center sm:justify-start gap-2 rounded-xl border border-amber-200/90 bg-amber-50/70 hover:bg-amber-100/70 sm:px-3 transition-colors"
          >
            <UserCircle size={18} className="text-amber-800 shrink-0" />
            <div className="hidden sm:block min-w-0 text-left max-w-[160px] md:max-w-[200px]">
              <p className="truncate text-xs font-bold text-slate-900 leading-tight">
                {user?.name || 'Pengguna'}
              </p>
              <p className="truncate text-[10px] font-semibold text-amber-800 leading-tight">
                {roleLabel}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 w-9 md:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 md:px-3 text-xs font-semibold text-slate-700 hover:text-rose-700 transition-colors shrink-0"
            title="Keluar dari aplikasi"
            aria-label="Keluar dari aplikasi"
          >
            <LogOut size={15} />
            <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
