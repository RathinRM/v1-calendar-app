import { useEffect, useMemo, useState } from 'react';
import { AgendaView } from './components/AgendaView';
import { DayView } from './components/DayView';
import { EventModal } from './components/EventModal';
import { Header } from './components/Header';
import { MonthView } from './components/MonthView';
import { Sidebar } from './components/Sidebar';
import { WeekView } from './components/WeekView';
import { CalendarEvent, CalendarView, CategoryId } from './types/calendar';
import { addDays, addMonths, formatDateKey } from './utils/dateUtils';
import { exportEventsToIcs, loadEvents, loadTheme, saveEvents, saveTheme } from './utils/storage';

export default function App() {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [view, setView] = useState<CalendarView>('month');
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadEvents());
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeCategories, setActiveCategories] = useState<Record<CategoryId, boolean>>({
    work: true,
    meeting: true,
    focus: true,
    personal: true,
    health: true,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [draftDate, setDraftDate] = useState<string>(() => formatDateKey(new Date()));
  const [draftStartTime, setDraftStartTime] = useState<string>('09:00');

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  useEffect(() => {
    saveTheme(theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
      if (!activeCategories[event.category]) return false;
      if (!q) return true;
      return (
        event.title.toLowerCase().includes(q) ||
        (event.location && event.location.toLowerCase().includes(q)) ||
        (event.description && event.description.toLowerCase().includes(q))
      );
    });
  }, [events, activeCategories, searchQuery]);

  const handleNavigate = (direction: -1 | 1) => {
    setCurrentDate((prev) => {
      if (view === 'month' || view === 'agenda') return addMonths(prev, direction);
      if (view === 'week') return addDays(prev, direction * 7);
      return addDays(prev, direction);
    });
  };

  const handleOpenCreate = (dateKey?: string, startTime = '09:00') => {
    setEditingEvent(null);
    setDraftDate(dateKey || formatDateKey(currentDate));
    setDraftStartTime(startTime);
    setModalOpen(true);
  };

  const handleOpenEdit = (event: CalendarEvent) => {
    setEditingEvent(event);
    setDraftDate(event.date);
    setDraftStartTime(event.startTime);
    setModalOpen(true);
  };

  const handleSaveEvent = (data: Omit<CalendarEvent, 'id'>, existingId?: string) => {
    if (existingId) {
      setEvents((prev) =>
        prev.map((item) => (item.id === existingId ? { ...data, id: existingId } : item))
      );
    } else {
      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setEvents((prev) => [...prev, { ...data, id }]);
    }
  };

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleCategory = (id: CategoryId) => {
    setActiveCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        currentDate={currentDate}
        view={view}
        searchQuery={searchQuery}
        theme={theme}
        onViewChange={setView}
        onPrev={() => handleNavigate(-1)}
        onNext={() => handleNavigate(1)}
        onToday={() => setCurrentDate(new Date())}
        onSearchChange={setSearchQuery}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onCreateEvent={() => handleOpenCreate()}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          currentDate={currentDate}
          events={events}
          activeCategories={activeCategories}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onSelectDate={(date) => setCurrentDate(date)}
          onToggleCategory={handleToggleCategory}
          onCreateEvent={() => handleOpenCreate()}
          onExportIcs={() => exportEventsToIcs(filteredEvents)}
        />

        <main className="flex-1 overflow-hidden">
          {view === 'month' && (
            <MonthView
              currentDate={currentDate}
              events={filteredEvents}
              onSelectDay={(dateKey) => handleOpenCreate(dateKey)}
              onSelectEvent={handleOpenEdit}
            />
          )}
          {view === 'week' && (
            <WeekView
              currentDate={currentDate}
              events={filteredEvents}
              onSelectSlot={(dateKey, startTime) => handleOpenCreate(dateKey, startTime)}
              onSelectEvent={handleOpenEdit}
            />
          )}
          {view === 'day' && (
            <DayView
              currentDate={currentDate}
              events={filteredEvents}
              onSelectSlot={(dateKey, startTime) => handleOpenCreate(dateKey, startTime)}
              onSelectEvent={handleOpenEdit}
            />
          )}
          {view === 'agenda' && (
            <AgendaView events={filteredEvents} onSelectEvent={handleOpenEdit} />
          )}
        </main>
      </div>

      <EventModal
        isOpen={modalOpen}
        initialEvent={editingEvent}
        defaultDate={draftDate}
        defaultStartTime={draftStartTime}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
      />
    </div>
  );
}
