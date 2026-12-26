import { CalendarEvent, CATEGORY_MAP } from '../types/calendar';
import {
  WEEKDAYS_SHORT,
  formatDateKey,
  formatTimeDisplay,
  getMonthGridDays,
  isToday,
} from '../utils/dateUtils';

interface MonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onSelectDay: (dateKey: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export function MonthView({
  currentDate,
  events,
  onSelectDay,
  onSelectEvent,
}: MonthViewProps) {
  const days = getMonthGridDays(currentDate);

  const eventsByDate = events.reduce<Record<string, CalendarEvent[]>>((acc, event) => {
    if (!acc[event.date]) acc[event.date] = [];
    acc[event.date].push(event);
    return acc;
  }, {});

  Object.values(eventsByDate).forEach((list) =>
    list.sort((a, b) => {
      if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
      return a.startTime.localeCompare(b.startTime);
    })
  );

  return (
    <div className="flex h-full flex-col bg-white dark:bg-slate-950">
      <div className="grid grid-cols-7 border-b bg-slate-50/80 dark:bg-slate-900/60">
        {WEEKDAYS_SHORT.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-7 grid-rows-6">
        {days.map((day) => {
          const key = formatDateKey(day);
          const inMonth = day.getMonth() === currentDate.getMonth();
          const today = isToday(day);
          const dayEvents = eventsByDate[key] || [];
          const visibleEvents = dayEvents.slice(0, 3);
          const hiddenCount = dayEvents.length - visibleEvents.length;

          return (
            <div
              key={key}
              onClick={() => onSelectDay(key)}
              className={`group flex min-h-[112px] cursor-pointer flex-col border-b border-r p-1.5 transition hover:bg-slate-50 dark:hover:bg-slate-900/60 ${
                !inMonth ? 'bg-slate-50/50 dark:bg-slate-950/60' : ''
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                    today
                      ? 'bg-blue-600 font-semibold text-white'
                      : inMonth
                        ? 'text-slate-800 dark:text-slate-200'
                        : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {day.getDate()}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                {visibleEvents.map((event) => {
                  const cat = CATEGORY_MAP[event.category];
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(event);
                      }}
                      className={`flex w-full items-center gap-1.5 truncate rounded-md border-l-2 px-1.5 py-0.5 text-left text-xs transition ${cat.cardClass} ${cat.borderClass}`}
                    >
                      <span className="truncate font-medium">{event.title}</span>
                      {!event.allDay && (
                        <span className="ml-auto hidden shrink-0 text-[10px] opacity-75 xl:inline">
                          {formatTimeDisplay(event.startTime)}
                        </span>
                      )}
                    </button>
                  );
                })}
                {hiddenCount > 0 && (
                  <span className="px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    +{hiddenCount} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
