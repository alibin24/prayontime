import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CachedTimes, DEFAULT_QADA, DEFAULT_SETTINGS, DEFAULT_STREAK, DayLog,
  LocationData, PrayerLog, PrayerName, PrayerStatus, QadaCounts, Settings, Streak,
  blankDay,
} from './types';

const K = {
  settings: '@pot/settings',
  log: '@pot/log',
  qada: '@pot/qada',
  streak: '@pot/streak',
  location: '@pot/location',
  timesCache: '@pot/times_cache',
  qadaLastProcessed: '@pot/qada_last_processed',
} as const;

export const storageKeys = K;

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getSettings(): Promise<Settings> {
  const s = await readJSON<Partial<Settings>>(K.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    offsets: { ...DEFAULT_SETTINGS.offsets, ...(s.offsets ?? {}) },
    notifications: {
      ...DEFAULT_SETTINGS.notifications,
      ...(s.notifications ?? {}),
      perPrayer: {
        ...DEFAULT_SETTINGS.notifications.perPrayer,
        ...(s.notifications?.perPrayer ?? {}),
      },
    },
  };
}

export async function setSettings(s: Settings): Promise<void> {
  await writeJSON(K.settings, s);
}

export async function patchSettings(p: Partial<Settings>): Promise<Settings> {
  const cur = await getSettings();
  const next: Settings = { ...cur, ...p };
  await setSettings(next);
  return next;
}

export async function getLog(): Promise<PrayerLog> {
  return readJSON<PrayerLog>(K.log, {});
}

export async function setLog(l: PrayerLog): Promise<void> {
  await writeJSON(K.log, l);
}

export async function getDayLog(date: string): Promise<DayLog> {
  const log = await getLog();
  return { ...blankDay(), ...(log[date] ?? {}) };
}

export async function setPrayerStatus(
  date: string,
  prayer: PrayerName,
  status: PrayerStatus,
): Promise<DayLog> {
  const log = await getLog();
  const day: DayLog = { ...blankDay(), ...(log[date] ?? {}) };
  day[prayer] = status;
  log[date] = day;
  await setLog(log);
  return day;
}

export async function getQada(): Promise<QadaCounts> {
  const q = await readJSON<Partial<QadaCounts>>(K.qada, {});
  return { ...DEFAULT_QADA, ...q };
}

export async function setQada(q: QadaCounts): Promise<void> {
  await writeJSON(K.qada, q);
}

export async function patchQada(p: Partial<QadaCounts>): Promise<QadaCounts> {
  const cur = await getQada();
  const next: QadaCounts = { ...cur };
  for (const key of Object.keys(p) as PrayerName[]) {
    const add = p[key];
    if (typeof add === 'number') next[key] = cur[key] + add;
  }
  await setQada(next);
  return next;
}

export async function setQadaDirect(p: Partial<QadaCounts>): Promise<QadaCounts> {
  const cur = await getQada();
  const next: QadaCounts = { ...cur, ...p };
  await setQada(next);
  return next;
}

export async function getStreak(): Promise<Streak> {
  const s = await readJSON<Partial<Streak>>(K.streak, {});
  return { ...DEFAULT_STREAK, ...s };
}

export async function setStreak(s: Streak): Promise<void> {
  await writeJSON(K.streak, s);
}

export async function getLocation(): Promise<LocationData | null> {
  return readJSON<LocationData | null>(K.location, null);
}

export async function setLocation(l: LocationData): Promise<void> {
  await writeJSON(K.location, l);
}

export async function getCachedTimes(): Promise<CachedTimes | null> {
  return readJSON<CachedTimes | null>(K.timesCache, null);
}

export async function setCachedTimes(c: CachedTimes): Promise<void> {
  await writeJSON(K.timesCache, c);
}

export async function getQadaLastProcessed(): Promise<string | null> {
  const v = await AsyncStorage.getItem(K.qadaLastProcessed);
  return v;
}

export async function setQadaLastProcessed(date: string): Promise<void> {
  await AsyncStorage.setItem(K.qadaLastProcessed, date);
}
