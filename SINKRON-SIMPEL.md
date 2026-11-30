# Sinkron ke SIMPEL IQIS

Kalender ini otomatis disalin ke **Kalender Pendidikan SMKIT di SIMPEL IQIS** (simpel.iqis.sch.id). Reminder jurnal guru,
presensi otomatis, dan rekap hari efektif SMK di SIMPEL mengikuti kegiatan yang ada di sini.

## Cara kerjanya

1. Kepala Sekolah mengubah kalender (lewat Google AI Studio) → commit masuk ke GitHub → Vercel membangun ulang situs.
2. Setiap build menulis berkas **`kaldik-sinkron.json`** (https://kaldik.smk.iqis.sch.id/kaldik-sinkron.json), berisi
   kegiatan yang SAMA dengan yang tampil di situs.
3. SIMPEL membaca berkas itu tiap dua menit dan menyamakan kalendernya: kegiatan baru ditambah, yang berubah diperbarui,
   yang dihapus dari sini dicabut di SIMPEL.

Jadi **cukup ubah kalender di sini**. Kegiatan kalender SMKIT tidak bisa lagi diubah dari SIMPEL selama sinkron menyala.

## Bagian yang JANGAN dihapus atau diubah bentuknya

| Berkas | Isi |
|---|---|
| `vite.config.ts` — plugin `kaldikSinkronPlugin` | menulis `kaldik-sinkron.json` saat build |
| `src/sync/kaldikSinkron.ts` | bentuk berkas yang dibaca SIMPEL (`format`, `versi`, nama kunci) |
| `src/data/kegiatanResmi.ts` | daftar kegiatan resmi yang dipakai situs DAN berkas sinkron |

Menambah, mengubah, atau menghapus **kegiatan** di `src/data/seedEvents.ts` itu aman dan memang tujuannya. Yang memutus
sinkron adalah menghapus tiga bagian di atas atau mengganti nama kuncinya. Bila itu terjadi, SIMPEL **tidak** mengosongkan
kalendernya — ia berhenti menyalin, kalender SIMPEL tetap seperti terakhir kali, dan petugas IT dikabari.

## Bagaimana kegiatan diterjemahkan di SIMPEL

| Di sini | Di SIMPEL |
|---|---|
| kategori **Libur** (`holiday`) | hari libur (siswa; juga guru bila untuk semua kelas) |
| kategori **Asesmen** (`assessment`), ujian/sumatif/UKK, PKL, MPLS, Pesantren Ramadhan, Class Meeting | hari tidak efektif (KBM reguler tidak berjalan) untuk kelas sasarannya — guru tetap masuk |
| rapat, penerimaan rapor, OSIS, hari pertama masuk, penamatan | penanda saja (KBM tetap berjalan) |
| tanda rentang **KBM** (`kbm`) | belum dipakai — hari tanpa kegiatan dianggap hari KBM biasa |
| kelas sasaran (`targetClasses`, atau kelas yang terbaca dari judul/peserta) | Kelas 10 / 11 / 12 |

Jam kegiatan dan lokasi tidak disalin. Kegiatan tahun ajaran yang belum dibuat kalendernya di SIMPEL dilewati.

Pertanyaan atau sinkron berhenti: hubungi petugas IT SIMPEL (runbook `docs/ops/kaldik-sinkron-situs.md` di repo SIMPEL).
