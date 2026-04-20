import { PRAYERS, PrayerName, QadaCounts } from './types';
import {
  getLog, getQada, getQadaLastProcessed, patchQada, setQadaDirect, setQadaLastProcessed,
} from './storage';
import { addDay, isoDate } from './date';

export async function decrementQada(prayer: PrayerName): Promise<QadaCounts> {
  const cur = await getQada();
  const next = Math.max(0, cur[prayer] - 1);
  return setQadaDirect({ [prayer]: next } as Partial<QadaCounts>);
}

// Auto-increment qada counters for past days whose prayers were not marked.
// Runs once per day on app open. Uses a `lastProcessed` marker so we don't
// double-count. First-ever run does NOT backfill history — we start counting
// from the day *after* first run.
export async function autoProcessMissed(today: string = isoDate()): Promise<QadaCounts> {
  const log = await getLog();
  const last = await getQadaLastProcessed();

  // First run: mark "up to yesterday" as already processed so we don't
  // retroactively assume every prior day was missed.
  if (!last) {
    await setQadaLastProcessed(addDay(today, -1));
    return getQada();
  }

  let cursor = addDay(last, 1);
  const inc: Partial<QadaCounts> = {};
  while (cursor < today) {
    const day = log[cursor];
    for (const p of PRAYERS) {
      const status = day?.[p] ?? null;
      if (status !== 'prayed' && status !== 'qada') {
        inc[p] = (inc[p] ?? 0) + 1;
      }
    }
    cursor = addDay(cursor, 1);
  }
  if (Object.keys(inc).length > 0) {
    await patchQada(inc);
  }
  await setQadaLastProcessed(addDay(today, -1));
  return getQada();
}
