import { CachedTimes, PRAYERS, PrayerName, Times } from './types';
import { getCachedTimes, setCachedTimes } from './storage';
import { sanitizeTime, shiftTime } from './date';

type AladhanResponse = {
  code: number;
  status: string;
  data: {
    timings: Record<string, string>;
    date: {
      hijri: {
        day: string;
        month: { en: string; ar: string; number: number };
        year: string;
      };
    };
  };
};

export async function fetchTimes(
  date: string,
  latitude: number,
  longitude: number,
  method: number,
  school: 0 | 1,
): Promise<CachedTimes> {
  const [y, m, d] = date.split('-');
  const url = `https://api.aladhan.com/v1/timings/${d}-${m}-${y}?latitude=${latitude}&longitude=${longitude}&method=${method}&school=${school}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Aladhan fetch failed: ${res.status}`);
  const body: AladhanResponse = await res.json();
  const t = body.data.timings;
  const times: Times = {
    Fajr: sanitizeTime(t.Fajr),
    Dhuhr: sanitizeTime(t.Dhuhr),
    Asr: sanitizeTime(t.Asr),
    Maghrib: sanitizeTime(t.Maghrib),
    Isha: sanitizeTime(t.Isha),
  };
  return {
    date,
    method,
    school,
    latitude,
    longitude,
    times,
    hijri: {
      day: body.data.date.hijri.day,
      monthEn: body.data.date.hijri.month.en,
      monthNumber: body.data.date.hijri.month.number,
      year: body.data.date.hijri.year,
    },
  };
}

export async function getTodaysTimes(
  date: string,
  latitude: number,
  longitude: number,
  method: number,
  school: 0 | 1,
): Promise<{ times: CachedTimes; fromCache: boolean; error?: string }> {
  const cached = await getCachedTimes();
  const matches =
    cached &&
    cached.date === date &&
    cached.method === method &&
    cached.school === school &&
    Math.abs(cached.latitude - latitude) < 0.01 &&
    Math.abs(cached.longitude - longitude) < 0.01;
  if (matches && cached) return { times: cached, fromCache: true };
  try {
    const fresh = await fetchTimes(date, latitude, longitude, method, school);
    await setCachedTimes(fresh);
    return { times: fresh, fromCache: false };
  } catch (e) {
    if (cached) {
      return { times: cached, fromCache: true, error: (e as Error).message };
    }
    throw e;
  }
}

export function applyOffsets(times: Times, offsets: Record<PrayerName, number>): Times {
  const out: Times = { ...times };
  for (const p of PRAYERS) {
    out[p] = shiftTime(times[p], offsets[p] ?? 0);
  }
  return out;
}
