import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { format } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { PrayerRow } from '@/components/PrayerRow';
import { CountdownCard } from '@/components/CountdownCard';
import { StreakCard } from '@/components/StreakCard';
import { useTheme } from '@/theme/ThemeProvider';

import {
  CachedTimes, DayLog, DEFAULT_STREAK, LocationData, PRAYERS, PrayerName,
  PrayerStatus, Settings, Streak, Times, blankDay,
} from '@/lib/types';
import {
  getDayLog, getLocation, getSettings, setLocation, setPrayerStatus,
} from '@/lib/storage';
import { applyOffsets, getTodaysTimes } from '@/lib/prayer-times';
import { addDay, isoDate, parseTime } from '@/lib/date';
import { detectLocation, requestLocationPermission } from '@/lib/location';
import { recomputeStreak } from '@/lib/streak';
import {
  cancelForPrayer, ensureNotificationPermissions, rescheduleAllFromSettings,
} from '@/lib/notifications';

export default function TodayScreen() {
  const { colors } = useTheme();
  const [location, setLoc] = useState<LocationData | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [cached, setCached] = useState<CachedTimes | null>(null);
  const [offsetTimes, setOffsetTimes] = useState<Times | null>(null);
  const [dayLog, setDayLog] = useState<DayLog>(blankDay());
  const [streak, setStreak] = useState<Streak>(DEFAULT_STREAK);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  const today = isoDate();

  const load = useCallback(async () => {
    setError(null);
    try {
      const [s, loc, log] = await Promise.all([
        getSettings(),
        getLocation(),
        getDayLog(today),
      ]);
      setSettings(s);
      setLoc(loc);
      setDayLog(log);
      if (!loc) return;
      const { times, error: fetchErr } = await getTodaysTimes(
        today, loc.latitude, loc.longitude, s.method, s.school,
      );
      setCached(times);
      setOffsetTimes(applyOffsets(times.times, s.offsets));
      if (fetchErr) setError('Showing cached times — network unavailable.');
      const st = await recomputeStreak();
      setStreak(st);
      rescheduleAllFromSettings().catch(() => {});
    } catch (e) {
      setError((e as Error).message ?? 'Failed to load prayer times.');
    }
  }, [today]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await load();
      setLoading(false);
    })();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const handleEnableLocation = async () => {
    setLocationError(null);
    const ok = await requestLocationPermission();
    if (!ok) {
      setLocationError('Location permission was denied. Enable it in Settings, or set a location manually from the Settings tab.');
      return;
    }
    try {
      const loc = await detectLocation();
      await setLocation(loc);
      setLoc(loc);
      await ensureNotificationPermissions();
      await load();
    } catch (e) {
      setLocationError((e as Error).message);
    }
  };

  const handleToggle = async (p: PrayerName) => {
    const cur = dayLog[p];
    const next: PrayerStatus = cur === 'prayed' ? null : 'prayed';
    const updated = await setPrayerStatus(today, p, next);
    setDayLog(updated);
    if (next === 'prayed') {
      cancelForPrayer(p, today).catch(() => {});
    }
    setStreak(await recomputeStreak());
  };

  const handleQada = async (p: PrayerName) => {
    const cur = dayLog[p];
    const next: PrayerStatus = cur === 'qada' ? null : 'qada';
    const updated = await setPrayerStatus(today, p, next);
    setDayLog(updated);
    setStreak(await recomputeStreak());
  };

  const { currentPrayer, nextPrayer, nextTime } = useMemo(() => {
    if (!offsetTimes) {
      return { currentPrayer: null as PrayerName | null, nextPrayer: null as PrayerName | null, nextTime: null as Date | null };
    }
    const now = new Date();
    let current: PrayerName | null = null;
    let next: PrayerName | null = null;
    let nextAt: Date | null = null;
    for (const p of PRAYERS) {
      const at = parseTime(today, offsetTimes[p]);
      if (now >= at) current = p;
      if (now < at && !next) {
        next = p;
        nextAt = at;
      }
    }
    if (!next) {
      next = 'Fajr';
      nextAt = parseTime(addDay(today, 1), offsetTimes.Fajr);
    }
    return { currentPrayer: current, nextPrayer: next, nextTime: nextAt };
  }, [offsetTimes, today]);

  const headerDate = format(new Date(), 'EEEE, MMMM d');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <AppText variant="caption" tone="muted" style={{ letterSpacing: 1 }}>
            {(location?.city ?? 'Location not set').toUpperCase()}
            {location?.country ? ` · ${location.country.toUpperCase()}` : ''}
          </AppText>
          <AppText variant="display" style={{ marginTop: 4 }}>
            {headerDate}
          </AppText>
          {cached?.hijri && (
            <AppText variant="title" tone="accent" style={{ marginTop: 2 }}>
              {cached.hijri.day} {cached.hijri.monthEn} {cached.hijri.year}
            </AppText>
          )}
        </View>

        {loading && !cached && (
          <View style={styles.centerBox}>
            <ActivityIndicator color={colors.primary} />
          </View>
        )}

        {!location && !loading && (
          <View style={[styles.callout, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="location-outline" size={32} color={colors.primary} />
            <AppText variant="heading" style={{ marginTop: 12, textAlign: 'center' }}>
              Location needed
            </AppText>
            <AppText tone="muted" style={{ marginTop: 6, textAlign: 'center' }}>
              PrayerOnTime needs your location to calculate accurate prayer times. All data stays on your device.
            </AppText>
            <Pressable
              onPress={handleEnableLocation}
              style={[styles.cta, { backgroundColor: colors.primary }]}
              accessibilityRole="button"
              accessibilityLabel="Enable location"
            >
              <AppText variant="bodyMedium" tone="inverse">Enable location</AppText>
            </Pressable>
            {locationError && (
              <AppText tone="danger" variant="small" style={{ marginTop: 10, textAlign: 'center' }}>
                {locationError}
              </AppText>
            )}
          </View>
        )}

        {location && offsetTimes && (
          <>
            <CountdownCard nextPrayer={nextPrayer} nextTime={nextTime} />

            {error && (
              <AppText tone="danger" variant="small" style={{ marginBottom: 8 }}>
                {error}
              </AppText>
            )}

            <View style={{ marginTop: 8 }}>
              {PRAYERS.map((p) => (
                <PrayerRow
                  key={p}
                  prayer={p}
                  time={offsetTimes[p]}
                  status={dayLog[p]}
                  isCurrent={currentPrayer === p}
                  onToggle={() => handleToggle(p)}
                  onLongPressQada={() => handleQada(p)}
                />
              ))}
            </View>

            <StreakCard current={streak.current} best={streak.best} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  header: { marginBottom: 8, marginTop: 8 },
  centerBox: { paddingVertical: 64, alignItems: 'center' },
  callout: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 24,
  },
  cta: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
