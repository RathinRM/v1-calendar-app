import { MapPin } from 'lucide-react';
import { CalendarEvent, CATEGORY_MAP } from '../types/calendar';
import {
  formatDateKey,
  formatHourLabel,
  formatTimeDisplay,
  isToday,
  pad2,
  timeToMinutes,
} from '../utils/dateUtils';

interface DayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onSelectSlot: (dateKey: string, startTime: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 64;

export function DayView({
  currentDate,
  events,
  onSelectSlot,
  onSelectEvent,
}: DayViewProps) {
  const dateKey = formatDateKey(currentDate);
  const today = isToday(currentDate);
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const dayEvents = events.filter((e) => e.date === dateKey);
  const allDayEvents = dayEvents.filter((e) => e.allDay);
  const timedEvents = dayEvents.filter((e) => !e.allDay);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white dark:bg-slate-950">
      {allDayEvents.length > 0 && (
        <div className="flex items-start gap-3 border-b bg-slate-50/60 px-4 py-2.5 dark:bg-slate-900/40">
          <span className="w-16 shrink-0 pt-1 text-[11px] font-semibold uppercase text-slate-400">
            All day
          </span>
          <div className="flex flex-1 flex-wrap gap-2">
            {allDayEvents.map((event) => {
              const cat = CATEGORY_MAP[event.category];
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onSelectEvent(event)}
                  className={`rounded-lg border-l-4 px-3 py-1.5 text-left text-xs font-semibold ${cat.cardClass} ${cat.borderClass}`}
                >
                  {event.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="relative grid grid-cols-[72px_1fr]">
          <div className="border-r">
            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: HOUR_HEIGHT }}
                className="pr-3 text-right text-xs text-slate-400"
              >
                <span className="relative -top-2">{hour > 0 ? formatHourLabel(hour) : ''}</span>
              </div>
            ))}
          </div>

          <div className="relative">
            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: HOUR_HEIGHT }}
                onClick={() => onSelectSlot(dateKey, `${pad2(hour)}:00`)}
                className="cursor-pointer border-b transition hover:bg-blue-50/40 dark:hover:bg-blue-950/20"
              />
            ))}

            {today && (
              <div
                style={{ top: `${(nowMinutes / 60) * HOUR_HEIGHT}px` }}
                className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
              >
                <span className="-ml-1.5 h-3 w-3 rounded-full bg-rose-500" />
                <div className="h-[2px] flex-1 bg-rose-500" />
              </div>
            )}

            {timedEvents.map((event) => {
              const startMins = timeToMinutes(event.startTime);
              const endMins = Math.max(startMins + 30, timeToMinutes(event.endTime));
              const top = (startMins / 60) * HOUR_HEIGHT;
              const height = Math.max(36, ((endMins - startMins) / 60) * HOUR_HEIGHT - 3);
              const cat = CATEGORY_MAP[event.category];

              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEvent(event);
                  }}
                  style={{ top: `${top}px`, height: `${height}px` }}
                  className={`absolute inset-x-3 z-[5] overflow-hidden rounded-lg border-l-4 px-3 py-1.5 text-left shadow-sm transition ${cat.cardClass} ${cat.borderClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{event.title}</span>
                    <span className="shrink-0 text-xs opacity-80">
                      {formatTimeDisplay(event.startTime)} - {formatTimeDisplay(event.endTime)}
                    </span>
                  </div>
                  {event.location && height >= 52 && (
                    <div className="mt-0.5 flex items-center gap-1 truncate text-xs opacity-75">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
