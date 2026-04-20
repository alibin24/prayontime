import { DayLog, PRAYERS, Streak } from './types';
import { getLog, getStreak, setStreak } from './storage';
import { addDay, isoDate } from './date';

function dayComplete(day: DayLog | undefined): boolean {
  if (!day) return false;
  return PRAYERS.every((p) => day[p] === 'prayed');
}

export async function recomputeStreak(today: string = isoDate()): Promise<Streak> {
  const log = await getLog();

  // Walk back from the most recent "potentially completed" day.
  // If today is complete, include it. Otherwise start counting from yesterday.
  const startCursor = dayComplete(log[today]) ? today : addDay(today, -1);

  let current = 0;
  let cursor = startCursor;
  while (dayComplete(log[cursor])) {
    current += 1;
    cursor = addDay(cursor, -1);
  }

  const prev = await getStreak();
  const best = Math.max(prev.best, current);
  const lastCompletedDate = dayComplete(log[today])
    ? today
    : current > 0
      ? startCursor
      : prev.lastCompletedDate;

  const next: Streak = { current, best, lastCompletedDate };
  await setStreak(next);
  return next;
}
