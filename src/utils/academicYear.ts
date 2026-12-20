import type { AcademicEvent } from '../types.ts';

/** Tahun ajaran dimulai Juli: Juli–Desember 2026 dan Januari–Juni 2027 sama-sama "2026/2027". */
export function academicYearOf(date: Date): string {
  const year = date.getFullYear();
  return date.getMonth() >= 6 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
}

/** Tahun awal tahun ajaran, misalnya 2026 untuk "2026/2027". */
export function academicStartYear(academicYear: string): number {
  return parseInt(academicYear.split('/')[0], 10) || new Date().getFullYear();
}

/** Apakah kegiatan termasuk tahun ajaran tertentu (pakai label tahun ajaran kegiatan bila ada). */
export function isInAcademicYear(event: AcademicEvent, academicYear: string): boolean {
  if (event.academicYear) return event.academicYear === academicYear;
  const start = academicStartYear(academicYear);
  return event.startDate >= `${start}-07-01` && event.startDate <= `${start + 1}-06-30`;
}
