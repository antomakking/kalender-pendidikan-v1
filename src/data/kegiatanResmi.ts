import type { AcademicEvent } from '../types.ts';
import { deduplicateEvents } from '../utils/calendarUtils.ts';
import { INITIAL_EVENTS } from './seedEvents.ts';

/**
 * Daftar kegiatan RESMI yang dilihat setiap pengunjung baru situs ini.
 *
 * Dipakai di dua tempat, supaya keduanya tidak pernah berbeda:
 * 1. `App.tsx` — isi awal kalender bagi pengunjung yang belum punya salinan di browser.
 * 2. `src/sync/kaldikSinkron.ts` — berkas `kaldik-sinkron.json` yang dibaca SIMPEL IQIS
 *    untuk menyalin kalender ini ke Kalender Pendidikan SIMPEL (lihat `SINKRON-SIMPEL.md`).
 *
 * Kegiatan P5 sengaja tidak ditampilkan; kegiatan kembar (judul, tanggal, jam, dan tahun ajaran sama) dibuang.
 */
export function bukanP5(e: AcademicEvent): boolean {
  return (
    !!e &&
    typeof e === 'object' &&
    typeof e.title === 'string' &&
    !e.title.toLowerCase().includes('p5') &&
    !(typeof e.description === 'string' && e.description.toLowerCase().includes('p5'))
  );
}

export function kegiatanResmi(): AcademicEvent[] {
  return deduplicateEvents(INITIAL_EVENTS.filter(bukanP5));
}
