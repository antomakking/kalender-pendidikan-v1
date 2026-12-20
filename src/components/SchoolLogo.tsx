import { SEKOLAH } from '../config/sekolah.ts';

interface SchoolLogoProps {
  className?: string;
}

/** Logo resmi SMK Islam Terpadu Ibnul Qayyim (bintang delapan) di atas lingkaran putih agar terbaca di latar hijau. */
export function SchoolLogo({ className = 'w-10 h-10' }: SchoolLogoProps) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-md ring-2 ring-gold-400/80 ${className}`}>
      <img src={SEKOLAH.logo} alt={`Logo ${SEKOLAH.nama}`} className="h-full w-full object-contain" draggable={false} />
    </span>
  );
}
