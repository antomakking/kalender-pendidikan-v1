import { MapPin, Phone } from 'lucide-react';
import { SEKOLAH } from '../config/sekolah.ts';
import { SchoolLogo } from './SchoolLogo.tsx';

export function Footer() {
  return (
    <footer className="no-print relative mt-14 overflow-hidden bg-brand-950 text-brand-100">
      <div className="absolute inset-0 bg-star-pattern opacity-60" aria-hidden />
      <div className="h-1 bg-linear-to-r from-gold-500 via-gold-300 to-gold-500" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-4">
          <SchoolLogo className="h-14 w-14" />
          <div>
            <p className="text-base font-extrabold text-white">{SEKOLAH.nama}</p>
            <p className="text-xs text-brand-200/80">{SEKOLAH.yayasan}</p>
            <p className="mt-1 text-[11px] text-brand-200/60">
              NPSN {SEKOLAH.npsn} · {SEKOLAH.konsentrasi}
            </p>
          </div>
        </div>
        <div className="space-y-1.5 text-xs text-brand-200/80 md:max-w-sm md:text-right">
          <p className="flex items-start gap-2 md:justify-end">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
            <span>{SEKOLAH.alamat}</span>
          </p>
          <p className="flex items-center gap-2 md:justify-end">
            <Phone className="h-3.5 w-3.5 shrink-0 text-gold-400" />
            <span>{SEKOLAH.telepon}</span>
          </p>
        </div>
      </div>
      <div className="relative border-t border-white/10 py-3 text-center text-[11px] text-brand-200/60">
        © {new Date().getFullYear()} {SEKOLAH.namaPendek} {SEKOLAH.kota}
      </div>
    </footer>
  );
}
