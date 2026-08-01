// Components/DatePicker.tsx
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

const DAY_LABELS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDisplay(d: Date) {
  const weekday = d.toLocaleDateString("en-US", { weekday: "long" });
  const month = MONTH_NAMES[d.getMonth()];
  const day = d.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  return `${weekday}, ${month} ${day}${suffix}`;
}

export function DatePicker({
  value,
  onChange,
  label = "Due Date",
}: {
  value: string; // ISO "yyyy-mm-dd" or ""
  onChange: (isoDate: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const initial = value ? new Date(value) : new Date();
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [pending, setPending] = useState<Date | null>(
    value ? new Date(value) : null,
  );

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function goPrevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }
  function goNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function confirm() {
    if (pending) onChange(toISODate(pending));
    setOpen(false);
  }

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full h-11 px-4 rounded-full border-none bg-surface focus:ring-2 focus:ring-primary outline-none font-body text-on-surface text-sm flex items-center justify-between"
      >
        <span className={value ? "text-on-surface" : "text-on-surface-variant"}>
          {value ? new Date(value).toLocaleDateString() : "dd/mm/yyyy"}
        </span>
        <CalendarDays size={16} className="text-on-surface-variant shrink-0" />
      </button>

      {open && (
        <div className="absolute z-30 top-full left-0 mt-2 w-full min-w-[280px] bg-surface rounded-2xl p-4 cloud-card space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={goPrevMonth}
              className="text-on-surface-variant hover:text-primary"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="text-center">
              <p className="font-display font-bold text-sm text-primary">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </p>
              <p className="text-[10px] uppercase tracking-wide text-on-surface-variant">
                {label}
              </p>
            </div>
            <button
              type="button"
              onClick={goNextMonth}
              className="text-on-surface-variant hover:text-primary"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {DAY_LABELS.map((d) => (
              <span
                key={d}
                className="text-[10px] font-semibold text-on-surface-variant"
              >
                {d}
              </span>
            ))}
            {cells.map((day, idx) => {
              if (day === null) return <span key={idx} />;
              const cellDate = new Date(viewYear, viewMonth, day);
              const isSelected =
                pending &&
                pending.getFullYear() === viewYear &&
                pending.getMonth() === viewMonth &&
                pending.getDate() === day;
              const isToday = toISODate(cellDate) === toISODate(new Date());
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPending(cellDate)}
                  className={`h-8 w-8 mx-auto rounded-full text-xs font-semibold flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-primary text-on-primary"
                      : isToday
                        ? "border border-primary text-primary"
                        : "text-on-surface hover:bg-surface-container-low"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {pending && (
            <div className="bg-surface-container-low rounded-xl p-3 text-xs text-on-surface-variant">
              Selection:{" "}
              <span className="font-bold text-on-surface">
                {formatDisplay(pending)}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={confirm}
            disabled={!pending}
            className="jelly-button w-full h-11 bg-primary text-on-primary rounded-full font-display font-bold text-sm disabled:opacity-50 disabled:pointer-events-none"
          >
            Confirm Date
          </button>
        </div>
      )}
    </div>
  );
}
