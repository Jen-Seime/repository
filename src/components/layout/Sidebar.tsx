import { useAuth } from '../../context/AuthContext';
import { NavLink } from '../../lib/router';
import {
  Bookmark,
  BookOpen,
  Cpu,
  Database,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UserCircle,
  UserCog,
  Users,
  X,
} from '../ui/Icons';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string;
  accent?: 'indigo' | 'violet';
  end?: boolean;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { user, role } = useAuth();

  const mahasiswaNav: NavItem[] = [
    {
      to: '/repository',
      label: 'Eksplorasi Repository',
      icon: BookOpen,
    },
    {
      to: '/search',
      label: 'AI Semantic Search',
      icon: Sparkles,
      badge: 'AI',
      accent: 'violet',
    },
    {
      to: '/my-skripsi',
      label: 'Skripsi Saya',
      icon: FileText,
    },
    {
      to: '/saved',
      label: 'Skripsi Tersimpan',
      icon: Bookmark,
    },
    {
      to: '/profile',
      label: 'Profil Akademik',
      icon: UserCircle,
    },
  ];

  const kepalaBaseNav: NavItem[] = [
    {
      to: '/dashboard',
      label: 'Dashboard Statistik',
      icon: LayoutDashboard,
    },
    {
      to: '/verifikasi',
      label: 'Verifikasi Skripsi',
      icon: ShieldCheck,
      badge: 'Review',
    },
    {
      to: '/repository',
      label: 'Katalog Repository',
      icon: BookOpen,
    },
    {
      to: '/mahasiswa',
      label: 'Kelola Mahasiswa',
      icon: Users,
    },
    {
      to: '/master',
      label: 'Master Kategori & Prodi',
      icon: Database,
    },
  ];

  const superAdminExtraNav: NavItem[] = [
    {
      to: '/admin',
      label: 'Kelola Akun Admin',
      icon: UserCog,
      badge: 'Super',
      accent: 'violet',
      end: true,
    },
    {
      to: '/admin/settings',
      label: 'Pengaturan AI',
      icon: Cpu,
      badge: 'AI',
      accent: 'violet',
      end: true,
    },
  ];

  const profileNavItem: NavItem = {
    to: '/profile',
    label: 'Profil Pengguna',
    icon: UserCircle,
  };

  const items: NavItem[] =
    role === 'super_admin'
      ? [...kepalaBaseNav, ...superAdminExtraNav, profileNavItem]
      : role === 'kepala_perpustakaan'
        ? [...kepalaBaseNav, profileNavItem]
        : mahasiswaNav;

  const roleBadgeLabel =
    role === 'super_admin'
      ? 'Super Admin'
      : role === 'kepala_perpustakaan'
        ? 'Kepala Perpustakaan'
        : 'Mahasiswa';

  const roleBadgeClass =
    role === 'super_admin'
      ? 'bg-amber-200/80 text-amber-950 border border-amber-300'
      : role === 'kepala_perpustakaan'
        ? 'bg-yellow-200/90 text-slate-900 border border-yellow-300'
        : 'bg-emerald-100 text-emerald-800 border border-emerald-200';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Top UNCP Yellow Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 shrink-0" />

      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 sm:px-5 border-b border-amber-200/60 bg-gradient-to-r from-yellow-50/90 via-amber-50/50 to-white shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 border border-amber-300 shadow-2xs overflow-hidden">
            <img
              src="/uncp.png"
              alt="Logo Universitas Cokroaminoto Palopo (UNCP)"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
                RepoSkripsi UNCP
              </span>
            </div>
            <p className="truncate text-[11px] font-semibold text-amber-800">
              Univ. Cokroaminoto Palopo
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-amber-100/60 hover:text-slate-800 shrink-0"
          aria-label="Tutup menu navigasi"
        >
          <X size={18} />
        </button>
      </div>

      {/* User & Role Pill */}
      <div className="px-4 pt-3.5 pb-1.5 shrink-0">
        <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3 py-2.5 space-y-1.5">
          {user?.name && (
            <div className="flex items-center gap-2 min-w-0">
              <UserCircle size={15} className="text-amber-700 shrink-0" />
              <p className="truncate text-xs font-extrabold text-slate-900">{user.name}</p>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
              Mode Akses
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${roleBadgeClass}`}
            >
              {roleBadgeLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-3 overflow-y-auto" aria-label="Menu Utama">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-yellow-400 to-amber-400 text-slate-950 font-extrabold shadow-xs border border-amber-400/80'
                    : 'text-slate-600 hover:bg-amber-50/80 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? 'text-slate-950 shrink-0'
                          : 'text-amber-600 group-hover:text-amber-700 shrink-0'
                      }
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isActive
                          ? 'bg-slate-950/15 text-slate-950'
                          : 'bg-amber-100 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* AI Semantic Info Card */}
      <div className="p-3.5 border-t border-slate-100 shrink-0">
        <div className="rounded-xl bg-gradient-to-br from-yellow-50 via-amber-50/80 to-white border border-amber-200/80 p-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
            <Sparkles size={14} className="text-amber-600 shrink-0" />
            <span>Perpustakaan Digital UNCP</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            {role === 'kepala_perpustakaan' || role === 'super_admin'
              ? 'Persetujuan skripsi otomatis membangkitkan vektor embedding untuk pencarian semantik.'
              : 'Temukan referensi skripsi berdasarkan kemiripan makna & topik dengan AI Semantic Search.'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
