import React, { useEffect } from 'react';
import {
  Calendar,
  Clock,
  Download,
  ExternalLink,
  MapPin,
  Repeat,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { AcademicEvent } from '../types.ts';
import {
  CATEGORIES_CONFIG,
  formatDateRange,
  formatIndonesianDate,
  generateICalFile,
  getEventClasses,
  getEventsForDate,
} from '../utils/calendarUtils.ts';

interface EventDetailModalProps {
  event: AcademicEvent | null;
  events?: AcademicEvent[];
  /** Tanggal yang diklik di kalender. Tanpa ini dipakai tanggal mulai agenda. */
  date?: string | null;
  onClose: () => void;
  onSelectEvent?: (event: AcademicEvent) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  events = [],
  date,
  onClose,
  onSelectEvent,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!event) return null;

  const cat = CATEGORIES_CONFIG[event.category] || CATEGORIES_CONFIG.academic;

  // Generate Google Calendar Link
  const getGoogleCalendarUrl = () => {
    const sDate = event.startDate.replace(/-/g, '');
    const [ey, em, ed] = event.endDate.split('-').map(Number);
    const nextDay = new Date(ey, em - 1, ed + 1);
    const eDate = nextDay.toISOString().slice(0, 10).replace(/-/g, '');

    const details = encodeURIComponent(
      `${event.description}\n\nPeserta: ${event.audience}\nLokasi: ${event.location}\nSMK IT Ibnul Qayyim Makassar`
    );
    const title = encodeURIComponent(event.title);
    const loc = encodeURIComponent(event.location);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${sDate}/${eDate}&details=${details}&location=${loc}`;
  };

  const focusDate = date && date >= event.startDate && date <= event.endDate ? date : event.startDate;
  const sameDateEvents = getEventsForDate(events, focusDate);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-modal-backdrop"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border-2 border-brand-900/20 dark:border-emerald-800/60 relative animate-modal-slide-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 z-10"
          title="Tutup (Esc)"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tanggal yang diklik, untuk agenda beberapa hari */}
        {date && sameDateEvents.length <= 1 && event.startDate !== event.endDate && (
          <div className="mb-3 mr-8 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            {formatIndonesianDate(focusDate, { withDayName: true })}
          </div>
        )}

        {/* Multi-Agenda Switcher on Same Date */}
        {sameDateEvents.length > 1 && (
          <div className="mb-4 pr-8 p-3 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{sameDateEvents.length} Agenda pada Tanggal Ini ({formatIndonesianDate(focusDate)})</span>
              </span>
            </div>

            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {sameDateEvents.map((item) => {
                const isCurrent = item.id === event.id;
                const classes = getEventClasses(item);
                const classText = classes.length === 3 ? 'Kelas X, XI, XII' : classes.map((c) => `Kelas ${c}`).join(', ');

                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectEvent && onSelectEvent(item)}
                    className={`p-2 rounded-lg transition-all flex items-center justify-between gap-2 cursor-pointer border ${
                      isCurrent
                        ? 'bg-brand-900 text-white border-brand-900 shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate min-w-0 flex-1">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isCurrent ? 'bg-gold-400' : 'bg-emerald-500'}`} />
                      <span className="text-xs font-bold truncate">{item.title}</span>
                      <span
                        className={`text-[9.5px] font-black px-1.5 py-0.2 rounded shrink-0 ${
                          isCurrent
                            ? 'bg-gold-400 text-slate-950'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                        }`}
                      >
                        🎓 {classText}
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Category, Class & Recurring Pills */}
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold ${cat.bgBadge}`}>
            {cat.label}
          </span>
          {getEventClasses(event).map((cls, idx) => (
            <span
              key={`${cls}-${idx}`}
              className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                cls === 'X'
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800'
                  : cls === 'XI'
                  ? 'bg-sky-100 dark:bg-sky-950 text-sky-900 dark:text-sky-200 border border-sky-300 dark:border-sky-800'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
              }`}
            >
              Kelas {cls}
            </span>
          ))}
          {event.isRecurring && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800">
              <Repeat className="w-3 h-3 text-brand-900 dark:text-emerald-400" />
              <span>
                {event.sessionIndex && event.totalSessions
                  ? `Sesi ${event.sessionIndex} dari ${event.totalSessions}`
                  : 'Agenda Berulang'}
              </span>
            </span>
          )}
        </div>

        {/* Event Title */}
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {event.title}
        </h3>

        {/* Meta Info Grid */}
        <div className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 border-y border-slate-100 dark:border-slate-800 py-3.5">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {formatDateRange(event.startDate, event.endDate)}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>
              {event.startTime && event.endTime
                ? `${event.startTime} – ${event.endTime} WITA`
                : 'Jadwal Penuh Sekolah'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{event.location || 'Kampus SMK IT Ibnul Qayyim Makassar'}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="font-medium text-slate-800 dark:text-slate-200">Sasaran Peserta: {event.audience}</span>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4">
          <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
            Rincian & Keterangan Kegiatan
          </h4>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-800/80 p-3.5 rounded-xl border border-slate-100 dark:border-slate-700">
            {event.description}
          </p>
        </div>

        {/* Quick Sync actions */}
        <div className="mt-4 p-3 bg-emerald-50/60 dark:bg-emerald-950/40 rounded-xl border border-brand-900/20 dark:border-emerald-800/60 space-y-2">
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
            Sinkronisasi ke Kalender Pribadi:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={getGoogleCalendarUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-brand-900 dark:text-emerald-300 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 font-bold px-3 py-1.5 rounded-lg border border-brand-900/30 dark:border-emerald-700 transition-all shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-brand-900 dark:text-emerald-400" />
              <span>Buka di Google Calendar</span>
            </a>

            <button
              onClick={() => generateICalFile([event], `${event.title.replace(/[^a-zA-Z0-9]/g, '-')}.ics`)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-900 bg-gold-400 hover:bg-gold-500 font-bold px-3 py-1.5 rounded-lg transition-all shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-950" />
              <span>Unduh File .ics Agenda Ini</span>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={`mt-6 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 justify-end`}>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

