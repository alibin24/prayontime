import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { addMonths, format, isSameMonth, subMonths } from 'date-fns';

import { AppText } from '@/components/AppText';
import { CalendarGrid } from '@/components/CalendarGrid';
import { useTheme } from '@/theme/ThemeProvider';
import { PrayerLog } from '@/lib/types';
import { getLog } from '@/lib/storage';

export default function HistoryScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [month, setMonth] = useState<Date>(new Date());
  const [log, setLog] = useState<PrayerLog>({});

  const load = useCallback(async () => {
    const l = await getLog();
    setLog(l);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const isCurrentMonth = isSameMonth(month, new Date());

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.monthHeader}>
          <Pressable
            onPress={() => setMonth((m) => subMonths(m, 1))}
            style={styles.monthBtn}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            hitSlop={12}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <AppText variant="title">{format(month, 'MMMM yyyy')}</AppText>
          <Pressable
            onPress={() => setMonth((m) => addMonths(m, 1))}
            style={styles.monthBtn}
            accessibilityRole="button"
            accessibilityLabel="Next month"
            hitSlop={12}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.text} />
          </Pressable>
        </View>

        {!isCurrentMonth && (
          <Pressable
            onPress={() => setMonth(new Date())}
            style={[styles.todayBtn, { borderColor: colors.primary }]}
            accessibilityRole="button"
            accessibilityLabel="Jump to current month"
          >
            <AppText variant="small" style={{ color: colors.primary }}>Jump to today</AppText>
          </Pressable>
        )}

        <CalendarGrid
          month={month}
          log={log}
          onDayPress={(iso) => router.push({ pathname: '/day-detail', params: { date: iso } })}
        />

        <View style={[styles.legend, { borderColor: colors.border }]}>
          <Legend color={colors.success} label="All 5 prayed" />
          <Legend color={colors.warn} label="Some" />
          <Legend color={colors.danger} label="None" />
          <Legend color={colors.textMuted} label="Upcoming" dim />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Legend({ color, label, dim }: { color: string; label: string; dim?: boolean }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color, opacity: dim ? 0.35 : 1 }]} />
      <AppText variant="small" tone="muted">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  monthBtn: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBtn: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 8,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    justifyContent: 'space-around',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 12, height: 12, borderRadius: 6, marginRight: 6 },
});
