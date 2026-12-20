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
import { Footer } from './components/Footer.tsx';
import { useDarkMode } from './hooks/useDarkMode.ts';
import { academicStartYear, academicYearOf, isInAcademicYear } from './utils/academicYear.ts';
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
  // Data kegiatan: selalu sama dengan data resmi di kode (src/data/seedEvents.ts),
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

  const { isDarkMode, toggleDarkMode } = useDarkMode();

  // View & Navigation State (Default to Current Running Period & Year View)
  const [currentView, setCurrentView] = useState<CalendarView>('year');
  const [viewDirection, setViewDirection] = useState<number>(1);
  const [academicYear, setAcademicYear] = useState<string>(() => {
    // Data kalender dimulai TA 2026/2027, jadi sisa TA 2025/2026 langsung menampilkan TA berikutnya.
    const current = academicYearOf(new Date());
    return current === '2025/2026' ? '2026/2027' : current;
  });
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(() => new Date().getMonth());
  const [semester, setSemester] = useState<SemesterFilter>('all');
  const [classFilter, setClassFilter] = useState<ClassFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals State
  const [selectedEvent, setSelectedEvent] = useState<AcademicEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const selectEvent = (evt: AcademicEvent, date?: string) => {
    setSelectedEvent(evt);
    setSelectedDate(date ?? null);
  };
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isHebMatrixOpen, setIsHebMatrixOpen] = useState<boolean>(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);

  // Browser H-1 Event Notification System Hook
  const {
    permission: notificationPermission,
    requestPermission,
    tomorrowEvents,
    sendTestNotification,
  } = useEventNotifications({
    events,
    todayStr: TODAY_STR,
    onSelectEvent: (evt) => selectEvent(evt),
  });

  // Filtering Logic (Dynamically filtered by Academic Year, Semester, Class, and Category)
  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return deduplicateEvents(
      events.filter((evt) => {
        if (!isInAcademicYear(evt, academicYear)) return false;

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
        if (query) {
          const haystack = [evt.title, evt.description, evt.location, evt.audience];
          if (!haystack.some((text) => (text || '').toLowerCase().includes(query))) return false;
        }

        return true;
      })
    );
  }, [events, academicYear, semester, classFilter, categoryFilter, searchQuery]);

  // Event counts for category & class buttons (strictly scoped to selected academic year)
  const eventsCountByCategory = useMemo(() => {
    const baseList = events.filter(
      (e) =>
        isInAcademicYear(e, academicYear) &&
        (semester === 'all' || e.semester === semester) &&
        (classFilter === 'all' || getEventClasses(e).includes(classFilter)),
    );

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
    const baseList = events.filter(
      (e) => isInAcademicYear(e, academicYear) && (semester === 'all' || e.semester === semester),
    );

    return {
      all: baseList.length,
      X: baseList.filter((e) => getEventClasses(e).includes('X')).length,
      XI: baseList.filter((e) => getEventClasses(e).includes('XI')).length,
      XII: baseList.filter((e) => getEventClasses(e).includes('XII')).length,
    };
  }, [events, academicYear, semester]);

  // Navigation Handlers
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
      const targetStart = academicStartYear(academicYear) + delta;
      handleChangeAcademicYear(`${targetStart}/${targetStart + 1}`);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    setAcademicYear(academicYearOf(now));
  };

  const handleChangeAcademicYear = (newYear: string) => {
    setAcademicYear(newYear);
    const now = new Date();
    if (newYear === academicYearOf(now)) {
      setCurrentYear(now.getFullYear());
      setCurrentMonth(now.getMonth());
    } else {
      setCurrentYear(academicStartYear(newYear));
      setCurrentMonth(6); // Juli, awal semester ganjil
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
    handleViewChange('month');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setSemester('all');
    setClassFilter('all');
  };

  return (
    <div className="flex min-h-screen flex-col bg-page-glow transition-colors duration-200">
      {/* Header */}
      <Header
        academicYear={academicYear}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenPrint={() => setIsPrintModalOpen(true)}
        onExportICal={() => setIsExportModalOpen(true)}
        onOpenNotificationModal={() => setIsNotificationModalOpen(true)}
        tomorrowEventsCount={tomorrowEvents.length}
      />

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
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
            onSelectEvent={selectEvent}
            onChangeSemester={(sem) => setSemester(sem)}
            onChangeClassFilter={(cls) => setClassFilter(cls)}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            {/* Main Calendar View Area */}
            <section className="lg:col-span-3 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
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
                    onResetFilters={resetFilters}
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
                          onSelectEvent={selectEvent}
                        />
                      )}

                      {currentView === 'year' && (
                        <YearView
                          academicYear={academicYear}
                          events={filteredEvents}
                          todayStr={TODAY_STR}
                          searchQuery={searchQuery}
                          onSelectEvent={selectEvent}
                          onJumpToMonth={handleJumpToMonth}
                        />
                      )}

                      {currentView === 'week' && (
                        <WeekView
                          centerDateStr={`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-28`}
                          events={filteredEvents}
                          todayStr={TODAY_STR}
                          searchQuery={searchQuery}
                          onSelectEvent={selectEvent}
                        />
                      )}

                      {currentView === 'agenda' && (
                        <AgendaView
                          events={filteredEvents}
                          todayStr={TODAY_STR}
                          searchQuery={searchQuery}
                          onResetFilters={resetFilters}
                          onSelectEvent={selectEvent}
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
              onSelectEvent={selectEvent}
            />
          </div>
        )}
      </main>

      <Footer />

      {/* Modals */}
      <EventDetailModal
        event={selectedEvent}
        events={events}
        date={selectedDate}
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
        onSelectEvent={selectEvent}
      />

      {/* Offline Connectivity Status Indicator */}
      <OfflineIndicator />

    </div>
  );
}
