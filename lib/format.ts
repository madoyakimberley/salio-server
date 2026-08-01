// lib/format.ts

export function formatKES(amount: number) {
  return `KES ${Math.round(amount).toLocaleString("en-KE")}`;
}

/** Days between today and a target date. Negative = already past. */
export function daysUntil(date: Date | string) {
  const target = new Date(date);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const diffMs = target.getTime() - startOfToday.getTime();
  return Math.ceil(diffMs / 86_400_000);
}

export function daysLeftInMonth(from: Date = new Date()) {
  const lastDay = new Date(from.getFullYear(), from.getMonth() + 1, 0);
  return lastDay.getDate() - from.getDate();
}

export function relativeDay(date: Date | string) {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();
  const time = d.toLocaleTimeString("en-KE", {
    hour: "numeric",
    minute: "2-digit",
  });
  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-KE", { month: "short", day: "numeric" });
}
