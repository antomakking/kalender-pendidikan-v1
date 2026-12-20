import { useEffect, useRef, useState } from 'react';
import { Bell, Download, Moon, MoreVertical, Printer, Sun } from 'lucide-react';
import { SEKOLAH } from '../config/sekolah.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { SchoolLogo } from './SchoolLogo.tsx';

interface HeaderProps {
  academicYear: string;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenPrint: () => void;
  onExportICal: () => void;
  onOpenNotificationModal: () => void;
  tomorrowEventsCount: number;
}

const iconButton =
  'relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer';
const ghostButton =
  'inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20 whitespace-nowrap cursor-pointer';
const menuItem =
  'flex w-full items-center gap-3 rounded-xl p-2.5 text-left font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800';

export function Header({
  academicYear,
  isDarkMode,
  onToggleDarkMode,
  onOpenPrint,
  onExportICal,
  onOpenNotificationModal,
  tomorrowEventsCount,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Tutup menu HP saat mengetuk di luar menu.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const runAndClose = (action: () => void) => () => {
    setIsMenuOpen(false);
    action();
  };

  const notificationButton = (
    <button
      onClick={onOpenNotificationModal}
      className={iconButton}
      title={tomorrowEventsCount > 0 ? `${tomorrowEventsCount} agenda besok` : 'Pengingat agenda H-1'}
      aria-label="Pengingat agenda"
    >
      <Bell className="h-4 w-4" />
      {tomorrowEventsCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-gold-400 px-1 text-[10px] font-black text-brand-950 ring-2 ring-brand-900">
          {tomorrowEventsCount}
        </span>
      )}
    </button>
  );

  return (
    <header className="sticky top-0 z-30 w-full overflow-visible bg-linear-to-r from-brand-950 via-brand-900 to-brand-800 text-white shadow-lg shadow-brand-950/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
      <div className="pointer-events-none absolute inset-0 bg-star-pattern" aria-hidden />
      <div className="relative mx-auto flex h-16 w-full max-w-7xl min-w-0 items-center justify-between gap-3 px-3 sm:h-18 sm:px-6 lg:px-8">
        {/* Identitas sekolah */}
        <a href="#kalender" className="flex min-w-0 flex-1 items-center gap-3">
          <SchoolLogo className="h-10 w-10 sm:h-12 sm:w-12" />
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-sm font-extrabold tracking-tight sm:text-lg">Kalender Pendidikan</span>
              <span className="hidden shrink-0 rounded-md bg-gold-400 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-brand-950 sm:inline-block">
                TA {academicYear}
              </span>
            </div>
            <p className="truncate text-[11px] font-medium text-brand-100/80 sm:text-xs">
              {SEKOLAH.nama} {SEKOLAH.kota}
            </p>
          </div>
        </a>

        {/* Laptop: semua tombol terlihat */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {notificationButton}
          <button
            onClick={onToggleDarkMode}
            className={iconButton}
            title={isDarkMode ? 'Mode terang' : 'Tema gelap'}
            aria-label="Ganti tema"
          >
            {isDarkMode ? <Sun className="h-4 w-4 text-gold-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={onExportICal} className={ghostButton} title="Ekspor agenda ke Google Calendar / berkas .ics">
            <Download className="h-4 w-4 text-gold-400" />
            Ekspor .ics
          </button>
          <PWAInstallButton />
          <button
            onClick={onOpenPrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gold-400 px-3.5 py-2 text-xs font-extrabold text-brand-950 shadow-md shadow-gold-500/20 transition-colors hover:bg-gold-300 cursor-pointer"
            title="Cetak kalender resmi / simpan sebagai PDF"
          >
            <Printer className="h-4 w-4 stroke-[2.5]" />
            Cetak PDF
          </button>
        </div>

        {/* HP & tablet: tombol utama + menu */}
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden" ref={menuRef}>
          {notificationButton}
          <button
            onClick={onOpenPrint}
            className="inline-flex h-9 items-center gap-1 rounded-xl bg-gold-400 px-2.5 text-xs font-extrabold text-brand-950 transition-transform active:scale-95 cursor-pointer"
            title="Cetak PDF"
          >
            <Printer className="h-3.5 w-3.5 stroke-[2.5]" />
            <span className="hidden min-[380px]:inline">Cetak</span>
          </button>
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen((open) => !open)}
              className={`${iconButton} ${isMenuOpen ? 'bg-white/25 text-gold-400' : ''}`}
              aria-label="Menu lainnya"
              aria-expanded={isMenuOpen}
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-60 space-y-1 rounded-2xl border border-slate-200 bg-white p-2 text-xs text-slate-800 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                <button onClick={runAndClose(onToggleDarkMode)} className={menuItem}>
                  {isDarkMode ? <Sun className="h-4 w-4 text-gold-500" /> : <Moon className="h-4 w-4 text-brand-600" />}
                  {isDarkMode ? 'Mode terang' : 'Tema gelap'}
                </button>
                <button onClick={runAndClose(onExportICal)} className={menuItem}>
                  <Download className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                  Ekspor .ics (Google Calendar)
                </button>
                <div className="px-1 pt-1">
                  <PWAInstallButton />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="relative h-1 bg-linear-to-r from-gold-500 via-gold-300 to-gold-500" />
    </header>
  );
}
