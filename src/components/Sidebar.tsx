import { ChevronLeft, ChevronRight, Download, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES, CalendarEvent, CategoryId } from '../types/calendar';
import {
  MONTHS_FULL,
  WEEKDAYS_SHORT,
  addMonths,
  formatDateKey,
  getMonthGridDays,
  isSameDay,
  isToday,
} from '../utils/dateUtils';

interface SidebarProps {
  currentDate: Date;
  events: CalendarEvent[];
  activeCategories: Record<CategoryId, boolean>;
  isOpen: boolean;
  onClose: () => void;
  onSelectDate: (date: Date) => void;
  onToggleCategory: (id: CategoryId) => void;
  onCreateEvent: () => void;
  onExportIcs: () => void;
}

export function Sidebar({
  currentDate,
  events,
  activeCategories,
  isOpen,
  onClose,
  onSelectDate,
  onToggleCategory,
  onCreateEvent,
  onExportIcs,
}: SidebarProps) {
  const [miniMonth, setMiniMonth] = useState<Date>(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  );

  const days = getMonthGridDays(miniMonth);
  const eventDates = new Set(events.map((e) => e.date));

  const categoryCounts = CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = events.filter((e) => e.category === cat.id).length;
      return acc;
    },
    {} as Record<CategoryId, number>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white p-4 dark:bg-slate-900">
      <div className="space-y-6">
        <div className="flex items-center justify-between lg:block">
          <button
            type="button"
            onClick={() => {
              onCreateEvent();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Event
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {MONTHS_FULL[miniMonth.getMonth()]} {miniMonth.getFullYear()}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setMiniMonth((m) => addMonths(m, -1))}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMiniMonth((m) => addMonths(m, 1))}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAYS_SHORT.map((d) => (
              <div
                key={d}
                className="py-1 text-[11px] font-medium text-slate-400 dark:text-slate-500"
              >
                {d[0]}
              </div>
            ))}
            {days.map((day) => {
              const key = formatDateKey(day);
              const inMonth = day.getMonth() === miniMonth.getMonth();
              const selected = isSameDay(day, currentDate);
              const today = isToday(day);
              const hasEvent = eventDates.has(key);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onSelectDate(day);
                    onClose();
                  }}
                  className={`relative mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs transition ${
                    selected
                      ? 'bg-blue-600 font-semibold text-white'
                      : today
                        ? 'bg-blue-100 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        : inMonth
                          ? 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                          : 'text-slate-400 hover:bg-slate-100 dark:text-slate-600 dark:hover:bg-slate-800'
                  }`}
                >
                  {day.getDate()}
                  {hasEvent && !selected && (
                    <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-blue-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Calendars
          </h2>
          <div className="space-y-1">
            {CATEGORIES.map((cat) => {
              const checked = activeCategories[cat.id];
              return (
                <label
                  key={cat.id}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition hover:bg-slate-100 dark:hover:bg-slate-800/70"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCategory(cat.id)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className={`h-2.5 w-2.5 rounded-full ${cat.dotClass}`} />
                    <span className="text-slate-700 dark:text-slate-200">{cat.label}</span>
                  </span>
                  <span className="text-xs text-slate-400">{categoryCounts[cat.id]}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <button
          type="button"
          onClick={onExportIcs}
          className="flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Download className="h-3.5 w-3.5" />
          Export .ics Calendar
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r lg:block">{sidebarContent}</aside>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] shadow-xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
