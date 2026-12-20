import React, { useState } from 'react';
import { Calendar, Clock, GripVertical, MapPin, Plus, Users } from 'lucide-react';
import { AcademicEvent, EventCategory } from '../types.ts';
import {
  CATEGORIES_CONFIG,
  DAY_NAMES_ID,
  formatIndonesianDate,
  getEventClasses,
  getWeekDays,
} from '../utils/calendarUtils.ts';
import { HighlightText } from './HighlightText.tsx';

interface WeekViewProps {
  centerDateStr: string;
  events: AcademicEvent[];
  todayStr: string;
  searchQuery?: string;
  /** `date` = tanggal yang diklik, agar rincian menampilkan agenda tanggal itu. */
  onSelectEvent: (event: AcademicEvent, date?: string) => void;
  onSelectDate?: (dateStr: string, category?: EventCategory) => void;
  onRescheduleEvent?: (eventId: string, newStartDate: string) => void;
}

export const WeekView: React.FC<WeekViewProps> = ({
  centerDateStr,
  events,
  todayStr,
  searchQuery,
  onSelectEvent,
  onSelectDate,
  onRescheduleEvent,
}) => {
  const weekDays = getWeekDays(centerDateStr, events, todayStr);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const [draggingEventId, setDraggingEventId] = useState<string | null>(null);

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
    <div className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
            Jadwal Pekan Ini ({formatIndonesianDate(weekDays[0].dateStr)} –{' '}
            {formatIndonesianDate(weekDays[6].dateStr)})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {onRescheduleEvent
              ? 'Tarik dan lepas (drag & drop) kartu agenda untuk memindahkan jadwal ke hari lain dengan cepat.'
              : 'Rincian jadwal kegiatan akademik sepanjang pekan. Klik kartu agenda untuk melihat informasi lengkap.'}
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        {weekDays.map((dayInfo, idx) => {
          const { dateStr, dayNumber, isToday, isKBM, events: dayEvents } = dayInfo;
          const dayName = DAY_NAMES_ID[idx];
          const isDragOver = dragOverDate === dateStr;
          const hasHoliday = dayEvents.some((e) => e.category === 'holiday' || e.isOfficialHoliday);

          return (
            <div
              key={dateStr}
              onDragOver={onRescheduleEvent ? (e) => handleDragOver(e, dateStr) : undefined}
              onDragLeave={onRescheduleEvent ? (e) => handleDragLeave(e, dateStr) : undefined}
              onDrop={onRescheduleEvent ? (e) => handleDrop(e, dateStr) : undefined}
              className={`border rounded-xl p-4 transition-all relative overflow-hidden ${
                isDragOver
                  ? 'border-2 border-dashed border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/80 shadow-md ring-2 ring-emerald-500/30'
                  : hasHoliday
                  ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/30 dark:bg-rose-950/20'
                  : isToday
                  ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/30 ring-1 ring-emerald-500/40 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {dayEvents.length > 1 && (
                <div
                  className="h-1.5 w-full absolute top-0 inset-x-0 z-10"
                  style={{
                    background: `linear-gradient(90deg, ${Array.from(
                      new Set(
                        dayEvents.map(
                          (e) => (CATEGORIES_CONFIG[e.category] || CATEGORIES_CONFIG.academic).printBg || '#15803d'
                        )
                      )
                    ).join(', ')})`,
                  }}
                  title={`${dayEvents.length} Agenda (Gradasi Warna Agenda)`}
                />
              )}

              {/* Day Row Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div
                    className={`text-center px-2.5 py-1 rounded-lg ${
                      dayEvents.length > 1
                        ? 'text-white font-black shadow-2xs ring-1 ring-white/30'
                        : hasHoliday
                        ? 'bg-red-600 text-white font-bold shadow-2xs'
                        : isToday
                        ? 'bg-emerald-700 dark:bg-emerald-800 text-white font-bold'
                        : idx === 0
                        ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold'
                    }`}
                    style={
                      dayEvents.length > 1
                        ? {
                            background: `linear-gradient(135deg, ${Array.from(
                              new Set(
                                dayEvents.map(
                                  (e) => (CATEGORIES_CONFIG[e.category] || CATEGORIES_CONFIG.academic).printBg || '#15803d'
                                )
                              )
                            ).join(', ')})`,
                          }
                        : undefined
                    }
                  >
                    <span className="text-xs block leading-tight">{dayName}</span>
                    <span className="text-sm block tabular-nums leading-tight">{dayNumber}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-slate-100 block">
                        {formatIndonesianDate(dateStr, { withDayName: false })}
                      </span>
                      {isKBM && (
                        <span
                          className="px-1.5 py-0.2 rounded text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-950 dark:bg-amber-950/90 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/60 shadow-2xs"
                          title="Hari KBM (Kegiatan Belajar Mengajar: Senin–Jumat, Non-Libur)"
                        >
                          KBM
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {dayEvents.length === 0
                        ? (isKBM ? 'Kegiatan Belajar Mengajar (KBM) Reguler' : 'Tidak Ada Agenda Khusus')
                        : `${dayEvents.length} Agenda Khusus`}
                    </span>
                  </div>

                  {dayEvents.length > 1 && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white shadow-2xs"
                      style={{
                        background: `linear-gradient(135deg, ${Array.from(
                          new Set(
                            dayEvents.map(
                              (e) => (CATEGORIES_CONFIG[e.category] || CATEGORIES_CONFIG.academic).printBg || '#15803d'
                            )
                          )
                        ).join(', ')})`,
                      }}
                    >
                      {dayEvents.length} Agenda (Gradasi Warna)
                    </span>
                  )}

                  {isToday && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-700 text-white ml-2">
                      Hari Ini
                    </span>
                  )}

                  {isDragOver && (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-700 text-white animate-pulse ml-2 shadow-xs">
                      Lepaskan untuk menjadwalkan ke {dayName}
                    </span>
                  )}
                </div>

                {onSelectDate && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSelectDate(dateStr)}
                      className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 font-semibold px-2 py-1 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Events for this Day */}
              {dayEvents.length === 0 ? (
                <div className="py-3 text-xs text-slate-400 dark:text-slate-500 italic flex items-center justify-between">
                  <span>
                    {onRescheduleEvent
                      ? 'Tidak ada agenda khusus. Anda dapat menarik agenda dari hari lain ke sini.'
                      : 'Tidak ada agenda khusus pada hari ini.'}
                  </span>
                  {isDragOver && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold text-xs not-italic">
                      Lepaskan agenda di sini ↓
                    </span>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                  {dayEvents.map((evt) => {
                    const isHolidayEvt = evt.category === 'holiday' || evt.isOfficialHoliday;
                    const cat = CATEGORIES_CONFIG[evt.category] || CATEGORIES_CONFIG.academic;
                    const isBeingDragged = draggingEventId === evt.id;
                    const isSearchMatch = Boolean(
                      searchQuery?.trim() &&
                      ((evt.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                       (evt.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                       (evt.location || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                       (evt.audience || '').toLowerCase().includes(searchQuery.toLowerCase()))
                    );

                    return (
                      <div
                        key={evt.id}
                        draggable={Boolean(onRescheduleEvent)}
                        onDragStart={onRescheduleEvent ? (e) => handleDragStart(e, evt) : undefined}
                        onDragEnd={onRescheduleEvent ? handleDragEnd : undefined}
                        onClick={() => onSelectEvent(evt, dateStr)}
                        title={
                          onRescheduleEvent
                            ? 'Tahan & geser untuk menjadwalkan ulang ke tanggal lain'
                            : 'Klik untuk melihat rincian agenda'
                        }
                        className={`p-3 rounded-xl border transition-all ${
                          onRescheduleEvent ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                        } hover:shadow-xs select-none group/card ${cat.borderColor} bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600 ${
                          isSearchMatch
                            ? 'ring-2 ring-amber-400 border-amber-400 shadow-md'
                            : ''
                        } ${
                          isBeingDragged ? 'opacity-40 border-dashed border-emerald-500 scale-98' : ''
                        }`}
                      >
                        {(() => {
                          const classes = getEventClasses(evt);
                          const classLabel = classes.length === 3 ? 'Kelas X, XI, XII' : classes.map((c) => `Kelas ${c}`).join(', ');
                          return (
                            <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {onRescheduleEvent && (
                                  <GripVertical className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover/card:text-slate-600 dark:group-hover/card:text-slate-300 shrink-0" />
                                )}
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-2xs flex items-center gap-1 ${cat.bgSolid}`}
                                >
                                  <span>{cat.label}</span>
                                </span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-amber-400 text-slate-950 border border-amber-300 shadow-2xs">
                                  🎓 {classLabel}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                                <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                                {evt.startTime && evt.endTime
                                  ? `${evt.startTime} – ${evt.endTime} WITA`
                                  : 'Sepanjang Hari'}
                              </span>
                            </div>
                          );
                        })()}

                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs sm:text-sm leading-snug line-clamp-2">
                          <HighlightText text={evt.title} query={searchQuery} />
                        </h4>

                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                          <HighlightText text={evt.description} query={searchQuery} />
                        </p>

                        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                          <div className="flex items-center gap-1 text-slate-700 dark:text-slate-200">
                            <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span className="truncate max-w-[150px]">{evt.location}</span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Users className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span className="truncate max-w-[150px]">{evt.audience}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
