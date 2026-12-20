import React, { useMemo } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Info,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { AcademicEvent, SemesterFilter } from '../types.ts';
import {
  CATEGORIES_CONFIG,
  deduplicateEvents,
  formatDateRange,
  formatDateToISO,
  getRelativeTimeStatus,
} from '../utils/calendarUtils.ts';
import { EmptyState } from './EmptyState.tsx';

interface UpcomingSidebarProps {
  events: AcademicEvent[];
  todayStr: string;
  academicYear?: string;
  semester?: SemesterFilter;
  onSelectEvent: (event: AcademicEvent) => void;
}

export const UpcomingSidebar: React.FC<UpcomingSidebarProps> = ({
  events,
  todayStr,
  academicYear,
  semester,
  onSelectEvent,
}) => {
  // Filter events based on active semester and academic year
  const filteredContextEvents = useMemo(() => {
    return events.filter((e) => {
      const matchYear = !academicYear || e.academicYear === academicYear;
      const matchSem = !semester || semester === 'all' || e.semester === semester;
      return matchYear && matchSem;
    });
  }, [events, academicYear, semester]);

  // Real Data Section 1: Agenda Pembelajaran & Ujian (KBM, Asesmen, Sumatif, Ujian, dsb.)
  const learningAndExamEvents = useMemo(() => {
    return filteredContextEvents
      .filter(
        (e) =>
          e.category === 'kbm' ||
          e.category === 'assessment' ||
          e.category === 'academic' ||
          (e.title || '').toLowerCase().includes('kbm') ||
          (e.title || '').toLowerCase().includes('ujian') ||
          (e.title || '').toLowerCase().includes('sumatif') ||
          (e.title || '').toLowerCase().includes('assesmen')
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [filteredContextEvents]);

  // Real Data Section 2: Registrasi & Administrasi / Kesiswaan & Kegiatan Sekolah
  const registrationAndAdminEvents = useMemo(() => {
    return filteredContextEvents
      .filter(
        (e) =>
          e.category === 'student' ||
          e.category === 'school' ||
          e.category === 'teacher' ||
          (e.title || '').toLowerCase().includes('registrasi') ||
          (e.title || '').toLowerCase().includes('daftar ulang') ||
          (e.title || '').toLowerCase().includes('administrasi')
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [filteredContextEvents]);

  // Dynamic Upcoming Events (next 45 days or ongoing today)
  const upcomingList = useMemo(() => {
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const today = new Date(ty, tm - 1, td);
    const limitDate = new Date(today.getTime() + 45 * 24 * 60 * 60 * 1000);
    const limitStr = formatDateToISO(limitDate);

    return deduplicateEvents(
      filteredContextEvents
        .filter((e) => {
          const isOngoing = e.startDate <= todayStr && e.endDate >= todayStr;
          const isUpcomingSoon = e.startDate >= todayStr && e.startDate <= limitStr;
          return isOngoing || isUpcomingSoon;
        })
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
    );
  }, [filteredContextEvents, todayStr]);

  return (
    <aside className="space-y-5" id="agenda-mendatang">
      {/* Official Poster-Style Academic Agenda Highlights (Real Data from Calendar) */}
      <div className="space-y-4 rounded-3xl border border-gold-300/70 bg-linear-to-b from-gold-200/40 to-white p-4 shadow-sm dark:border-amber-800/80 dark:from-amber-950/30 dark:to-slate-900">
        {/* Section 1: Agenda Pembelajaran & Ujian (Data Real) */}
        <div className="space-y-2">
          <div className="bg-brand-900 dark:bg-emerald-950 text-white px-3 py-1.5 rounded-full flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-gold-400" />
              <h4 className="font-black text-xs uppercase tracking-wide">
                Agenda Pembelajaran & Ujian
              </h4>
            </div>
            <span className="text-[10px] bg-gold-400 text-brand-900 font-extrabold px-1.5 py-0.2 rounded-full">
              {learningAndExamEvents.length}
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-800 dark:text-slate-200 pl-1 font-medium max-h-56 overflow-y-auto pr-1">
            {learningAndExamEvents.length === 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic py-1">
                Tidak ada agenda pembelajaran/ujian pada filter ini.
              </p>
            ) : (
              learningAndExamEvents.map((evt) => (
                <div
                  key={evt.id}
                  onClick={() => onSelectEvent(evt)}
                  className="flex items-start gap-1.5 p-1 rounded-md hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition-colors cursor-pointer group"
                  title={`Klik untuk melihat rincian: ${evt.title}`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-900 dark:text-emerald-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span className="leading-snug">
                    <strong className="text-slate-900 dark:text-slate-100 group-hover:text-brand-900 dark:group-hover:text-emerald-300 transition-colors">
                      {evt.title}:
                    </strong>{' '}
                    <span className="text-slate-700 dark:text-slate-300 font-normal">
                      {formatDateRange(evt.startDate, evt.endDate)}
                    </span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section 2: Jadwal Kesiswaan, OSIS & PKL (Data Real) */}
        <div className="space-y-2 pt-2 border-t border-amber-200 dark:border-amber-800/60">
          <div className="bg-brand-900 dark:bg-emerald-950 text-white px-3 py-1.5 rounded-full flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-gold-400" />
              <h4 className="font-black text-xs uppercase tracking-wide">
                Kesiswaan, OSIS & PKL
              </h4>
            </div>
            <span className="text-[10px] bg-gold-400 text-brand-900 font-extrabold px-1.5 py-0.2 rounded-full">
              {registrationAndAdminEvents.length}
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-800 dark:text-slate-200 pl-1 font-medium max-h-52 overflow-y-auto pr-1">
            {registrationAndAdminEvents.length === 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic py-1">
                Tidak ada agenda kesiswaan/PKL pada filter ini.
              </p>
            ) : (
              registrationAndAdminEvents.map((evt) => (
                <div
                  key={evt.id}
                  onClick={() => onSelectEvent(evt)}
                  className="flex items-start gap-1.5 p-1 rounded-md hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition-colors cursor-pointer group"
                  title={`Klik untuk melihat rincian: ${evt.title}`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-900 dark:text-emerald-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span className="leading-snug">
                    <strong className="text-slate-900 dark:text-slate-100 group-hover:text-brand-900 dark:group-hover:text-emerald-300 transition-colors">
                      {evt.title}:
                    </strong>{' '}
                    <span className="text-slate-700 dark:text-slate-300 font-normal">
                      {formatDateRange(evt.startDate, evt.endDate)}
                    </span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Dynamic Events Box */}
      <div className="bg-white dark:bg-slate-900 border-2 border-brand-900/20 dark:border-emerald-800/50 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-brand-900 dark:bg-emerald-900 text-white flex items-center justify-center font-bold">
              <Bell className="w-3.5 h-3.5 text-gold-400" />
            </div>
            <h3 className="font-black text-slate-900 dark:text-slate-100 text-sm">Agenda Mendatang</h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
            {upcomingList.length} Kegiatan
          </span>
        </div>

        {upcomingList.length === 0 ? (
          <div className="pt-2">
            <EmptyState
              type="upcoming"
              compact={true}
              title="Jadwal Mendatang Masih Lengang"
              description="Tidak ada agenda khusus dalam waktu dekat. Santri dan ustadz fokus pada KBM reguler."
            />
          </div>
        ) : (
          <div className="mt-3.5 space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {upcomingList.map((evt) => {
              const cat = CATEGORIES_CONFIG[evt.category] || CATEGORIES_CONFIG.academic;
              const rel = getRelativeTimeStatus(evt, todayStr);

              return (
                <div
                  key={evt.id}
                  onClick={() => onSelectEvent(evt)}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-900 dark:hover:border-emerald-500 transition-all bg-slate-50/70 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 cursor-pointer group space-y-1.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${rel.badgeClass}`}>
                      {rel.label}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-2xs ${cat.bgSolid}`}>
                      {cat.shortLabel}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs leading-snug line-clamp-2 group-hover:text-brand-900 dark:group-hover:text-emerald-300 transition-colors">
                    {evt.title}
                  </h4>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    <span>{formatDateRange(evt.startDate, evt.endDate)}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Institution Info Card */}
      <div className="bg-brand-900 dark:bg-emerald-950 text-white rounded-2xl p-4 border-b-4 border-gold-400 dark:border-emerald-500 shadow-xs space-y-2 text-xs">
        <div className="flex items-center gap-2 font-black text-white text-sm">
          <Info className="w-4 h-4 text-gold-400 shrink-0" />
          <span>SMK IT Ibnul Qayyim Makassar</span>
        </div>
        <p className="text-[11px] text-blue-100 leading-relaxed">
          Hafizh Qur'an Jago Komputer. Mencetak generasi Muslim yang Berakhlak Mulia, Hafizh Quran dan Terampil IT.
        </p>
        <div className="text-[10px] font-bold text-gold-400 pt-1 border-t border-white/10 uppercase tracking-wide">
          Kompetensi: Rekayasa Perangkat Lunak (RPL) & Bisnis Digital (BD)
        </div>
      </div>
    </aside>
  );
};
