import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { CalendarEvent, CATEGORY_MAP } from '../types/calendar';
import { formatTimeDisplay, isToday, parseDateKey } from '../utils/dateUtils';

interface AgendaViewProps {
  events: CalendarEvent[];
  onSelectEvent: (event: CalendarEvent) => void;
}

export function AgendaView({ events, onSelectEvent }: AgendaViewProps) {
  const sorted = [...events].sort((a, b) => {
    const dateCmp = a.date.localeCompare(b.date);
    if (dateCmp !== 0) return dateCmp;
    if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
    return a.startTime.localeCompare(b.startTime);
  });

  const grouped = sorted.reduce<Record<string, CalendarEvent[]>>((acc, event) => {
    if (!acc[event.date]) acc[event.date] = [];
    acc[event.date].push(event);
    return acc;
  }, {});

  const dates = Object.keys(grouped);

  if (dates.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <CalendarDays className="mb-3 h-12 w-12 text-slate-300 dark:text-slate-700" />
        <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">
          No matching events
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Create a new event or adjust your search and calendar filters.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-white p-4 dark:bg-slate-950 sm:p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        {dates.map((dateKey) => {
          const dateObj = parseDateKey(dateKey);
          const today = isToday(dateObj);

          return (
            <section key={dateKey} className="space-y-2.5">
              <div className="flex items-center gap-2 border-b pb-2">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                    today
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {dateObj.getDate()}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {dateObj.toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </h3>
                  {today && <span className="text-xs font-medium text-blue-600">Today</span>}
                </div>
              </div>

              <div className="space-y-2">
                {grouped[dateKey].map((event) => {
                  const cat = CATEGORY_MAP[event.category];
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onSelectEvent(event)}
                      className={`flex w-full flex-col gap-1.5 rounded-xl border border-l-4 bg-white p-3.5 text-left shadow-sm transition hover:shadow-md dark:bg-slate-900 ${cat.borderClass}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {event.title}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cat.badgeClass}`}>
                          {cat.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {event.allDay
                            ? 'All day'
                            : `${formatTimeDisplay(event.startTime)} - ${formatTimeDisplay(event.endTime)}`}
                        </span>
                        {event.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {event.location}
                          </span>
                        )}
                      </div>

                      {event.description && (
                        <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                          {event.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
