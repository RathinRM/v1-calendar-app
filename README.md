# v1 Calendar App

A fast, clean, responsive Calendar application built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## Features

- **Multiple Views**: Switch seamlessly between **Month**, **Week**, **Day**, and **Agenda** views.
- **Full Event Management**: Create, edit, and delete events with support for all-day events, start/end times, locations, descriptions, and color-coded categories.
- **Mini Calendar & Navigation**: Jump to any date from the sidebar mini calendar or navigate with Today / Previous / Next controls.
- **Category Filters & Search**: Toggle categories (Work, Personal, Meeting, Focus, Health) and search events in real time.
- **Persistence & Export**: Events and theme preferences persist in `localStorage`, with one-click `.ics` (iCalendar) export.
- **Light & Dark Mode**: Built-in theme toggle with persistent user preference.

## Getting Started

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── components/
│   ├── AgendaView.tsx
│   ├── DayView.tsx
│   ├── EventModal.tsx
│   ├── Header.tsx
│   ├── MonthView.tsx
│   ├── Sidebar.tsx
│   └── WeekView.tsx
├── types/
│   └── calendar.ts
├── utils/
│   ├── dateUtils.ts
│   └── storage.ts
├── App.tsx
├── index.css
└── main.tsx
```
