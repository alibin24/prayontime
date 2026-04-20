export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export const PRAYERS: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const ARABIC_NAMES: Record<PrayerName, string> = {
  Fajr: 'الفجر',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

export type PrayerStatus = 'prayed' | 'qada' | null;
export type DayLog = Record<PrayerName, PrayerStatus>;
export type PrayerLog = Record<string, DayLog>; // key: YYYY-MM-DD

export type Times = Record<PrayerName, string>; // values: "HH:mm"

export type CachedTimes = {
  date: string;
  method: number;
  school: 0 | 1;
  latitude: number;
  longitude: number;
  times: Times;
  hijri: { day: string; monthEn: string; monthNumber: number; year: string };
};

export type LocationData = {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  source: 'auto' | 'manual';
};

export type CalcMethod = { id: number; label: string };

// Ordered so the ICNA / ISNA label is at the top — the most common request from the app's likely audience.
export const METHODS: CalcMethod[] = [
  { id: 2, label: 'ICNA / ISNA (North America)' },
  { id: 3, label: 'Muslim World League' },
  { id: 5, label: 'Egyptian General Authority' },
  { id: 4, label: 'Umm al-Qura (Makkah)' },
  { id: 1, label: 'Karachi (University of Islamic Sciences)' },
  { id: 8, label: 'Dubai' },
  { id: 10, label: 'Qatar' },
  { id: 9, label: 'Kuwait' },
  { id: 11, label: 'Singapore' },
  { id: 13, label: 'Turkey (Diyanet)' },
  { id: 7, label: 'Tehran' },
  { id: 15, label: 'Moonsighting Committee' },
];

export type PrayerOffsets = Record<PrayerName, number>;

export type Settings = {
  method: number;
  school: 0 | 1;
  offsets: PrayerOffsets;
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    enabled: boolean;
    perPrayer: Record<PrayerName, boolean>;
    followUpMinutes: number;
  };
};

export const DEFAULT_SETTINGS: Settings = {
  method: 2,
  school: 0,
  offsets: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
  theme: 'auto',
  notifications: {
    enabled: true,
    perPrayer: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true },
    followUpMinutes: 15,
  },
};

export type QadaCounts = Record<PrayerName, number>;
export const DEFAULT_QADA: QadaCounts = { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 };

export type Streak = {
  current: number;
  best: number;
  lastCompletedDate: string | null;
};
export const DEFAULT_STREAK: Streak = { current: 0, best: 0, lastCompletedDate: null };

export function blankDay(): DayLog {
  return { Fajr: null, Dhuhr: null, Asr: null, Maghrib: null, Isha: null };
}
