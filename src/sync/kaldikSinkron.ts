import type { AcademicEvent, ClassLevel } from '../types.ts';
import { getEventClasses, isDateInRange } from '../utils/calendarUtils.ts';

/**
 * Berkas data mesin `kaldik-sinkron.json` — jembatan kalender ini ke SIMPEL IQIS.
 *
 * SIMPEL membaca berkas ini dari https://kaldik.smk.iqis.sch.id/kaldik-sinkron.json beberapa menit sekali dan
 * menyamakan Kalender Pendidikan SMKIT di SIMPEL dengan isinya: kegiatan baru ditambahkan, yang berubah diperbarui,
 * yang dihapus dari situs ini dicabut. Reminder jurnal dan presensi otomatis SMK mengikuti hasilnya.
 *
 * Berkas ini DIBANGUN OTOMATIS saat `vite build` (plugin `kaldikSinkron` di `vite.config.ts`) dari daftar kegiatan
 * yang SAMA dengan yang ditampilkan situs (`kegiatanResmi()`), memakai fungsi tampilan situs sendiri:
 * - `kelas`        = hasil `getEventClasses()` (kelas yang tampil di filter kelas situs);
 * - `tanggalAktif` = tanggal yang lolos `isDateInRange()` (tanggal tempat kegiatan tampil di kalender).
 * Jadi tidak ada aturan kedua yang bisa berbeda dari tampilan.
 *
 * ⚠️ Mengubah BENTUK berkas ini (nama kunci, arti nilai) memutus sinkron: SIMPEL menolak berkas yang tak dikenalnya
 * dan berhenti menyalin sampai bentuknya dibetulkan. Menambah atau mengubah KEGIATAN tidak perlu menyentuh berkas ini.
 */

export const FORMAT_SINKRON = 'simpel-iqis/kaldik-sinkron';
export const VERSI_SINKRON = 1;

export interface KegiatanSinkron {
  id: string;
  judul: string;
  kategori: string;
  tahunAjaran: string;
  semester: string;
  mulai: string;
  selesai: string;
  kelas: ClassLevel[];
  liburResmi: boolean;
  tanggalAktif: string[];
  keterangan: string;
  peserta: string;
}

export interface DataSinkron {
  format: string;
  versi: number;
  satpen: string;
  sumber: string;
  commit: string | null;
  tahunAjaran: string[];
  kegiatan: KegiatanSinkron[];
}

/** Semua tanggal `Y-m-d` dari `mulai` sampai `selesai` (inklusif), dihitung di UTC supaya tak bergeser zona waktu. */
function rentangTanggal(mulai: string, selesai: string): string[] {
  const hasil: string[] = [];
  const [y1, m1, d1] = mulai.split('-').map(Number);
  const [y2, m2, d2] = selesai.split('-').map(Number);
  const akhir = Date.UTC(y2, m2 - 1, d2);

  for (let t = Date.UTC(y1, m1 - 1, d1); t <= akhir && hasil.length <= 400; t += 86_400_000) {
    hasil.push(new Date(t).toISOString().slice(0, 10));
  }

  return hasil;
}

function kegiatanSinkron(e: AcademicEvent): KegiatanSinkron {
  const mulai = e.startDate;
  const selesai = e.endDate || e.startDate;

  return {
    id: String(e.id),
    judul: String(e.title ?? '').trim(),
    kategori: String(e.category ?? ''),
    tahunAjaran: String(e.academicYear ?? ''),
    semester: String(e.semester ?? ''),
    mulai,
    selesai,
    kelas: getEventClasses(e),
    liburResmi: e.isOfficialHoliday === true,
    tanggalAktif: rentangTanggal(mulai, selesai).filter((d) => isDateInRange(d, mulai, selesai, e)),
    keterangan: String(e.description ?? '').trim(),
    peserta: String(e.audience ?? '').trim(),
  };
}

export function bangunDataSinkron(events: AcademicEvent[], commit: string | null = null): DataSinkron {
  const kegiatan = events
    .filter((e) => e && typeof e.id === 'string' && typeof e.startDate === 'string')
    .map(kegiatanSinkron)
    .sort((a, b) => (a.mulai === b.mulai ? a.id.localeCompare(b.id) : a.mulai.localeCompare(b.mulai)));

  return {
    format: FORMAT_SINKRON,
    versi: VERSI_SINKRON,
    satpen: 'SMKIT',
    sumber: 'https://kaldik.smk.iqis.sch.id/',
    commit,
    tahunAjaran: Array.from(new Set(kegiatan.map((k) => k.tahunAjaran))).filter((t) => t !== '').sort(),
    kegiatan,
  };
}
