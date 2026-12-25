import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCheck,
  Home,
  Info,
  LayoutGrid,
  MapPin,
  PlusCircle,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { AppPage, CitizenNotification } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  user: FirebaseUser | null;
  notifications: CitizenNotification[];
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
  onOpenReportById: (id: string) => void;
  pushPermission: NotificationPermission | 'unsupported';
  onRequestPushPermission: () => void;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string }> = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'peta', label: 'Peta & AI' },
  { id: 'unit', label: 'Unit Reaksi' },
  { id: 'layanan', label: 'Layanan' },
  { id: 'analitik', label: 'Analitik' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'lapor', label: 'Lapor Cepat' },
];

export function Header({
  activePage,
  onNavigate,
  searchQuery,
  onSearchChange,
  user,
  notifications,
  onMarkAllRead,
  onMarkOneRead,
  onOpenReportById,
  pushPermission,
  onRequestPushPermission,
}: HeaderProps) {
  const [bellOpen, setBellOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header className="bg-[#0070C0] text-white shadow-md sticky top-0 z-40">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-3 pb-0">
          {/* Top Row: Brand — Pill Search — Profile & Bell */}
          <div className="flex items-center justify-between gap-4 sm:gap-8">
            <BrandLogo onClick={() => onNavigate('beranda')} />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (activePage !== 'beranda' && activePage !== 'layanan' && activePage !== 'peta') {
                  onNavigate('beranda');
                }
              }}
              className="hidden sm:flex flex-1 max-w-2xl relative"
            >
              <Search className="w-4 h-4 text-[#0070C0] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Mau cari layanan atau laporan apa di CahayaCity?"
                aria-label="Cari layanan atau laporan"
                className="w-full h-10 pl-11 pr-10 rounded-full bg-white text-slate-900 placeholder:text-[#0070C0]/70 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  aria-label="Hapus pencarian"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </form>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('akun')}
                aria-label="Akun CahayaCity"
                className={`w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer ${
                  activePage === 'akun'
                    ? 'border-[#FFD400] bg-[#FFD400] text-[#004F8C]'
                    : 'border-white/75 text-white hover:border-[#FFD400] hover:text-[#FFD400]'
                }`}
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profil'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </button>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setBellOpen((prev) => !prev)}
                  aria-label="Notifikasi Real-Time"
                  className={`relative w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer ${
                    bellOpen
                      ? 'border-[#FFD400] bg-[#FFD400] text-[#004F8C]'
                      : 'border-white/75 text-white hover:border-[#FFD400] hover:text-[#FFD400]'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFD400] text-[#004F8C] text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                    <div className="px-4 py-3 bg-[#0070C0] text-white flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">Notifikasi Real-Time</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="text-xs font-semibold text-[#FFD400] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Tandai dibaca
                        </button>
                      )}
                    </div>

                    {pushPermission === 'default' && (
                      <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-100 flex items-center justify-between gap-2">
                        <span className="text-xs text-amber-900 font-medium">
                          Aktifkan notifikasi push perangkat untuk alert darurat 24/7.
                        </span>
                        <button
                          type="button"
                          onClick={onRequestPushPermission}
                          className="px-2.5 py-1 rounded-lg bg-[#0070C0] text-white text-xs font-semibold shrink-0 cursor-pointer hover:bg-[#005B9E]"
                        >
                          Aktifkan
                        </button>
                      </div>
                    )}

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500">
                          {user
                            ? 'Belum ada notifikasi baru.'
                            : 'Masuk dengan akun Google untuk menerima notifikasi status laporan real-time.'}
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => {
                              if (!notif.read) onMarkOneRead(notif.id);
                              if (notif.reportId) onOpenReportById(notif.reportId);
                              setBellOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer ${
                              notif.read ? 'bg-white' : 'bg-sky-50/70'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-0.5">
                              <span
                                className={`text-xs font-bold ${
                                  notif.type === 'emergency'
                                    ? 'text-red-700'
                                    : notif.type === 'success'
                                    ? 'text-emerald-700'
                                    : notif.type === 'warning'
                                    ? 'text-amber-700'
                                    : 'text-[#0070C0]'
                                }`}
                              >
                                {notif.title}
                              </span>
                              <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                                {notif.createdAtMs
                                  ? new Date(notif.createdAtMs).toLocaleTimeString('id-ID', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })
                                  : ''}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 line-clamp-2">{notif.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="sm:hidden mt-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#0070C0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari layanan atau laporan..."
                className="w-full h-9 pl-10 pr-4 rounded-full bg-white text-slate-900 placeholder:text-[#0070C0]/70 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
              />
            </div>
          </div>

          {/* Sub-navigation bar matching santosuruh.co.id yellow active underline */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center justify-center gap-7 mt-3 border-t border-white/15 pt-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-2.5 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'text-[#FFD400]' : 'text-white/95 hover:text-[#FFD400]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="block h-[3px] w-full bg-[#FFD400] rounded-t-sm absolute bottom-0 left-0" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Compact mobile bottom navigation (stays well under 15% mobile height) */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0070C0] border-t border-white/20 text-white"
      >
        <div className="grid grid-cols-5 h-14">
          {[
            { id: 'beranda' as AppPage, label: 'Beranda', Icon: Home },
            { id: 'peta' as AppPage, label: 'Peta AI', Icon: MapPin },
            { id: 'lapor' as AppPage, label: 'Lapor', Icon: PlusCircle },
            { id: 'layanan' as AppPage, label: 'Layanan', Icon: LayoutGrid },
            { id: 'analitik' as AppPage, label: 'Analitik', Icon: BarChart3 },
          ].map(({ id, label, Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
                  active ? 'text-[#FFD400]' : 'text-white/85'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quick secondary drawer links hidden on desktop, accessible on tablet/mobile via Tentang/Unit */}
      <div className="md:hidden bg-[#005B9E] text-white/95 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 flex items-center gap-4 overflow-x-auto no-scrollbar py-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onNavigate('unit')}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'unit' ? 'text-[#FFD400]' : ''
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Unit Reaksi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tentang')}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'tentang' ? 'text-[#FFD400]' : ''
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            Kebijakan & SLA
          </button>
          <button
            type="button"
            onClick={() => onNavigate('akun')}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'akun' ? 'text-[#FFD400]' : ''
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Akun Warga
          </button>
        </div>
      </div>
    </>
  );
}
