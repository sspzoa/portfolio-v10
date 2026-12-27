export function formatMonth(date: string | null): string | null {
  return date ? date.slice(0, 7).replace("-", ".") : null;
}

export function formatPeriod(start: string | null, end: string | null): string | null {
  const from = formatMonth(start);
  const to = formatMonth(end);
  if (!from) return to;
  if (!to) return `${from}부터`;
  return from === to ? from : `${from}–${to}`;
}

export function monthsSince(origin: number, date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return (year - origin) * 12 + (month - 1) + (day - 1) / daysInMonth;
}

export function todayInSeoul(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now);
}
