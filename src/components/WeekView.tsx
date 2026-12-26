import { CalendarEvent, CATEGORY_MAP } from '../types/calendar';
import {
  WEEKDAYS_SHORT,
  formatDateKey,
  formatHourLabel,
  formatTimeDisplay,
  getWeekDays,
  isToday,
  pad2,
  timeToMinutes,
} from '../utils/dateUtils';

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onSelectSlot: (dateKey: string, startTime: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 60;

export function WeekView({
  currentDate,
  events,
  onSelectSlot,
  onSelectEvent,
}: WeekViewProps) {
  const days = getWeekDays(currentDate);
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white dark:bg-slate-950">
      <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b bg-slate-50/80 dark:bg-slate-900/60">
        <div className="border-r p-2 text-[11px] font-medium text-slate-400">Time</div>
        {days.map((day) => {
          const today = isToday(day);
          return (
            <div key={formatDateKey(day)} className="border-r py-2 text-center last:border-r-0">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {WEEKDAYS_SHORT[day.getDay()]}
              </div>
              <div
                className={`mx-auto mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                  today
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {day.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b bg-slate-50/40 dark:bg-slate-900/30">
        <div className="flex items-center justify-center border-r px-1 py-1.5 text-[10px] font-medium uppercase text-slate-400">
          All day
        </div>
        {days.map((day) => {
          const key = formatDateKey(day);
          const allDayEvents = events.filter((e) => e.date === key && e.allDay);
          return (
            <div key={key} className="min-h-[34px] space-y-1 border-r p-1 last:border-r-0">
              {allDayEvents.map((event) => {
                const cat = CATEGORY_MAP[event.category];
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => onSelectEvent(event)}
                    className={`block w-full truncate rounded border-l-2 px-1.5 py-0.5 text-left text-xs font-medium ${cat.cardClass} ${cat.borderClass}`}
                  >
                    {event.title}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="relative grid grid-cols-[64px_repeat(7,1fr)]">
          <div className="border-r">
            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: HOUR_HEIGHT }}
                className="relative pr-2 text-right text-[11px] text-slate-400"
              >
                <span className="relative -top-2">{hour > 0 ? formatHourLabel(hour) : ''}</span>
              </div>
            ))}
          </div>

          {days.map((day) => {
            const key = formatDateKey(day);
            const today = isToday(day);
            const timedEvents = events.filter((e) => e.date === key && !e.allDay);

            return (
              <div key={key} className="relative border-r last:border-r-0">
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: HOUR_HEIGHT }}
                    onClick={() => onSelectSlot(key, `${pad2(hour)}:00`)}
                    className="cursor-pointer border-b transition hover:bg-blue-50/40 dark:hover:bg-blue-950/20"
                  />
                ))}

                {today && (
                  <div
                    style={{ top: `${(nowMinutes / 60) * HOUR_HEIGHT}px` }}
                    className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                  >
                    <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <div className="h-[2px] flex-1 bg-rose-500" />
                  </div>
                )}

                {timedEvents.map((event) => {
                  const startMins = timeToMinutes(event.startTime);
                  const endMins = Math.max(startMins + 30, timeToMinutes(event.endTime));
                  const top = (startMins / 60) * HOUR_HEIGHT;
                  const height = Math.max(26, ((endMins - startMins) / 60) * HOUR_HEIGHT - 2);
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
                      className={`absolute inset-x-1 z-[5] overflow-hidden rounded-md border-l-4 px-2 py-1 text-left text-xs shadow-sm transition ${cat.cardClass} ${cat.borderClass}`}
                    >
                      <div className="truncate font-semibold">{event.title}</div>
                      {height >= 40 && (
                        <div className="truncate text-[10px] opacity-80">
                          {formatTimeDisplay(event.startTime)} - {formatTimeDisplay(event.endTime)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
