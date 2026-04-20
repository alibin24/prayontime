import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { format, parseISO } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { useTheme } from '@/theme/ThemeProvider';
import {
  ARABIC_NAMES, DayLog, PRAYERS, PrayerName, PrayerStatus, blankDay,
} from '@/lib/types';
import { getDayLog, setPrayerStatus } from '@/lib/storage';
import { recomputeStreak } from '@/lib/streak';

export default function DayDetail() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const [dayLog, setDayLog] = useState<DayLog>(blankDay());

  const iso = date ?? '';
  const d = iso ? parseISO(iso) : new Date();

  const load = useCallback(async () => {
    if (!iso) return;
    setDayLog(await getDayLog(iso));
  }, [iso]);

  useEffect(() => { load(); }, [load]);

  const cycle = async (p: PrayerName) => {
    const cur = dayLog[p];
    const next: PrayerStatus =
      cur == null ? 'prayed' : cur === 'prayed' ? 'qada' : null;
    const updated = await setPrayerStatus(iso, p, next);
    setDayLog(updated);
    recomputeStreak().catch(() => {});
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <AppText variant="caption" tone="muted" style={{ letterSpacing: 1 }}>
            DAY DETAIL
          </AppText>
          <AppText variant="display" style={{ marginTop: 4 }}>
            {format(d, 'EEEE, MMMM d, yyyy')}
          </AppText>
        </View>

        <AppText tone="muted" variant="small" style={{ marginVertical: 12 }}>
          Tap a prayer to cycle: not marked → prayed → qada → not marked.
        </AppText>

        {PRAYERS.map((p) => {
          const s = dayLog[p];
          const statusLabel =
            s === 'prayed' ? 'Prayed on time'
              : s === 'qada' ? 'Qada (made up)'
              : 'Not marked';
          const color =
            s === 'prayed' ? colors.success
              : s === 'qada' ? colors.warn
              : colors.textMuted;
          const icon =
            s === 'prayed' ? 'checkmark-circle'
              : s === 'qada' ? 'time'
              : 'ellipse-outline';
          return (
            <Pressable
              key={p}
              onPress={() => cycle(p)}
              style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
              accessibilityRole="button"
              accessibilityLabel={`${p}, ${statusLabel}. Tap to cycle status.`}
            >
              <View style={{ flex: 1 }}>
                <AppText variant="heading">{p}</AppText>
                <AppText tone="accent" variant="arabic" style={{ fontSize: 18, marginTop: 2 }}>
                  {ARABIC_NAMES[p]}
                </AppText>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Ionicons name={icon} size={26} color={color} />
                <AppText variant="small" tone="muted" style={{ marginTop: 4 }}>
                  {statusLabel}
                </AppText>
              </View>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => router.back()}
          style={[styles.doneBtn, { backgroundColor: colors.primary }]}
          accessibilityRole="button"
          accessibilityLabel="Done"
        >
          <AppText variant="bodyMedium" tone="inverse">Done</AppText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  header: { marginBottom: 8, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    minHeight: 72,
  },
  doneBtn: {
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 48,
  },
});
