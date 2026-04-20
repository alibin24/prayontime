import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';
import { PRAYERS, PrayerLog } from '@/lib/types';
import {
  eachDayOfInterval, endOfMonth, format, getDay, isFuture, isSameDay, isToday, startOfMonth,
} from 'date-fns';

type DayStatus = 'future' | 'all' | 'some' | 'none';

function statusFor(date: Date, log: PrayerLog): DayStatus {
  if (isFuture(date) && !isToday(date)) return 'future';
  const key = format(date, 'yyyy-MM-dd');
  const d = log[key];
  if (!d) return 'none';
  let prayed = 0;
  for (const p of PRAYERS) if (d[p] === 'prayed' || d[p] === 'qada') prayed += 1;
  if (prayed === 5) return 'all';
  if (prayed === 0) return 'none';
  return 'some';
}

type Props = {
  month: Date;
  log: PrayerLog;
  onDayPress: (iso: string) => void;
};

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarGrid({ month, log, onDayPress }: Props) {
  const { colors, scheme } = useTheme();
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const days = eachDayOfInterval({ start, end });
  const offset = getDay(start);

  const fillFor = (s: DayStatus): string => {
    if (s === 'all') return colors.success;
    if (s === 'some') return colors.warn;
    if (s === 'none') return colors.danger;
    return 'transparent';
  };

  return (
    <View>
      <View style={styles.weekRow}>
        {WEEK.map((w) => (
          <AppText key={w} variant="caption" tone="muted" style={styles.weekCell}>
            {w}
          </AppText>
        ))}
      </View>
      <View style={styles.grid}>
        {Array.from({ length: offset }).map((_, i) => (
          <View key={`blank-${i}`} style={styles.cell} />
        ))}
        {days.map((d) => {
          const status = statusFor(d, log);
          const isTod = isToday(d);
          const bg = fillFor(status);
          const filled = status !== 'future';
          const todayRing = isTod ? colors.primary : 'transparent';
          return (
            <Pressable
              key={d.toISOString()}
              onPress={() => onDayPress(format(d, 'yyyy-MM-dd'))}
              style={styles.cell}
              accessibilityLabel={
                `${format(d, 'EEEE, MMMM d')}. ` +
                (status === 'all' ? 'All prayers marked.'
                  : status === 'some' ? 'Some prayers marked.'
                  : status === 'none' ? 'No prayers marked.'
                  : 'Upcoming.')
              }
            >
              <View style={styles.cellInner}>
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: bg,
                      borderColor: todayRing,
                      borderWidth: isTod ? 2 : 0,
                      opacity: status === 'future' ? 0.35 : 1,
                    },
                  ]}
                />
                <AppText
                  variant="small"
                  color={
                    status === 'future' ? colors.textMuted
                      : filled && bg !== 'transparent' ? '#FFFFFF'
                      : colors.text
                  }
                  style={{ fontWeight: isTod ? '700' : '400' }}
                >
                  {format(d, 'd')}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  weekRow: { flexDirection: 'row', paddingVertical: 8 },
  weekCell: { flex: 1, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    padding: 3,
  },
  cellInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dot: {
    position: 'absolute',
    width: '85%',
    aspectRatio: 1,
    borderRadius: 999,
  },
});
