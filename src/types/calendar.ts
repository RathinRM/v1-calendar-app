export type CalendarView = 'month' | 'week' | 'day' | 'agenda';

export type CategoryId = 'work' | 'personal' | 'meeting' | 'focus' | 'health';

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  dotClass: string;
  badgeClass: string;
  cardClass: string;
  borderClass: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm (24-hour) */
  startTime: string;
  /** HH:mm (24-hour) */
  endTime: string;
  allDay: boolean;
  category: CategoryId;
  location?: string;
  description?: string;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'work',
    label: 'Work',
    dotClass: 'bg-blue-500',
    badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-200',
    cardClass: 'bg-blue-500/15 hover:bg-blue-500/25 text-blue-900 dark:text-blue-100',
    borderClass: 'border-l-blue-500',
  },
  {
    id: 'meeting',
    label: 'Meetings',
    dotClass: 'bg-violet-500',
    badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-200',
    cardClass: 'bg-violet-500/15 hover:bg-violet-500/25 text-violet-900 dark:text-violet-100',
    borderClass: 'border-l-violet-500',
  },
  {
    id: 'focus',
    label: 'Focus',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200',
    cardClass: 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 dark:text-amber-100',
    borderClass: 'border-l-amber-500',
  },
  {
    id: 'personal',
    label: 'Personal',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200',
    cardClass: 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-900 dark:text-emerald-100',
    borderClass: 'border-l-emerald-500',
  },
  {
    id: 'health',
    label: 'Health',
    dotClass: 'bg-rose-500',
    badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200',
    cardClass: 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-900 dark:text-rose-100',
    borderClass: 'border-l-rose-500',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryConfig> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryConfig>
);
