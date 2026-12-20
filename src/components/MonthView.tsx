import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Edit,
  Filter,
  Flag,
  GripVertical,
  List,
  MapPin,
  Plus,
  Repeat,
  Sparkles,
  Users,
} from 'lucide-react';
import { AcademicEvent, EventCategory } from '../types.ts';
import {
  CATEGORIES_CONFIG,
  DAY_NAMES_ID,
  formatIndonesianDate,
  getCalendarDaysForMonth,
  getEventClasses,
} from '../utils/calendarUtils.ts';
import { EmptyState } from './EmptyState.tsx';
import { HighlightText } from './HighlightText.tsx';

export interface EventDisplayStyle {
  hexColor: string;
  bgSolid: string;
  textColor: string;
  ringColor: string;
  badgeBg: string;
  borderColor: string;
  accentBar: string;
  dotColor: string;
}

export const DISTINCT_EVENT_PALETTES: EventDisplayStyle[] = [
  {
    hexColor: '#ffcc00',
    bgSolid: 'bg-gold-400 text-slate-950 font-bold hover:bg-gold-500',
    textColor: 'text-slate-950',
    ringColor: 'ring-amber-400',
    badgeBg: 'bg-amber-100 text-amber-950 border-amber-300',
    borderColor: 'border-amber-300',
    accentBar: 'bg-gold-400',
    dotColor: 'bg-gold-400',
  },
  {
    hexColor: '#0284c7',
    bgSolid: 'bg-sky-600 text-white font-bold hover:bg-sky-700',
    textColor: 'text-white',
    ringColor: 'ring-sky-400',
    badgeBg: 'bg-sky-100 text-sky-900 border-sky-300',
    borderColor: 'border-sky-300',
    accentBar: 'bg-sky-600',
    dotColor: 'bg-sky-600',
  },
  {
    hexColor: '#15803d',
    bgSolid: 'bg-green-700 text-white font-bold hover:bg-green-800',
    textColor: 'text-white',
    ringColor: 'ring-emerald-400',
    badgeBg: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    borderColor: 'border-emerald-300',
    accentBar: 'bg-green-700',
    dotColor: 'bg-green-700',
  },
  {
    hexColor: '#7c3aed',
    bgSolid: 'bg-violet-600 text-white font-bold hover:bg-violet-700',
    textColor: 'text-white',
    ringColor: 'ring-purple-400',
    badgeBg: 'bg-purple-100 text-purple-950 border-purple-300',
    borderColor: 'border-purple-300',
    accentBar: 'bg-violet-600',
    dotColor: 'bg-violet-600',
  },
  {
    hexColor: '#ea580c',
    bgSolid: 'bg-orange-600 text-white font-bold hover:bg-orange-700',
    textColor: 'text-white',
    ringColor: 'ring-orange-400',
    badgeBg: 'bg-orange-100 text-orange-950 border-orange-300',
    borderColor: 'border-orange-300',
    accentBar: 'bg-orange-600',
    dotColor: 'bg-orange-600',
  },
  {
    hexColor: '#0d9488',
    bgSolid: 'bg-teal-600 text-white font-bold hover:bg-teal-700',
    textColor: 'text-white',
    ringColor: 'ring-teal-400',
    badgeBg: 'bg-teal-100 text-teal-950 border-teal-300',
    borderColor: 'border-teal-300',
    accentBar: 'bg-teal-600',
    dotColor: 'bg-teal-600',
  },
  {
    hexColor: '#db2777',
    bgSolid: 'bg-pink-600 text-white font-bold hover:bg-pink-700',
    textColor: 'text-white',
    ringColor: 'ring-pink-400',
    badgeBg: 'bg-pink-100 text-pink-950 border-pink-300',
    borderColor: 'border-pink-300',
    accentBar: 'bg-pink-600',
    dotColor: 'bg-pink-600',
  },
  {
    hexColor: '#4f46e5',
    bgSolid: 'bg-indigo-600 text-white font-bold hover:bg-indigo-700',
    textColor: 'text-white',
    ringColor: 'ring-indigo-400',
    badgeBg: 'bg-indigo-100 text-indigo-950 border-indigo-300',
    borderColor: 'border-indigo-300',
    accentBar: 'bg-indigo-600',
    dotColor: 'bg-indigo-600',
  },
  {
    hexColor: '#b45309',
    bgSolid: 'bg-amber-700 text-white font-bold hover:bg-amber-800',
    textColor: 'text-white',
    ringColor: 'ring-amber-600',
    badgeBg: 'bg-amber-100 text-amber-950 border-amber-400',
    borderColor: 'border-amber-400',
    accentBar: 'bg-amber-700',
    dotColor: 'bg-amber-700',
  },
  {
    hexColor: '#0891b2',
    bgSolid: 'bg-cyan-600 text-white font-bold hover:bg-cyan-700',
    textColor: 'text-white',
    ringColor: 'ring-cyan-400',
    badgeBg: 'bg-cyan-100 text-cyan-950 border-cyan-300',
    borderColor: 'border-cyan-300',
    accentBar: 'bg-cyan-600',
    dotColor: 'bg-cyan-600',
  },
  {
    hexColor: '#475569',
    bgSolid: 'bg-slate-600 text-white font-bold hover:bg-slate-700',
    textColor: 'text-white',
    ringColor: 'ring-slate-400',
    badgeBg: 'bg-slate-200 text-slate-900 border-slate-300',
    borderColor: 'border-slate-300',
    accentBar: 'bg-slate-600',
    dotColor: 'bg-slate-600',
  },
  {
    hexColor: '#65a30d',
    bgSolid: 'bg-lime-600 text-white font-bold hover:bg-lime-700',
    textColor: 'text-white',
    ringColor: 'ring-lime-400',
    badgeBg: 'bg-lime-100 text-lime-950 border-lime-300',
    borderColor: 'border-lime-300',
    accentBar: 'bg-lime-600',
    dotColor: 'bg-lime-600',
  },
];

export const HOLIDAY_EVENT_STYLE: EventDisplayStyle = {
  hexColor: '#dc2626',
  bgSolid: 'bg-red-600 text-white font-bold hover:bg-red-700',
  textColor: 'text-white',
  ringColor: 'ring-rose-400',
  badgeBg: 'bg-rose-100 text-rose-950 border-rose-300',
  borderColor: 'border-rose-300',
  accentBar: 'bg-red-600',
  dotColor: 'bg-red-600',
};

export const getDynamicEventStyle = (
  event: AcademicEvent,
  monthEvents: AcademicEvent[]
): EventDisplayStyle => {
  if (event.category === 'holiday') {
    return HOLIDAY_EVENT_STYLE;
  }
  const nonHolidayEvents = monthEvents.filter((e) => e.category !== 'holiday');
  const index = nonHolidayEvents.findIndex((e) => e.id === event.id);
  if (index === -1) {
    return DISTINCT_EVENT_PALETTES[0];
  }
  return DISTINCT_EVENT_PALETTES[index % DISTINCT_EVENT_PALETTES.length];
};

export const getEventHexColor = (
  event: AcademicEvent,
  monthEvents: AcademicEvent[]
): string => {
  return getDynamicEventStyle(event, monthEvents).hexColor;
};

export const getMultiEventGradient = (
  dayEvents: AcademicEvent[],
  monthEvents: AcademicEvent[],
  angle: string = '135deg'
): string | undefined => {
  if (!dayEvents || dayEvents.length === 0) return undefined;

  const hexColors = Array.from(
    new Set(dayEvents.map((evt) => getEventHexColor(evt, monthEvents)))
  );

  if (hexColors.length === 0) return undefined;
  if (hexColors.length === 1) {
    return hexColors[0];
  }

  return `linear-gradient(${angle}, ${hexColors.join(', ')})`;
};

interface MonthViewProps {
  currentYear: number;
  currentMonth: number; // 0-indexed
  events: AcademicEvent[];
  todayStr: string;
  searchQuery?: string;
  /** `date` = tanggal yang diklik, agar rincian menampilkan agenda tanggal itu. */
  onSelectEvent: (event: AcademicEvent, date?: string) => void;
  onSelectDate?: (dateStr: string, category?: EventCategory) => void;
  onRescheduleEvent?: (eventId: string, newStartDate: string) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  currentYear,
  currentMonth,
  events,
  todayStr,
  searchQuery,
  onSelectEvent,
  onSelectDate,
  onRescheduleEvent,
}) => {
  const days = getCalendarDaysForMonth(currentYear, currentMonth, events, todayStr);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const [draggingEventId, setDraggingEventId] = useState<string | null>(null);
  const [selectedMobileDate, setSelectedMobileDate] = useState<string>(todayStr);
  const [mobileOnlyWithEvents, setMobileOnlyWithEvents] = useState<boolean>(false);

  // Extract all distinct events present in this month view
  const monthEvents = useMemo(() => {
    const eventMap = new Map<string, AcademicEvent>();
    days.forEach((d) => {
      if (d.isCurrentMonth) {
        d.events.forEach((evt) => {
          eventMap.set(evt.id, evt);
        });
      }
    });
    return Array.from(eventMap.values()).sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [days]);

  // Current month days for mobile vertical stack
  const currentMonthDays = useMemo(() => {
    return days.filter((d) => d.isCurrentMonth);
  }, [days]);

  const displayedMobileDays = useMemo(() => {
    if (mobileOnlyWithEvents) {
      return currentMonthDays.filter((d) => d.events.length > 0 || d.dateStr === todayStr);
    }
    return currentMonthDays;
  }, [currentMonthDays, mobileOnlyWithEvents, todayStr]);

  const handleDragStart = (e: React.DragEvent, event: AcademicEvent) => {
    e.dataTransfer.setData('text/plain', event.id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingEventId(event.id);
  };

  const handleDragEnd = () => {
    setDraggingEventId(null);
    setDragOverDate(null);
  };

  const handleDragOver = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverDate !== dateStr) {
      setDragOverDate(dateStr);
    }
  };

  const handleDragLeave = (e: React.DragEvent, dateStr: string) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      if (dragOverDate === dateStr) {
        setDragOverDate(null);
      }
    }
  };

  const handleDrop = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault();
    const eventId = e.dataTransfer.getData('text/plain') || draggingEventId;
    setDragOverDate(null);
    setDraggingEventId(null);

    if (eventId && onRescheduleEvent) {
      onRescheduleEvent(eventId, dateStr);
    }
  };

  return (
    <div className="p-2 sm:p-5 w-full max-w-full overflow-x-hidden min-w-0">
      
      {/* =========================================================================
          1. DESKTOP VIEW (>= 640px): Full 7-Column Calendar Poster Grid
          ========================================================================= */}
      <div className="hidden sm:block">
        {/* 7 Day Header: Individual Green Pills for Mon-Sat, Red Pill for Ahad */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center font-extrabold text-xs mb-2 w-full min-w-0">
          {DAY_NAMES_ID.map((dayName, idx) => {
            const isAhad = idx === 0;
            return (
              <div
                key={dayName}
                className={`py-1.5 rounded-lg tracking-wider uppercase shadow-2xs font-extrabold min-w-0 truncate ${
                  isAhad
                    ? 'bg-red-600 text-white ring-1 ring-rose-700'
                    : 'bg-brand-900 text-white ring-1 ring-emerald-900'
                }`}
              >
                <span>{dayName.toUpperCase()}</span>
              </div>
            );
          })}
        </div>

        {/* Grid of Days (#monthGrid) */}
        <div id="monthGrid" className="grid grid-cols-7 gap-1 sm:gap-2 auto-rows-fr w-full min-w-0">
          {days.map((dayInfo, dayIndex) => {
            const { dateStr, dayNumber, isCurrentMonth, isToday, isSunday, isKBM, events: dayEvents } = dayInfo;
            const isDragOver = dragOverDate === dateStr;
            const primaryEvent = dayEvents[0];
            const primaryStyle = primaryEvent ? getDynamicEventStyle(primaryEvent, monthEvents) : null;
            const hasHoliday = isCurrentMonth && dayEvents.some((e) => e.category === 'holiday' || e.isOfficialHoliday);
            const isMultiEvent = isCurrentMonth && dayEvents.length > 1;
            const multiGradient90 = isMultiEvent ? getMultiEventGradient(dayEvents, monthEvents, '90deg') : undefined;
            const multiGradient135 = isMultiEvent ? getMultiEventGradient(dayEvents, monthEvents, '135deg') : undefined;

            const colIndex = dayIndex % 7;
            const isLeftEdge = colIndex <= 1;
            const isRightEdge = colIndex >= 5;

            return (
              <div
                key={dateStr}
                onDragOver={onRescheduleEvent ? (e) => handleDragOver(e, dateStr) : undefined}
                onDragLeave={onRescheduleEvent ? (e) => handleDragLeave(e, dateStr) : undefined}
                onDrop={onRescheduleEvent ? (e) => handleDrop(e, dateStr) : undefined}
                onClick={() => {
                  if (dayEvents.length > 0) {
                    onSelectEvent(dayEvents[0], dateStr);
                  } else if (onSelectDate) {
                    onSelectDate(dateStr);
                  }
                }}
                className={`grow min-w-0 min-h-[118px] p-2 rounded-xl transition-all flex flex-col justify-between ${dayEvents.length > 0 || onSelectDate ? 'cursor-pointer' : 'cursor-default'} group relative overflow-visible hover:z-30 w-full ${
                  isDragOver
                    ? 'border-2 border-dashed border-emerald-600 dark:border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/80 shadow-md scale-[1.01] ring-2 ring-emerald-500/30 z-10'
                    : hasHoliday
                    ? 'border border-rose-300 dark:border-rose-800/80 bg-rose-50/40 dark:bg-rose-950/30 hover:border-rose-400 dark:hover:border-rose-700 hover:shadow-xs'
                    : isCurrentMonth
                    ? 'border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-700 hover:shadow-xs'
                    : 'border border-slate-100 dark:border-slate-800/40 bg-slate-50/60 dark:bg-slate-950/40 text-slate-400 dark:text-slate-600'
                } ${
                  isToday && !isDragOver
                    ? 'ring-2 ring-emerald-600 dark:ring-emerald-400 border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/30'
                    : ''
                }`}
              >
                {/* Top Accent Bar (Gradasi Warna jika > 1 Agenda) */}
                {isCurrentMonth && isMultiEvent && multiGradient90 ? (
                  <div
                    className="h-1.5 w-full absolute top-0 inset-x-0 rounded-t-xl z-10 shadow-2xs"
                    style={{ background: multiGradient90 }}
                    title={`${dayEvents.length} Agenda (Gradasi Warna Agenda):\n${dayEvents.map((e) => e.title).join('\n')}`}
                  />
                ) : isCurrentMonth && primaryStyle ? (
                  <div className={`h-1 w-full absolute top-0 inset-x-0 ${primaryStyle.accentBar}`} />
                ) : null}

                {/* Day Header */}
                <div className="flex items-center justify-between pointer-events-none w-full min-w-0">
                  <div className="flex items-center gap-1 flex-wrap">
                    <span
                      className={`text-xs tabular-nums leading-none ${
                        isToday
                          ? 'w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold shadow-xs'
                          : isSunday || hasHoliday
                          ? 'text-red-600 dark:text-red-400 font-bold'
                          : isCurrentMonth
                          ? 'text-slate-800 dark:text-slate-200 font-semibold'
                          : 'text-slate-400 dark:text-slate-600 font-normal'
                      }`}
                    >
                      {dayNumber}
                    </span>
                    {isCurrentMonth && isKBM && (
                      <span
                        className="inline-flex items-center text-[9px] font-black leading-none px-1 py-0.5 rounded bg-amber-100 text-amber-950 dark:bg-amber-950/90 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/60 shadow-2xs tracking-tight"
                        title="Hari KBM (Kegiatan Belajar Mengajar: Senin–Jumat, Non-Libur)"
                      >
                        KBM
                      </span>
                    )}
                    {isMultiEvent && multiGradient135 && (
                      <span
                        className="inline-flex items-center text-[9px] font-black text-white px-1.5 py-0.5 rounded-full shadow-2xs tracking-tight"
                        style={{ background: multiGradient135 }}
                        title={`${dayEvents.length} Agenda (Gradasi Warna Agenda)`}
                      >
                        {dayEvents.length} Agenda
                      </span>
                    )}
                  </div>

                  {/* Quick Add Button */}
                  <div className="flex items-center gap-1">
                    {isToday && (
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-200 bg-emerald-100 dark:bg-emerald-950/80 px-1.5 py-0.5 rounded shrink-0">
                        Hari Ini
                      </span>
                    )}
                    {isCurrentMonth && onSelectDate && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDate(dateStr);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-[9.5px] font-bold text-slate-700 dark:text-slate-200 hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-brand-900 border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 rounded cursor-pointer pointer-events-auto shrink-0 shadow-2xs"
                        title="Tambah Agenda Baru pada tanggal ini"
                      >
                        + Tambah
                      </button>
                    )}
                  </div>
                </div>

                {/* Drag Over Hint */}
                {isDragOver && (
                  <div className="absolute inset-x-1 top-6 pointer-events-none text-center">
                    <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 bg-emerald-700 text-white rounded-md shadow-xs animate-pulse">
                      Lepaskan
                    </span>
                  </div>
                )}

                {/* MULTI-AGENDA HOVER LIST POPOVER (MODE DAFTAR BERBARIS KE BAWAH - EDGE AWARE) */}
                {isCurrentMonth && isMultiEvent && (
                  <div
                    className={`absolute bottom-full mb-2 hidden md:group-hover:flex flex-col w-72 sm:w-80 bg-slate-900/98 text-white rounded-2xl shadow-2xl backdrop-blur-md pointer-events-auto z-50 p-3.5 border border-slate-700/90 cursor-default opacity-0 group-hover:opacity-100 transition-all duration-200 transform group-hover:-translate-y-1 text-left font-normal ${
                      isLeftEdge
                        ? 'left-0 sm:-left-2'
                        : isRightEdge
                        ? 'right-0 sm:-right-2'
                        : 'left-1/2 -translate-x-1/2'
                    }`}
                  >
                    {/* Popover Header */}
                    <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: multiGradient90 }} />
                        <span className="text-xs font-black text-white tracking-tight">
                          {formatIndonesianDate(dateStr, { withDayName: true })}
                        </span>
                      </div>
                      <span className="text-[10px] font-black text-slate-950 px-2 py-0.5 rounded-full shadow-xs bg-gold-400">
                        {dayEvents.length} Agenda Terjadwal
                      </span>
                    </div>

                    {/* Vertically Stacked Agenda List (Mode Daftar Rapi) */}
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {dayEvents.map((event) => {
                        const style = getDynamicEventStyle(event, monthEvents);
                        const cat = CATEGORIES_CONFIG[event.category] || CATEGORIES_CONFIG.academic;
                        const classes = getEventClasses(event);
                        const classLabel = classes.length === 3 ? 'Kelas X, XI, XII' : classes.map((c) => `Kelas ${c}`).join(', ');
                        const timeRangeStr = event.startTime && event.endTime
                          ? `${event.startTime} – ${event.endTime} WITA`
                          : 'Sepanjang Hari';

                        return (
                          <div
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectEvent(event, dateStr);
                            }}
                            className="group/item flex flex-col gap-1 p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 hover:border-emerald-500/80 transition-all cursor-pointer relative overflow-hidden shadow-xs"
                          >
                            {/* Color accent left bar */}
                            <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ backgroundColor: style.hexColor }} />

                            {/* Title & Class Badge Header Row */}
                            <div className="flex items-start justify-between gap-2 pl-1.5">
                              <span className="text-xs font-bold text-white leading-snug group-hover/item:text-emerald-300 transition-colors line-clamp-2">
                                {event.title}
                              </span>
                              <div className="flex items-center gap-1 shrink-0">
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9.5px] font-black bg-amber-400 text-slate-950 border border-amber-300 shadow-2xs">
                                  🎓 {classLabel}
                                </span>
                                {onSelectDate && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-slate-700 hover:bg-emerald-600 text-white transition-colors">
                                    <Edit className="w-2.5 h-2.5" />
                                    <span>Edit</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Sub-info: Category & Time */}
                            <div className="flex items-center justify-between gap-2 pl-1.5 pt-0.5 text-[10px]">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${style.badgeBg}`}>
                                {cat.label}
                              </span>
                              <span className="text-amber-300 font-bold flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                                {timeRangeStr}
                              </span>
                            </div>

                            {/* Audience & Location Row */}
                            {(event.location || event.audience) && (
                              <div className="flex items-center justify-between gap-2 pl-1.5 pt-1 border-t border-slate-700/50 text-[9.5px] text-slate-300">
                                <span className="truncate flex items-center gap-1 max-w-[130px]">
                                  <MapPin className="w-2.5 h-2.5 text-slate-400 shrink-0" /> {event.location || 'Sekolah'}
                                </span>
                                <span className="truncate flex items-center gap-1 max-w-[120px] text-right">
                                  <Users className="w-2.5 h-2.5 text-slate-400 shrink-0" /> {event.audience}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-slate-800 text-[9.5px] text-emerald-400 text-center font-medium">
                      💡 Klik agenda untuk melihat rincian lengkap
                    </div>

                    {/* Tooltip Arrow */}
                    <div
                      className={`absolute top-full -mt-0.5 border-4 border-transparent border-t-slate-900/98 ${
                        isLeftEdge
                          ? 'left-8'
                          : isRightEdge
                          ? 'right-8'
                          : 'left-1/2 -translate-x-1/2'
                      }`}
                    />
                  </div>
                )}

                {/* DESKTOP ONLY: Full Solid Color Blocks with Dynamic Distinct High-Contrast Colors */}
                <div className="flex space-y-1 mt-1.5 flex-1 flex-col justify-start min-w-0 max-w-full w-full">
                  {dayEvents.map((event) => {
                    const style = getDynamicEventStyle(event, monthEvents);
                    const cat = CATEGORIES_CONFIG[event.category] || CATEGORIES_CONFIG.academic;
                    const classes = getEventClasses(event);
                    const classLabel = classes.length === 3 ? 'Kelas X, XI, XII' : classes.map((c) => `Kelas ${c}`).join(', ');
                    const classShortTag = classes.length === 3 ? 'X-XII' : classes.map((c) => c).join(',');
                    const isBeingDragged = draggingEventId === event.id;
                    const isMultiDay = event.startDate !== event.endDate;
                    const isStart = event.startDate === dateStr;
                    const isEnd = event.endDate === dateStr;
                    const isSearchMatch = Boolean(
                      searchQuery?.trim() &&
                      ((event.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                       (event.description || '').toLowerCase().includes(searchQuery.toLowerCase()))
                    );
                    const timeRangeStr = event.startTime && event.endTime
                      ? `${event.startTime} – ${event.endTime} WITA`
                      : 'Sepanjang Hari (All Day)';

                    return (
                      <div
                        key={event.id}
                        draggable={Boolean(onRescheduleEvent)}
                        onDragStart={onRescheduleEvent ? (e) => handleDragStart(e, event) : undefined}
                        onDragEnd={onRescheduleEvent ? handleDragEnd : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEvent(event, dateStr);
                        }}
                        title={`${event.title}\nKelas: ${classLabel}\nKategori: ${cat.label}\nWaktu: ${timeRangeStr}\nPeserta: ${event.audience}\nLokasi: ${event.location}`}
                        className={`w-full min-w-0 max-w-full text-left text-[11px] leading-tight px-2 py-1 font-semibold truncate whitespace-nowrap text-ellipsis transition-all flex items-center gap-1.5 shadow-xs cursor-pointer select-none group/pill relative ${
                          style.bgSolid
                        } ${
                          isMultiDay
                            ? isStart
                              ? 'rounded-l-md rounded-r-xs'
                              : isEnd
                              ? 'rounded-r-md rounded-l-xs'
                              : 'rounded-none'
                            : 'rounded-md'
                        } ${
                          isSearchMatch
                            ? 'ring-2 ring-amber-400 brightness-110 shadow-md scale-[1.01]'
                            : ''
                        } ${isBeingDragged ? 'opacity-40 scale-95 ring-2 ring-white' : 'hover:brightness-110 hover:shadow'}`}
                      >
                        {onRescheduleEvent && (
                          <GripVertical className="w-2.5 h-2.5 opacity-60 group-hover/pill:opacity-100 shrink-0 -ml-0.5" />
                        )}
                        {event.isRecurring && (
                          <Repeat className="w-2.5 h-2.5 opacity-90 shrink-0" />
                        )}
                        <HighlightText
                          text={event.title}
                          query={searchQuery}
                          className="font-semibold block truncate whitespace-nowrap text-ellipsis overflow-hidden min-w-0 max-w-full flex-1"
                        />
                        <span className="text-[8.5px] font-black px-1 py-0.2 rounded bg-black/25 text-white/90 shrink-0 ml-auto">
                          🎓 {classShortTag}
                        </span>

                        {/* Descriptive Small Tooltip on Hover for single pill */}
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 hidden md:group-hover/pill:flex flex-col gap-1 w-64 p-2.5 bg-slate-900/95 text-white text-[11px] rounded-xl shadow-xl backdrop-blur-xs pointer-events-none z-50 opacity-0 group-hover/pill:opacity-100 transition-all duration-150 border border-slate-700/90 whitespace-normal text-left font-normal cursor-default transform group-hover/pill:-translate-y-0.5">
                          <div className="flex items-center justify-between gap-1.5 pb-1 border-b border-slate-700/80">
                            <span className={`text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded shadow-2xs ${style.badgeBg}`}>
                              {cat.label}
                            </span>
                            <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 border border-amber-300 shadow-2xs">
                              🎓 {classLabel}
                            </span>
                          </div>

                          <div className="font-bold text-white text-xs leading-snug line-clamp-2 mt-0.5">
                            {event.title}
                          </div>

                          <div className="text-[10px] text-amber-300 font-bold flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-300 shrink-0" />
                            {timeRangeStr}
                          </div>

                          {event.description && (
                            <p className="text-[10px] text-slate-300 line-clamp-2 leading-relaxed">
                              {event.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800 text-[9.5px] text-slate-300">
                            <span className="truncate flex items-center gap-1 max-w-[110px]">
                              <MapPin className="w-2.5 h-2.5 text-slate-400 shrink-0" /> {event.location}
                            </span>
                            <span className="truncate flex items-center gap-1 max-w-[95px] text-right">
                              <Users className="w-2.5 h-2.5 text-slate-400 shrink-0" /> {event.audience}
                            </span>
                          </div>

                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-0.5 border-4 border-transparent border-t-slate-900/95" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick hover add button for empty or sparse days (desktop only) */}
                {isCurrentMonth && dayEvents.length === 0 && !isDragOver && onSelectDate && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDate(dateStr);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-[10px] text-slate-400 hover:text-emerald-700 transition-opacity text-right pt-1"
                  >
                    + Tambah
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          2. MOBILE VIEW (< 640px): Clean Vertical Stack / Compressed List Mode
          Prevents horizontal scrolling and gives high-legibility touch UX
          ========================================================================= */}
      <div className="block sm:hidden w-full max-w-full space-y-3">
        {/* Mobile Filter Toggle Header */}
        <div className="flex items-center justify-between gap-2 p-2 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
            <List className="w-4 h-4 text-brand-900 dark:text-emerald-400" />
            <span>Daftar Harian Bulan Ini</span>
          </div>
          <button
            onClick={() => setMobileOnlyWithEvents(!mobileOnlyWithEvents)}
            className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer border flex items-center gap-1 ${
              mobileOnlyWithEvents
                ? 'bg-brand-900 dark:bg-emerald-800 text-white border-brand-900 dark:border-emerald-700'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span>{mobileOnlyWithEvents ? 'Semua Tanggal' : 'Hanya Beragenda'}</span>
          </button>
        </div>

        {/* Vertical Stack of Days */}
        <div className="grid grid-cols-1 gap-2.5 w-full">
          {displayedMobileDays.map((dayInfo) => {
            const { dateStr, dayNumber, isToday, isSunday, isKBM, events: dayEvents } = dayInfo;
            const [y, m, d] = dateStr.split('-').map(Number);
            const dayOfWeekIdx = new Date(y, m - 1, d).getDay();
            const dayName = DAY_NAMES_ID[dayOfWeekIdx] || '';
            const hasEvents = dayEvents.length > 0;
            const hasHoliday = dayEvents.some((e) => e.category === 'holiday' || e.isOfficialHoliday);

            return (
              <div
                key={dateStr}
                className={`p-3 rounded-2xl border transition-all w-full relative ${
                  isToday
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/30 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                    : hasHoliday
                    ? 'bg-rose-50/30 dark:bg-rose-950/20 border border-rose-300 dark:border-rose-800 shadow-2xs'
                    : hasEvents
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs'
                    : 'bg-slate-50/80 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/60'
                }`}
              >
                {/* Day Header Row */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shadow-2xs tabular-nums ${
                        isToday
                          ? 'bg-brand-900 text-gold-400 ring-1 ring-emerald-700'
                          : hasHoliday || isSunday
                          ? 'bg-red-600 text-white'
                          : dayEvents.length > 1
                          ? 'text-white ring-1 ring-white/40'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                      style={
                        dayEvents.length > 1 && !isToday && !hasHoliday && !isSunday
                          ? { background: getMultiEventGradient(dayEvents, monthEvents, '135deg') }
                          : undefined
                      }
                    >
                      {dayNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-xs font-bold ${isSunday || hasHoliday ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'}`}>
                          {dayName}
                        </span>
                        {isKBM && (
                          <span
                            className="text-[9px] font-black uppercase px-1.5 py-0.2 bg-amber-100 dark:bg-amber-950/90 text-amber-950 dark:text-amber-300 rounded border border-amber-300/80 dark:border-amber-700/60 shadow-2xs"
                            title="Hari KBM (Kegiatan Belajar Mengajar: Senin–Jumat, Non-Libur)"
                          >
                            KBM
                          </span>
                        )}
                        {isToday && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 rounded">
                            Hari Ini
                          </span>
                        )}
                        {dayEvents.length > 1 && (
                          <span
                            className="text-[9px] font-black text-white uppercase px-1.5 py-0.2 rounded shadow-2xs"
                            style={{ background: getMultiEventGradient(dayEvents, monthEvents, '135deg') }}
                          >
                            {dayEvents.length} Agenda
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {formatIndonesianDate(dateStr)}
                      </span>
                    </div>
                  </div>

                  {onSelectDate && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onSelectDate(dateStr)}
                        className="inline-flex items-center gap-1 text-[10.5px] font-bold text-brand-900 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/80 px-2 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Input</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Day Event Cards */}
                {hasEvents ? (
                  <div className="space-y-2 mt-2.5">
                    {dayEvents.map((evt) => {
                      const style = getDynamicEventStyle(evt, monthEvents);
                      const cat = CATEGORIES_CONFIG[evt.category] || CATEGORIES_CONFIG.academic;
                      const classes = getEventClasses(evt);
                      const classLabel = classes.length === 3 ? 'Kelas X, XI, XII' : classes.map((c) => `Kelas ${c}`).join(', ');
                      const timeRangeStr = evt.startTime && evt.endTime
                        ? `${evt.startTime} – ${evt.endTime} WITA`
                        : 'Sepanjang Hari';

                      return (
                        <div
                          key={evt.id}
                          onClick={() => onSelectEvent(evt)}
                          className={`p-2.5 rounded-xl border ${style.borderColor} bg-white dark:bg-slate-900 shadow-2xs text-left cursor-pointer active:scale-99 transition-all space-y-1.5 relative overflow-hidden`}
                        >
                          <div className="flex items-center justify-between gap-1 flex-wrap">
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border inline-flex items-center gap-1 ${style.badgeBg}`}
                            >
                              {cat.label}
                            </span>
                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 border border-amber-300 shadow-2xs">
                              🎓 {classLabel}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1 ml-auto">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {timeRangeStr}
                            </span>
                          </div>

                          <h5 className="font-bold text-xs text-slate-900 leading-snug">
                            <HighlightText text={evt.title} query={searchQuery} />
                          </h5>

                          {evt.description && (
                            <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                              <HighlightText text={evt.description} query={searchQuery} />
                            </p>
                          )}

                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px] text-slate-500">
                            <span className="truncate max-w-[150px]">📍 {evt.location}</span>
                            <span className="truncate max-w-[120px]">👥 {evt.audience}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-2 text-[11px] text-slate-400 italic">
                    KBM Reguler sesuai jadwal kelas
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Event Legend (Coordinated High-Contrast Color Palette) */}
      <div className="mt-5 pt-3.5 border-t border-slate-200/80">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Panduan Warna Agenda Bulan Ini ({monthEvents.length} Kegiatan)</span>
        </div>

        {monthEvents.length === 0 ? (
          <div className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-xl border border-dashed border-slate-200">
            {onSelectDate
              ? 'Belum ada agenda khusus yang dijadwalkan pada bulan ini. Silakan klik tanggal atau tombol "Tambah Agenda".'
              : 'Belum ada agenda khusus yang dijadwalkan pada bulan ini.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {monthEvents.map((evt) => {
              const style = getDynamicEventStyle(evt, monthEvents);
              const cat = CATEGORIES_CONFIG[evt.category] || CATEGORIES_CONFIG.academic;
              const dateRangeLabel =
                evt.startDate === evt.endDate
                  ? formatIndonesianDate(evt.startDate)
                  : `${formatIndonesianDate(evt.startDate)} – ${formatIndonesianDate(evt.endDate)}`;

              return (
                <div
                  key={`legend-${evt.id}`}
                  onClick={() => onSelectEvent(evt)}
                  className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 transition-colors cursor-pointer group text-left min-w-0 shadow-2xs"
                  title={`Klik untuk melihat detail: ${evt.title}`}
                >
                  <div className={`w-3.5 h-3.5 rounded-md shrink-0 ${style.dotColor} shadow-2xs`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-800 truncate group-hover:text-emerald-900">
                      {evt.title}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                      <span>{dateRangeLabel}</span>
                      <span>•</span>
                      <span className="font-medium text-slate-500">{cat.label}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
