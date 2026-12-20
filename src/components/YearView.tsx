import React from 'react';
import { motion } from 'motion/react';
import { Flag } from 'lucide-react';
import { AcademicEvent, EventCategory } from '../types.ts';
import {
  CATEGORIES_CONFIG,
  formatDateToISO,
  formatIndonesianDate,
  getEventClasses,
  getEventsForDate,
  isKBMDay,
  MONTH_NAMES_ID,
} from '../utils/calendarUtils.ts';
import { HighlightText } from './HighlightText.tsx';

interface YearViewProps {
  academicYear: string;
  events: AcademicEvent[];
  todayStr: string;
  searchQuery?: string;
  /** `date` = tanggal yang diklik, agar rincian menampilkan agenda tanggal itu. */
  onSelectEvent: (event: AcademicEvent, date?: string) => void;
  onSelectDate?: (dateStr: string, category?: EventCategory) => void;
  onJumpToMonth: (year: number, month: number) => void;
}

export interface EventColorStyle {
  hexColor: string;
  bgSolid: string;
  dotColor: string;
  badgeBg: string;
  textColor: string;
  cellTint: string;
}

export const DISTINCT_EVENT_COLORS: EventColorStyle[] = [
  {
    hexColor: '#ffcc00',
    bgSolid: 'bg-gold-400 text-slate-950 font-bold hover:bg-gold-500',
    dotColor: 'bg-gold-400',
    badgeBg: 'bg-amber-100 text-amber-950 border border-amber-300',
    textColor: 'text-slate-950',
    cellTint: 'bg-amber-100 border-amber-300 text-slate-900',
  },
  {
    hexColor: '#0284c7',
    bgSolid: 'bg-sky-600 text-white font-bold hover:bg-sky-700',
    dotColor: 'bg-sky-600',
    badgeBg: 'bg-sky-100 text-sky-900 border border-sky-300',
    textColor: 'text-white',
    cellTint: 'bg-sky-100 border-sky-300 text-sky-950',
  },
  {
    hexColor: '#15803d',
    bgSolid: 'bg-green-700 text-white font-bold hover:bg-green-800',
    dotColor: 'bg-green-700',
    badgeBg: 'bg-emerald-100 text-emerald-950 border border-emerald-300',
    textColor: 'text-white',
    cellTint: 'bg-emerald-100 border-emerald-300 text-emerald-950',
  },
  {
    hexColor: '#7c3aed',
    bgSolid: 'bg-violet-600 text-white font-bold hover:bg-violet-700',
    dotColor: 'bg-violet-600',
    badgeBg: 'bg-purple-100 text-purple-950 border border-purple-300',
    textColor: 'text-white',
    cellTint: 'bg-purple-100 border-purple-300 text-purple-950',
  },
  {
    hexColor: '#ea580c',
    bgSolid: 'bg-orange-600 text-white font-bold hover:bg-orange-700',
    dotColor: 'bg-orange-600',
    badgeBg: 'bg-orange-100 text-orange-950 border border-orange-300',
    textColor: 'text-white',
    cellTint: 'bg-orange-100 border-orange-300 text-orange-950',
  },
  {
    hexColor: '#0d9488',
    bgSolid: 'bg-teal-600 text-white font-bold hover:bg-teal-700',
    dotColor: 'bg-teal-600',
    badgeBg: 'bg-teal-100 text-teal-950 border border-teal-300',
    textColor: 'text-white',
    cellTint: 'bg-teal-100 border-teal-300 text-teal-950',
  },
  {
    hexColor: '#db2777',
    bgSolid: 'bg-pink-600 text-white font-bold hover:bg-pink-700',
    dotColor: 'bg-pink-600',
    badgeBg: 'bg-pink-100 text-pink-950 border border-pink-300',
    textColor: 'text-white',
    cellTint: 'bg-pink-100 border-pink-300 text-pink-950',
  },
  {
    hexColor: '#4f46e5',
    bgSolid: 'bg-indigo-600 text-white font-bold hover:bg-indigo-700',
    dotColor: 'bg-indigo-600',
    badgeBg: 'bg-indigo-100 text-indigo-950 border border-indigo-300',
    textColor: 'text-white',
    cellTint: 'bg-indigo-100 border-indigo-300 text-indigo-950',
  },
];

export const HOLIDAY_COLOR_STYLE: EventColorStyle = {
  hexColor: '#dc2626',
  bgSolid: 'bg-red-600 text-white font-bold hover:bg-red-700',
  dotColor: 'bg-red-600',
  badgeBg: 'bg-rose-100 text-rose-800 border border-rose-300',
  textColor: 'text-white',
  cellTint: 'bg-rose-100 border-rose-300 text-rose-900',
};

/**
 * Assigns a distinct color style to each event within a specific month
 */
function getEventColorInMonth(
  event: AcademicEvent,
  monthEvents: AcademicEvent[]
): EventColorStyle {
  if (event.category === 'holiday') {
    return HOLIDAY_COLOR_STYLE;
  }

  const nonHolidays = monthEvents.filter((e) => e.category !== 'holiday');
  const index = nonHolidays.findIndex((e) => e.id === event.id);
  if (index === -1) {
    return DISTINCT_EVENT_COLORS[0];
  }

  return DISTINCT_EVENT_COLORS[index % DISTINCT_EVENT_COLORS.length];
}

function getYearMultiEventGradient(
  dayEvents: AcademicEvent[],
  monthEvents: AcademicEvent[],
  angle: string = '135deg'
): string | undefined {
  if (!dayEvents || dayEvents.length === 0) return undefined;

  const hexColors = Array.from(
    new Set(dayEvents.map((evt) => getEventColorInMonth(evt, monthEvents).hexColor))
  );

  if (hexColors.length === 0) return undefined;
  if (hexColors.length === 1) {
    return hexColors[0];
  }

  return `linear-gradient(${angle}, ${hexColors.join(', ')})`;
}

export const YearView: React.FC<YearViewProps> = ({
  academicYear,
  events,
  todayStr,
  searchQuery,
  onSelectEvent,
  onSelectDate,
  onJumpToMonth,
}) => {
  // Compute the 12 months dynamically for the selected Academic Year (July Year 1 to June Year 2)
  const [startYearStr, endYearStr] = academicYear.split('/');
  const startYear = parseInt(startYearStr, 10) || 2025;
  const endYear = parseInt(endYearStr, 10) || startYear + 1;

  const academicMonths = [
    { year: startYear, month: 6, label: `Juli ${startYear}`, semester: 'Ganjil' },
    { year: startYear, month: 7, label: `Agustus ${startYear}`, semester: 'Ganjil' },
    { year: startYear, month: 8, label: `September ${startYear}`, semester: 'Ganjil' },
    { year: startYear, month: 9, label: `Oktober ${startYear}`, semester: 'Ganjil' },
    { year: startYear, month: 10, label: `November ${startYear}`, semester: 'Ganjil' },
    { year: startYear, month: 11, label: `Desember ${startYear}`, semester: 'Ganjil' },
    { year: endYear, month: 0, label: `Januari ${endYear}`, semester: 'Genap' },
    { year: endYear, month: 1, label: `Februari ${endYear}`, semester: 'Genap' },
    { year: endYear, month: 2, label: `Maret ${endYear}`, semester: 'Genap' },
    { year: endYear, month: 3, label: `April ${endYear}`, semester: 'Genap' },
    { year: endYear, month: 4, label: `Mei ${endYear}`, semester: 'Genap' },
    { year: endYear, month: 5, label: `Juni ${endYear}`, semester: 'Genap' },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-lg">
          Matriks Kalender Tahunan TA {academicYear}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Ringkasan 12 bulan kalender pendidikan. Klik nama bulan untuk beralih ke tampilan bulanan detail.
        </p>
      </div>

      {/* Grid of 12 Months */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {academicMonths.map(({ year, month, label, semester }, idx) => {
          const firstDay = new Date(year, month, 1);
          const lastDay = new Date(year, month + 1, 0);
          const daysInMonth = lastDay.getDate();
          const startDayOfWeek = firstDay.getDay(); // Sunday / Ahad = 0

          // Filter events occurring in this month
          const monthStartISO = `${year}-${String(month + 1).padStart(2, '0')}-01`;
          const monthEndISO = `${year}-${String(month + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
          const monthEvents = events.filter(
            (e) => e.startDate <= monthEndISO && e.endDate >= monthStartISO
          );

          return (
            <motion.div
              key={`${year}-${month}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.03, ease: 'easeOut' }}
              whileHover={{ y: -2, transition: { duration: 0.15 } }}
              className="bg-white dark:bg-slate-900 border-2 border-slate-200/90 dark:border-slate-800 rounded-xl p-3 shadow-xs hover:border-brand-900/50 dark:hover:border-emerald-500/50 transition-colors flex flex-col justify-start"
            >
              <div>
                {/* Month Card Header */}
                <div className="bg-brand-900 dark:bg-emerald-950 text-white py-1.5 px-3 rounded-lg flex items-center justify-between shadow-2xs mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-xs tracking-wider uppercase text-white">
                      {label}
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 text-brand-900 bg-gold-400 rounded">
                      {semester}
                    </span>
                  </div>
                  <button
                    onClick={() => onJumpToMonth(year, month)}
                    className="text-[10px] font-bold text-gold-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Buka →
                  </button>
                </div>

                {/* Day Letters: Red for Ahad, Green for Senin-Sabtu */}
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black mb-1.5">
                  <span className="bg-red-600 text-white py-0.5 rounded-xs">A</span>
                  <span className="bg-brand-900 dark:bg-emerald-900 text-white py-0.5 rounded-xs">S</span>
                  <span className="bg-brand-900 dark:bg-emerald-900 text-white py-0.5 rounded-xs">S</span>
                  <span className="bg-brand-900 dark:bg-emerald-900 text-white py-0.5 rounded-xs">R</span>
                  <span className="bg-brand-900 dark:bg-emerald-900 text-white py-0.5 rounded-xs">K</span>
                  <span className="bg-brand-900 dark:bg-emerald-900 text-white py-0.5 rounded-xs">J</span>
                  <span className="bg-brand-900 dark:bg-emerald-900 text-white py-0.5 rounded-xs">S</span>
                </div>

                {/* Mini Day Cells */}
                <div className="grid grid-cols-7 gap-1 text-center text-[11px] tabular-nums">
                  {/* Empty offset days */}
                  {Array.from({ length: startDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="py-1" />
                  ))}

                  {/* Month days */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateObj = new Date(year, month, day);
                    const dateStr = formatDateToISO(dateObj);
                    const dayEvents = getEventsForDate(events, dateStr);
                    const isToday = dateStr === todayStr;
                    const isSunday = dateObj.getDay() === 0;
                    const isKBM = isKBMDay(dateStr, events);
                    const isMultiEvent = dayEvents.length > 1;

                    // Determine the visual color style for this day based on its event in this month
                    // Tanggal merah: hari libur selalu tampil merah penuh, mengalahkan warna agenda lain di hari itu.
                    const holidayEvent = dayEvents.find((e) => e.category === 'holiday' || e.isOfficialHoliday);
                    const primaryEvent = holidayEvent ?? dayEvents[0];
                    const eventStyle = holidayEvent
                      ? HOLIDAY_COLOR_STYLE
                      : primaryEvent
                      ? getEventColorInMonth(primaryEvent, monthEvents)
                      : null;
                    const multiGradient = isMultiEvent && !holidayEvent
                      ? getYearMultiEventGradient(dayEvents, monthEvents, '135deg')
                      : undefined;

                    // Determine grid column index (0=Ahad, 1=Senin, ..., 6=Sabtu)
                    const colIndex = (startDayOfWeek + i) % 7;
                    const isLeftEdge = colIndex <= 1;
                    const isRightEdge = colIndex >= 5;

                    return (
                      <div
                        key={dateStr}
                        onClick={() => {
                          if (primaryEvent) {
                            onSelectEvent(primaryEvent, dateStr);
                          } else if (onSelectDate) {
                            onSelectDate(dateStr);
                          }
                        }}
                        style={multiGradient ? { background: multiGradient } : undefined}
                        className={`py-1 rounded-md flex flex-col items-center justify-center ${dayEvents.length > 0 || onSelectDate ? 'cursor-pointer' : 'cursor-default'} transition-all relative group/day hover:z-50 ${
                          isToday
                            ? 'bg-brand-900 dark:bg-emerald-700 text-white font-black ring-2 ring-gold-400'
                            : multiGradient
                            ? 'text-white font-black scale-[0.98] shadow-2xs ring-1 ring-white/40 hover:brightness-110'
                            : eventStyle
                            ? `${eventStyle.bgSolid} font-bold scale-[0.98] shadow-2xs`
                            : isSunday
                            ? 'text-red-600 dark:text-rose-400 font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                        }`}
                      >
                        <span className="leading-tight">{day}</span>
                        {isMultiEvent && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-white shadow-xs absolute -top-0.5 -right-0.5 ring-1 ring-slate-900/30"
                          />
                        )}

                        {/* YearView Multi-Agenda Hover Popover (Card-Aligned, Zero Clipping) */}
                        {dayEvents.length > 0 && (
                          <div
                            className="absolute bottom-full mb-2 hidden group-hover/day:flex flex-col w-[250px] sm:w-[275px] max-w-[calc(100vw-32px)] bg-slate-900/98 text-white rounded-xl shadow-2xl p-2.5 border border-slate-700 pointer-events-auto z-50 text-left cursor-default font-normal transition-all"
                            style={{
                              left: `calc(-${colIndex * 100}% - ${colIndex * 0.25}rem)`,
                            }}
                          >
                            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-800 text-[11px]">
                              <span className="font-bold text-white leading-tight">
                                {formatIndonesianDate(dateStr, { withDayName: true })}
                              </span>
                              <span className="px-1.5 py-0.2 rounded bg-gold-400 text-slate-950 text-[9px] font-black shrink-0">
                                {dayEvents.length} Agenda
                              </span>
                            </div>
                            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                              {dayEvents.map((evt) => {
                                const classes = getEventClasses(evt);
                                const classLabel = classes.length === 3 ? 'Kelas X, XI, XII' : classes.map((c) => `Kelas ${c}`).join(', ');
                                return (
                                  <div
                                    key={evt.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectEvent(evt, dateStr);
                                    }}
                                    className="p-2 rounded-lg bg-slate-800/90 hover:bg-slate-800 text-[10px] space-y-1 border border-slate-700/70 hover:border-emerald-500/80 transition-all cursor-pointer"
                                  >
                                    <div className="flex items-start justify-between gap-1 font-bold text-white">
                                      <span className="line-clamp-2 leading-tight">{evt.title}</span>
                                      <span className="px-1.5 py-0.2 rounded text-[8.5px] bg-amber-400 text-slate-950 font-black shrink-0">
                                        🎓 {classLabel}
                                      </span>
                                    </div>
                                    <div className="text-emerald-300/90 text-[9px] font-medium flex items-center justify-between gap-1 pt-0.5 border-t border-slate-700/40">
                                      <span>{evt.startTime && evt.endTime ? `${evt.startTime} WITA` : 'Sepanjang Hari'}</span>
                                      <span className="truncate max-w-[110px] text-slate-300">{evt.audience}</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            {/* Arrow pointing to the specific day column */}
                            <div
                              className="absolute top-full -mt-0.5 border-4 border-transparent border-t-slate-900/98 -translate-x-1/2"
                              style={{
                                left: `calc(${(colIndex + 0.5) / 7 * 100}%)`,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Trailing empty cells to ensure exactly 6 rows (42 cells) */}
                  {Array.from({ length: 42 - (startDayOfWeek + daysInMonth) }).map((_, i) => (
                    <div key={`trailing-${i}`} className="py-1" />
                  ))}
                </div>
              </div>

              {/* Month Highlights / Agenda Preview with Distinct Colors Matching the Mini Grid */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] flex-1 flex flex-col justify-start">
                {monthEvents.length > 0 ? (
                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Agenda ({monthEvents.length})
                    </span>
                    {monthEvents.map((evt) => {
                      const eventStyle = getEventColorInMonth(evt, monthEvents);
                      const classes = getEventClasses(evt);
                      const classShort = classes.length === 3 ? 'X-XII' : classes.join(',');
                      const isMatch = Boolean(
                        searchQuery?.trim() &&
                        ((evt.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (evt.description || '').toLowerCase().includes(searchQuery.toLowerCase()))
                      );

                      // Format concise date badge (e.g. 1-10 Okt)
                      // Kegiatan lintas bulan ditulis lengkap (mis. 28 Sep–16 Okt) agar tidak terbaca "28–16 Sep".
                      const endDateStr = evt.endDate || evt.startDate;
                      const sDay = parseInt(evt.startDate.slice(8), 10);
                      const eDay = parseInt(endDateStr.slice(8), 10);
                      const sMon = MONTH_NAMES_ID[parseInt(evt.startDate.slice(5, 7), 10) - 1].slice(0, 3);
                      const eMon = MONTH_NAMES_ID[parseInt(endDateStr.slice(5, 7), 10) - 1].slice(0, 3);
                      const sameMonth = evt.startDate.slice(0, 7) === endDateStr.slice(0, 7);
                      const dateRangeText = sameMonth
                        ? `${sDay === eDay ? sDay : `${sDay}–${eDay}`} ${sMon}`
                        : `${sDay} ${sMon}–${eDay} ${eMon}`;

                      return (
                        <div
                          key={evt.id}
                          onClick={() => onSelectEvent(evt)}
                          className={`truncate text-[10px] font-semibold px-2 py-0.5 rounded cursor-pointer flex items-center justify-between gap-1 shadow-xs hover:brightness-110 transition-all ${
                            eventStyle.bgSolid
                          } ${isMatch ? 'ring-2 ring-amber-400 brightness-110 shadow-sm scale-[1.01]' : ''}`}
                          title={`${evt.title} (Kelas: ${classes.join(', ')})`}
                        >
                          <HighlightText text={evt.title} query={searchQuery} className="truncate flex-1" />
                          <span className="text-[8.5px] font-black px-1 rounded bg-black/25 text-white/90 shrink-0">
                            🎓 {classShort}
                          </span>
                          <span className="text-[9px] opacity-85 shrink-0 tabular-nums font-mono">
                            {dateRangeText}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500 text-[10px] italic">
                    Belum ada agenda terjadwal
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Institutional Disclaimer Banner */}
      <div className="bg-brand-900 dark:bg-emerald-950 text-white rounded-xl p-3 text-center text-xs font-bold border-t-2 border-gold-400 shadow-xs">
        <span className="text-gold-400 tracking-wider uppercase mr-1">PERHATIAN:</span>
        Jadwal dapat berubah mengikuti informasi dari Pemerintah dan Yayasan. Seluruh perubahan jadwal akan diumumkan melalui surat edaran resmi.
      </div>
    </div>
  );
};
