import { CalendarEvent } from '../types/calendar';
import { addDays, formatDateKey } from './dateUtils';

const EVENTS_STORAGE_KEY = 'v1_calendar_events';
const THEME_STORAGE_KEY = 'v1_calendar_theme';

function createSeedEvents(): CalendarEvent[] {
  const today = new Date();
  return [
    {
      id: 'seed-1',
      title: 'Weekly Product Sync',
      date: formatDateKey(today),
      startTime: '10:00',
      endTime: '11:00',
      allDay: false,
      category: 'meeting',
      location: 'Google Meet',
      description: 'Review sprint milestones, blockers, and v1 release checklist.',
    },
    {
      id: 'seed-2',
      title: 'Deep Work: Architecture Spec',
      date: formatDateKey(today),
      startTime: '14:00',
      endTime: '16:00',
      allDay: false,
      category: 'focus',
      location: 'Desk',
      description: 'Draft component contracts and state persistence layer.',
    },
    {
      id: 'seed-3',
      title: 'Evening Run',
      date: formatDateKey(addDays(today, 1)),
      startTime: '18:00',
      endTime: '19:00',
      allDay: false,
      category: 'health',
      location: 'Park Loop',
      description: '5K easy pace run.',
    },
    {
      id: 'seed-4',
      title: 'Q1 Roadmap Planning',
      date: formatDateKey(addDays(today, 2)),
      startTime: '09:30',
      endTime: '11:30',
      allDay: false,
      category: 'work',
      location: 'Conference Room B',
      description: 'Finalize priorities and deliverables for upcoming quarter.',
    },
    {
      id: 'seed-5',
      title: 'Team Offsite Day',
      date: formatDateKey(addDays(today, 4)),
      startTime: '09:00',
      endTime: '17:00',
      allDay: true,
      category: 'personal',
      location: 'Downtown Studio',
      description: 'All-day planning workshop and team lunch.',
    },
  ];
}

export function loadEvents(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedEvents();
      saveEvents(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return createSeedEvents();
  }
}

export function saveEvents(events: CalendarEvent[]): void {
  try {
    localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function exportEventsToIcs(events: CalendarEvent[]): void {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//v1 Calendar App//EN',
    'CALSCALE:GREGORIAN',
  ];

  for (const event of events) {
    const compactDate = event.date.replace(/-/g, '');
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${event.id}@v1-calendar-app`);
    lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
    if (event.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${compactDate}`);
    } else {
      const start = `${compactDate}T${event.startTime.replace(':', '')}00`;
      const end = `${compactDate}T${event.endTime.replace(':', '')}00`;
      lines.push(`DTSTART:${start}`);
      lines.push(`DTEND:${end}`);
    }
    if (event.location) {
      lines.push(`LOCATION:${escapeIcsText(event.location)}`);
    }
    if (event.description) {
      lines.push(`DESCRIPTION:${escapeIcsText(event.description)}`);
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'v1-calendar-events.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
