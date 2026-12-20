import { useMemo, type ReactNode } from 'react';
import { BookOpenCheck, CalendarCheck2, CalendarClock, CalendarHeart, Clock, Sparkles } from 'lucide-react';
import { SEKOLAH } from '../config/sekolah.ts';
import { AcademicEvent, SemesterFilter } from '../types.ts';
import { calculateAcademicStats, formatIndonesianDate } from '../utils/calendarUtils.ts';

interface StatsBannerProps {
  events: AcademicEvent[];
  academicYear: string;
  semester: SemesterFilter;
  todayStr: string;
  currentYear?: number;
  currentMonth?: number;
}

interface StatCardProps {
  icon: ReactNode;
  accent: string;
  label: string;
  value: number;
  unit: string;
  note: string;
  badge?: string;
  className?: string;
}

function StatCard({ icon, accent, label, value, unit, note, badge, className = '' }: StatCardProps) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</span>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white ${accent}`}>{icon}</span>
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">{value}</span>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{unit}</span>
        {badge && (
          <span className="ml-auto rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400" title={note}>
        {note}
      </p>
    </div>
  );
}

export function StatsBanner({ events, academicYear, semester, todayStr, currentYear, currentMonth }: StatsBannerProps) {
  const stats = useMemo(
    () => calculateAcademicStats(events, semester, academicYear, todayStr, currentYear, currentMonth),
    [events, semester, academicYear, todayStr, currentYear, currentMonth],
  );
  const semesterLabel = semester === 'all' ? 'Ganjil & Genap' : `Semester ${semester === 'ganjil' ? 'Ganjil' : 'Genap'}`;
  const nextEvent = stats.upcoming14DaysEvents[0]?.title;

  return (
    <section className="space-y-4">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand-950 via-brand-900 to-brand-700 p-5 text-white shadow-xl shadow-brand-950/15 sm:p-8 dark:from-slate-900 dark:via-brand-950 dark:to-slate-900">
        <div className="absolute inset-0 bg-star-pattern" aria-hidden />
        <img
          src={SEKOLAH.logo}
          alt=""
          aria-hidden
          className="pointer-events-none absolute -right-10 -bottom-14 w-56 rotate-12 opacity-[0.08] brightness-0 invert sm:-right-6 sm:w-80"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-300">
              <Sparkles className="h-3.5 w-3.5" />
              Tahun Ajaran {academicYear}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Kalender Pendidikan <span className="text-gold-400">{semesterLabel}</span>
            </h1>
            <p className="mt-2 text-sm text-brand-100/85">
              Berlaku untuk seluruh tingkat kelas dan konsentrasi keahlian {SEKOLAH.namaPendek}. Hari libur mengikuti SKB
              libur nasional dan keputusan yayasan.
            </p>
          </div>
          <div className="inline-flex items-center gap-2.5 self-start rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm lg:self-auto">
            <Clock className="h-5 w-5 text-gold-400" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-brand-100/70">Hari ini</div>
              <div className="text-sm font-bold">{formatIndonesianDate(todayStr, { withDayName: true })}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan angka */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatCard
          className="col-span-2 lg:col-span-1"
          icon={<CalendarCheck2 className="h-4 w-4" />}
          accent="bg-brand-600"
          label={`HEB ${stats.runningMonthName} ${stats.runningYear}`}
          value={stats.runningMonthEffectiveSchoolDays}
          unit="hari"
          badge="Bulan ini"
          note={`${stats.runningMonthTotalWeekdays} hari kerja, ${stats.runningMonthHolidayDays} libur`}
        />
        <StatCard
          icon={<BookOpenCheck className="h-4 w-4" />}
          accent="bg-brand-800"
          label={semester === 'all' ? 'HEB 1 Tahun' : `HEB ${semesterLabel}`}
          value={stats.effectiveSchoolDays}
          unit="hari"
          note={`Dari ${stats.totalWeekdays} hari aktif kalender`}
        />
        <StatCard
          icon={<Sparkles className="h-4 w-4" />}
          accent="bg-gold-500"
          label="Total Agenda"
          value={stats.totalEventsCount}
          unit="kegiatan"
          note={`${stats.academicEventsCount} KBM & ujian pokok`}
        />
        <StatCard
          icon={<CalendarClock className="h-4 w-4" />}
          accent="bg-sky-600"
          label="14 Hari ke Depan"
          value={stats.upcoming14DaysCount}
          unit="agenda"
          note={nextEvent ? `Berikutnya: ${nextEvent}` : 'Tidak ada agenda'}
        />
        <StatCard
          icon={<CalendarHeart className="h-4 w-4" />}
          accent="bg-rose-600"
          label="Hari Libur"
          value={stats.holidayEventsCount}
          unit="agenda"
          note={`${stats.totalHolidayDaysInSemester} hari libur terdata`}
        />
      </div>
    </section>
  );
}
