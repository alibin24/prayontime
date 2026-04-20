import { addDays, format, parseISO } from 'date-fns';

export function isoDate(d: Date = new Date()): string {
  return format(d, 'yyyy-MM-dd');
}

export function parseTime(date: string, hhmm: string, offsetMin = 0): Date {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  const base = parseISO(`${date}T00:00:00`);
  base.setHours(h, m, 0, 0);
  if (offsetMin) base.setMinutes(base.getMinutes() + offsetMin);
  return base;
}

export function addDay(date: string, days: number): string {
  return isoDate(addDays(parseISO(date), days));
}

export function format12h(hhmm: string): string {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return '0:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Aladhan occasionally returns times with parenthetical timezone strings — strip them.
export function sanitizeTime(raw: string): string {
  return raw.replace(/\s*\([^)]+\)\s*/, '').trim();
}

export function shiftTime(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  const total = h * 60 + m + minutes;
  const nh = ((Math.floor(total / 60) % 24) + 24) % 24;
  const nm = ((total % 60) + 60) % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}
