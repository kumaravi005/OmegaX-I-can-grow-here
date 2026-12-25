"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Download,
  Video,
} from "lucide-react";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
} from "@/backend/lib/calendar";

export interface CalendarEventItem {
  id: string;
  title: string;
  description?: string;
  isoDate: string;
  kind: "1on1" | "group" | "global" | "task";
  timeLabel: string;
  mentorName?: string;
  meetingLink?: string;
}

interface MentorshipCalendarProps {
  events: CalendarEventItem[];
  onEventToast?: (message: string) => void;
}

const KIND_META: Record<
  CalendarEventItem["kind"],
  { label: string; dot: string; badge: string }
> = {
  "1on1": {
    label: "1-on-1 Call",
    dot: "#4F46E5",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  group: {
    label: "Group",
    dot: "#0284C7",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
  },
  global: {
    label: "Global",
    dot: "#059669",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  task: {
    label: "Deadline",
    dot: "#E11D48",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function MentorshipCalendar({
  events,
  onEventToast,
}: MentorshipCalendarProps) {
  const today = new Date();
  const [cursor, setCursor] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedKey, setSelectedKey] = useState(dateKey(today));

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of events) {
      const d = new Date(ev.isoDate);
      if (Number.isNaN(d.getTime())) continue;
      const key = dateKey(d);
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  }, [events]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = cursor.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDayOfWeek }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const todayKey = dateKey(today);
  const selectedEvents = eventsByDay.get(selectedKey) ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Month Grid */}
      <div className="lg:col-span-7 rounded-xl bg-white p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            {monthLabel}
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedKey(dateKey(now));
              }}
              className="px-3 h-8 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Weekday labels */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400 mb-1.5">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="h-11 sm:h-12" />;
            }
            const key = dateKey(new Date(year, month, day));
            const dayEvents = eventsByDay.get(key) ?? [];
            const isSelected = key === selectedKey;
            const isToday = key === todayKey;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className={`h-11 sm:h-12 rounded-lg flex flex-col items-center justify-center gap-1 text-xs sm:text-sm font-medium border transition cursor-pointer ${
                  isSelected
                    ? "bg-indigo-50 border-indigo-500 text-indigo-700 font-semibold"
                    : isToday
                    ? "bg-slate-100 border-slate-300 text-slate-900"
                    : "border-transparent text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{day}</span>
                {dayEvents.length > 0 && (
                  <span className="flex items-center gap-0.5">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span
                        key={ev.id}
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: KIND_META[ev.kind].dot }}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-slate-500">
          {Object.entries(KIND_META).map(([key, meta]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: meta.dot }}
              />
              {meta.label}
            </span>
          ))}
        </div>
      </div>

      {/* Selected Day Schedule */}
      <div className="lg:col-span-5 rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Selected Day
          </p>
          <h4 className="text-base font-semibold text-slate-900 mt-0.5">
            {new Date(`${selectedKey}T00:00:00`).toLocaleDateString(undefined, {
              weekday: "long",
              day: "numeric",
              month: "short",
            })}
          </h4>
        </div>

        {selectedEvents.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">
            No sessions or deadlines scheduled on this day.
          </p>
        ) : (
          <div className="space-y-3">
            {selectedEvents.map((ev) => {
              const meta = KIND_META[ev.kind];
              const gcalUrl = buildGoogleCalendarUrl({
                id: ev.id,
                title: ev.title,
                description: ev.description,
                startIso: ev.isoDate,
                location: ev.meetingLink,
              });

              return (
                <div
                  key={ev.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {ev.timeLabel}
                    </span>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{ev.title}</p>
                    {ev.description && (
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {ev.description}
                      </p>
                    )}
                    {ev.mentorName && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        Host: {ev.mentorName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {ev.kind !== "task" && (
                      <Link
                        href={`/call/${ev.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join Video Call
                      </Link>
                    )}
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-slate-500" />
                      Google Calendar
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        downloadIcsFile({
                          id: ev.id,
                          title: ev.title,
                          description: ev.description,
                          startIso: ev.isoDate,
                          location: ev.meetingLink,
                        });
                        onEventToast?.("Calendar invite (.ics) downloaded.");
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      aria-label="Download .ics calendar file"
                    >
                      <Download className="h-3.5 w-3.5" />
                      .ics
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
