import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AgendaView } from './components/AgendaView.tsx';
import { ControlsBar } from './components/ControlsBar.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { EventDetailModal } from './components/EventDetailModal.tsx';
import { ExportICalModal } from './components/ExportICalModal.tsx';
import { Header } from './components/Header.tsx';
import { HebMatrixModal } from './components/HebMatrixModal.tsx';
import { NotificationModal } from './components/NotificationModal.tsx';
import { useEventNotifications } from './hooks/useEventNotifications.ts';
import { MonthView } from './components/MonthView.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { PrintModal } from './components/PrintModal.tsx';
import { StatsBanner } from './components/StatsBanner.tsx';
import { UpcomingSidebar } from './components/UpcomingSidebar.tsx';
import { WeekView } from './components/WeekView.tsx';
import { YearView } from './components/YearView.tsx';
import { EmptyState } from './components/EmptyState.tsx';
import { kegiatanResmi } from './data/kegiatanResmi.ts';
import { AcademicEvent, CalendarView, ClassFilter, EventCategory, SemesterFilter } from './types.ts';
import {
  CATEGORIES_CONFIG,
  deduplicateEvents,
  formatDateToISO,
  getEventClasses,
} from './utils/calendarUtils.ts';
const TODAY_STR = formatDateToISO(new Date());

const VIEW_ORDER: Record<CalendarView, number> = {
  year: 0,
  month: 1,
  week: 2,
  agenda: 3,
  dashboard: 4,
};

export default function App() {
  // 1. Data kegiatan: selalu sama dengan data resmi di kode (src/data/seedEvents.ts),
  // sama persis dengan isi `kaldik-sinkron.json` yang disalin ke SIMPEL IQIS (lihat SINKRON-SIMPEL.md).
  // Perubahan kalender dilakukan lewat kode, bukan dari browser.
  const events = useMemo<AcademicEvent[]>(() => kegiatanResmi(), []);

  // Bersihkan salinan kalender & data PIN lama yang dulu disimpan di browser pengunjung.
  useEffect(() => {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('smk_it_kalender_events') || key.startsWith('smk_it_admin_')) {
          localStorage.removeItem(key);
        }
      }
    } catch (e) {
      console.error('Failed to clean legacy storage', e);
    }
  }, []);

  // Dark Mode State & Effect (Default to light mode when opening for the first time)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('smk_it_kalender_theme');
      if (saved !== null) {
        return saved === 'dark';
      }
      return false;
    } catch (e) {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('smk_it_kalender_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('smk_it_kalender_theme', 'light');
      }
    } catch (e) {
      console.error('Failed to update theme mode', e);
    }
  }, [isDarkMode]);

  // 2. View & Navigation State (Default to Current Running Period & Year View)
  const [currentView, setCurrentView] = useState<CalendarView>('year');
  const [viewDirection, setViewDirection] = useState<number>(1);
  const [academicYear, setAcademicYear] = useState<string>(() => {
    const now = new Date();
    const curY = now.getFullYear();
    const curM = now.getMonth();
    const computed = curM >= 6 ? `${curY}/${curY + 1}` : `${curY - 1}/${curY}`;
    return computed === '2025/2026' ? '2026/2027' : computed;
  });
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(() => new Date().getMonth());
  const [semester, setSemester] = useState<SemesterFilter>('all');
  const [classFilter, setClassFilter] = useState<ClassFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 3. Modals State
  const [selectedEvent, setSelectedEvent] = useState<AcademicEvent | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isHebMatrixOpen, setIsHebMatrixOpen] = useState<boolean>(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);

  // 4. Browser H-1 Event Notification System Hook
  const {
    permission: notificationPermission,
    requestPermission,
    tomorrowEvents,
    sendTestNotification,
  } = useEventNotifications({
    events,
    todayStr: TODAY_STR,
    onSelectEvent: (evt) => setSelectedEvent(evt),
  });

  // 6. Filtering Logic (Dynamically filtered by Academic Year, Semester, Class, and Category)
  const filteredEvents = useMemo(() => {
    const [startYearStr, endYearStr] = academicYear.split('/');
    const startYear = parseInt(startYearStr, 10) || 2025;
    const endYear = parseInt(endYearStr, 10) || startYear + 1;
    const academicStartISO = `${startYear}-07-01`;
    const academicEndISO = `${endYear}-06-30`;

    return deduplicateEvents(
      events.filter((evt) => {
        // Academic Year Filter
        const matchYear = evt.academicYear
          ? evt.academicYear === academicYear
          : evt.startDate >= academicStartISO && evt.startDate <= academicEndISO;
        if (!matchYear) return false;

        // Semester filter
        if (semester !== 'all' && evt.semester !== semester) return false;

        // Class Level filter (Kelas X, XI, XII)
        if (classFilter !== 'all') {
          const eventClasses = getEventClasses(evt);
          if (!eventClasses.includes(classFilter)) return false;
        }

        // Category filter
        if (categoryFilter !== 'all') {
          if (categoryFilter === 'kbm' && evt.category !== 'kbm' && evt.category !== 'academic') return false;
          if (categoryFilter === 'school' && evt.category !== 'school' && evt.category !== 'teacher') return false;
          if (categoryFilter !== 'kbm' && categoryFilter !== 'school' && evt.category !== categoryFilter) return false;
        }

        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = (evt.title || '').toLowerCase().includes(q);
          const matchDesc = (evt.description || '').toLowerCase().includes(q);
          const matchLoc = (evt.location || '').toLowerCase().includes(q);
          const matchAud = (evt.audience || '').toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchLoc && !matchAud) return false;
        }

        return true;
      })
    );
  }, [events, academicYear, semester, classFilter, categoryFilter, searchQuery]);

  // Event counts for category & class buttons (strictly scoped to selected academic year)
  const eventsCountByCategory = useMemo(() => {
    const [startYearStr, endYearStr] = academicYear.split('/');
    const startYear = parseInt(startYearStr, 10) || 2025;
    const endYear = parseInt(endYearStr, 10) || startYear + 1;
    const academicStartISO = `${startYear}-07-01`;
    const academicEndISO = `${endYear}-06-30`;

    const baseList = events.filter((e) => {
      const matchYear = e.academicYear
        ? e.academicYear === academicYear
        : e.startDate >= academicStartISO && e.startDate <= academicEndISO;
      
      const matchSemester = semester === 'all' || e.semester === semester;
      const matchClass = classFilter === 'all' || getEventClasses(e).includes(classFilter);
      return matchYear && matchSemester && matchClass;
    });

    return {
      all: baseList.length,
      kbm: baseList.filter((e) => e.category === 'kbm' || e.category === 'academic').length,
      assessment: baseList.filter((e) => e.category === 'assessment').length,
      school: baseList.filter((e) => e.category === 'school' || e.category === 'teacher').length,
      student: baseList.filter((e) => e.category === 'student').length,
      holiday: baseList.filter((e) => e.category === 'holiday').length,
      academic: baseList.filter((e) => e.category === 'academic').length,
      teacher: baseList.filter((e) => e.category === 'teacher').length,
    };
  }, [events, academicYear, semester, classFilter]);

  const eventsCountByClass = useMemo(() => {
    const [startYearStr, endYearStr] = academicYear.split('/');
    const startYear = parseInt(startYearStr, 10) || 2025;
    const endYear = parseInt(endYearStr, 10) || startYear + 1;
    const academicStartISO = `${startYear}-07-01`;
    const academicEndISO = `${endYear}-06-30`;

    const baseList = events.filter((e) => {
      const matchYear = e.academicYear
        ? e.academicYear === academicYear
        : e.startDate >= academicStartISO && e.startDate <= academicEndISO;
      return matchYear && (semester === 'all' || e.semester === semester);
    });

    return {
      all: baseList.length,
      X: baseList.filter((e) => getEventClasses(e).includes('X')).length,
      XI: baseList.filter((e) => getEventClasses(e).includes('XI')).length,
      XII: baseList.filter((e) => getEventClasses(e).includes('XII')).length,
    };
  }, [events, academicYear, semester]);

  // 7. Navigation Handlers
  const handleNavigateMonth = (delta: number) => {
    setViewDirection(delta >= 0 ? 1 : -1);
    if (currentView === 'month' || currentView === 'week') {
      let nextMonth = currentMonth + delta;
      let nextYear = currentYear;
      if (nextMonth > 11) {
        nextMonth = 0;
        nextYear += 1;
      } else if (nextMonth < 0) {
        nextMonth = 11;
        nextYear -= 1;
      }
      setCurrentMonth(nextMonth);
      setCurrentYear(nextYear);
    } else if (currentView === 'year') {
      const [startYearStr] = academicYear.split('/');
      const currentStart = parseInt(startYearStr, 10) || 2025;
      const targetStart = currentStart + delta;
      handleChangeAcademicYear(`${targetStart}/${targetStart + 1}`);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    const curY = now.getFullYear();
    const curM = now.getMonth();
    setCurrentYear(curY);
    setCurrentMonth(curM);
    const targetTA = curM >= 6 ? `${curY}/${curY + 1}` : `${curY - 1}/${curY}`;
    setAcademicYear(targetTA);
  };

  const handleChangeAcademicYear = (newYear: string) => {
    setAcademicYear(newYear);
    const startYear = parseInt(newYear.split('/')[0], 10);
    if (!isNaN(startYear)) {
      const now = new Date();
      const nowYear = now.getFullYear();
      const nowMonth = now.getMonth();
      const nowTA = nowMonth >= 6 ? `${nowYear}/${nowYear + 1}` : `${nowYear - 1}/${nowYear}`;

      if (newYear === nowTA) {
        setCurrentYear(nowYear);
        setCurrentMonth(nowMonth);
      } else {
        setCurrentYear(startYear);
        setCurrentMonth(6); // Juli (Bulan Awal Semester Gasal)
      }
    }
  };

  const handleViewChange = (newView: CalendarView) => {
    if (newView === currentView) return;
    const prevIdx = VIEW_ORDER[currentView] ?? 0;
    const newIdx = VIEW_ORDER[newView] ?? 0;
    setViewDirection(newIdx >= prevIdx ? 1 : -1);
    setCurrentView(newView);
  };

  const handleJumpToMonth = (year: number, month: number) => {
    setCurrentYear(year);
    setCurrentMonth(month);
    const prevIdx = VIEW_ORDER[currentView] ?? 0;
    const newIdx = VIEW_ORDER.month;
    setViewDirection(newIdx >= prevIdx ? 1 : -1);
    setCurrentView('month');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-emerald-200 selection:text-emerald-900 transition-colors duration-200">
      {/* Header */}
      <Header
        academicYear={academicYear}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        onOpenPrint={() => setIsPrintModalOpen(true)}
        onExportICal={() => setIsExportModalOpen(true)}
        onOpenNotificationModal={() => setIsNotificationModalOpen(true)}
        tomorrowEventsCount={tomorrowEvents.length}
      />

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-3.5 sm:py-6 flex-1 w-full space-y-4 sm:space-y-6">
        {/* Quick Stats & Institutional Hero */}
        <StatsBanner
          events={events}
          academicYear={academicYear}
          semester={semester}
          todayStr={TODAY_STR}
          currentYear={currentYear}
          currentMonth={currentMonth}
        />

        {/* Filter & View Switcher Bar */}
        <ControlsBar
          currentView={currentView}
          onChangeView={handleViewChange}
          currentYear={currentYear}
          currentMonth={currentMonth}
          onNavigateMonth={handleNavigateMonth}
          onGoToToday={handleGoToToday}
          academicYear={academicYear}
          onChangeAcademicYear={handleChangeAcademicYear}
          semester={semester}
          onChangeSemester={setSemester}
          classFilter={classFilter}
          onChangeClassFilter={setClassFilter}
          categoryFilter={categoryFilter}
          onChangeCategoryFilter={setCategoryFilter}
          searchQuery={searchQuery}
          onChangeSearchQuery={setSearchQuery}
          eventsCountByCategory={eventsCountByCategory}
          eventsCountByClass={eventsCountByClass}
          onOpenExportICal={() => setIsExportModalOpen(true)}
          onOpenHebMatrix={() => setIsHebMatrixOpen(true)}
        />

        {/* Calendar Grid & Sidebar Columns or Full-Width Dashboard */}
        {currentView === 'dashboard' ? (
          <DashboardView
            events={events}
            academicYear={academicYear}
            semester={semester}
            classFilter={classFilter}
            onSelectEvent={(evt) => setSelectedEvent(evt)}
            onChangeSemester={(sem) => setSemester(sem)}
            onChangeClassFilter={(cls) => setClassFilter(cls)}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            {/* Main Calendar View Area */}
            <section className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-colors">
              {filteredEvents.length === 0 ? (
                <div className="p-6 sm:p-12">
                  <EmptyState
                    type={searchQuery ? 'search' : 'filter'}
                    query={searchQuery}
                    categoryLabel={
                      categoryFilter !== 'all'
                        ? CATEGORIES_CONFIG[categoryFilter]?.label
                        : undefined
                    }
                    onResetFilters={() => {
                      setSearchQuery('');
                      setCategoryFilter('all');
                      setSemester('all');
                      setClassFilter('all');
                    }}
                  />
                </div>
              ) : (
                <div className="relative overflow-visible w-full">
                  <AnimatePresence mode="wait" custom={viewDirection} initial={false}>
                    <motion.div
                      key={`${currentView}-${currentYear}-${currentMonth}-${academicYear}`}
                      custom={viewDirection}
                      variants={{
                        enter: (direction: number) => ({
                          x: direction > 0 ? 32 : -32,
                          opacity: 0,
                        }),
                        center: {
                          x: 0,
                          opacity: 1,
                          transition: {
                            x: { type: 'spring', stiffness: 360, damping: 32 },
                            opacity: { duration: 0.2, ease: 'easeOut' },
                          },
                        },
                        exit: (direction: number) => ({
                          x: direction > 0 ? -32 : 32,
                          opacity: 0,
                          transition: {
                            x: { type: 'spring', stiffness: 360, damping: 32 },
                            opacity: { duration: 0.16, ease: 'easeIn' },
                          },
                        }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="w-full"
                    >
                      {currentView === 'month' && (
                        <MonthView
                          currentYear={currentYear}
                          currentMonth={currentMonth}
                          events={filteredEvents}
                          todayStr={TODAY_STR}
                          searchQuery={searchQuery}
                          onSelectEvent={(evt) => setSelectedEvent(evt)}
                        />
                      )}

                      {currentView === 'year' && (
                        <YearView
                          academicYear={academicYear}
                          events={filteredEvents}
                          todayStr={TODAY_STR}
                          searchQuery={searchQuery}
                          onSelectEvent={(evt) => setSelectedEvent(evt)}
                          onJumpToMonth={handleJumpToMonth}
                        />
                      )}

                      {currentView === 'week' && (
                        <WeekView
                          centerDateStr={`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-28`}
                          events={filteredEvents}
                          todayStr={TODAY_STR}
                          searchQuery={searchQuery}
                          onSelectEvent={(evt) => setSelectedEvent(evt)}
                        />
                      )}

                      {currentView === 'agenda' && (
                        <AgendaView
                          events={filteredEvents}
                          todayStr={TODAY_STR}
                          searchQuery={searchQuery}
                          onResetFilters={() => {
                            setSearchQuery('');
                            setCategoryFilter('all');
                            setSemester('all');
                          }}
                          onSelectEvent={(evt) => setSelectedEvent(evt)}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}
            </section>

            {/* Upcoming Events Sidebar */}
            <UpcomingSidebar
              events={filteredEvents}
              todayStr={TODAY_STR}
              academicYear={academicYear}
              semester={semester}
              onSelectEvent={(evt) => setSelectedEvent(evt)}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 text-xs text-slate-500 dark:text-slate-400 mt-12 no-print transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              © 2026 SMK IT Ibnul Qayyim Makassar · Yayasan Pendidikan Islam Ibnul Qayyim Sudiang Makassar
            </p>
            <p className="text-slate-400 dark:text-slate-500 mt-0.5">
              NPSN: 70031494 · Konsentrasi Keahlian: Rekayasa Perangkat Lunak (RPL) & Bisnis Digital (BD)
            </p>
          </div>
          <p className="text-slate-400 dark:text-slate-500 text-[11px]">
            Jl. Goa Ria Taman Bunga 2, Laikang, Kec. Biringkanaya, Kota Makassar, Sulawesi Selatan 90242 · Telp: 0811 4411 432
          </p>
        </div>
      </footer>

      {/* Modals */}
      <EventDetailModal
        event={selectedEvent}
        events={events}
        onClose={() => setSelectedEvent(null)}
        onSelectEvent={(evt) => setSelectedEvent(evt)}
      />

      <PrintModal
        isOpen={isPrintModalOpen}
        events={events}
        academicYear={academicYear}
        onClose={() => setIsPrintModalOpen(false)}
      />

      <ExportICalModal
        isOpen={isExportModalOpen}
        events={events}
        academicYear={academicYear}
        onClose={() => setIsExportModalOpen(false)}
      />

      <HebMatrixModal
        isOpen={isHebMatrixOpen}
        academicYear={academicYear}
        onClose={() => setIsHebMatrixOpen(false)}
      />

      <NotificationModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
        permission={notificationPermission}
        onRequestPermission={requestPermission}
        onSendTestNotification={sendTestNotification}
        tomorrowEvents={tomorrowEvents}
        onSelectEvent={(evt) => setSelectedEvent(evt)}
      />

      {/* Offline Connectivity Status Indicator */}
      <OfflineIndicator />

    </div>
  );
}


