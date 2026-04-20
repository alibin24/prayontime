import { useCallback, useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';

import { AppText } from '@/components/AppText';
import { useTheme, ThemeMode } from '@/theme/ThemeProvider';
import {
  DEFAULT_SETTINGS, LocationData, METHODS, PRAYERS, PrayerName, QadaCounts, Settings,
} from '@/lib/types';
import {
  getLocation, getQada, getSettings, patchSettings, setLocation,
} from '@/lib/storage';
import { detectLocation, requestLocationPermission } from '@/lib/location';
import {
  ensureNotificationPermissions, rescheduleAllFromSettings,
} from '@/lib/notifications';

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const router = useRouter();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [location, setLoc] = useState<LocationData | null>(null);
  const [qada, setQadaState] = useState<QadaCounts | null>(null);
  const [methodPickerOpen, setMethodPickerOpen] = useState(false);
  const [locRefreshing, setLocRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [s, l, q] = await Promise.all([getSettings(), getLocation(), getQada()]);
    setSettings(s);
    setLoc(l);
    setQadaState(q);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const save = async (patch: Partial<Settings>) => {
    const next = await patchSettings(patch);
    setSettings(next);
    rescheduleAllFromSettings().catch(() => {});
  };

  const refreshLocation = async () => {
    setLocRefreshing(true);
    try {
      const ok = await requestLocationPermission();
      if (!ok) return;
      const loc = await detectLocation();
      await setLocation(loc);
      setLoc(loc);
      rescheduleAllFromSettings().catch(() => {});
    } finally {
      setLocRefreshing(false);
    }
  };

  const qadaTotal = qada ? Object.values(qada).reduce((a, b) => a + b, 0) : 0;

  const selectedMethod = METHODS.find((m) => m.id === settings.method) ?? METHODS[0];

  const bumpOffset = (p: PrayerName, by: number) => {
    const cur = settings.offsets[p] ?? 0;
    const next = Math.max(-30, Math.min(30, cur + by));
    save({ offsets: { ...settings.offsets, [p]: next } });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Calculation */}
        <SectionHeader>Calculation</SectionHeader>
        <Card>
          <Row
            label="Method"
            value={selectedMethod.label}
            onPress={() => setMethodPickerOpen((o) => !o)}
            chevron
          />
          {methodPickerOpen && (
            <View style={styles.subList}>
              {METHODS.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    save({ method: m.id });
                    setMethodPickerOpen(false);
                  }}
                  style={styles.optionRow}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: m.id === settings.method }}
                >
                  <AppText style={{ flex: 1 }}>{m.label}</AppText>
                  {m.id === settings.method && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          )}
          <Divider />
          <Row
            label="Asr juristic method"
            right={
              <View style={styles.segment}>
                <SegmentBtn
                  label="Standard"
                  active={settings.school === 0}
                  onPress={() => save({ school: 0 })}
                />
                <SegmentBtn
                  label="Hanafi"
                  active={settings.school === 1}
                  onPress={() => save({ school: 1 })}
                />
              </View>
            }
          />
        </Card>

        <SectionHeader>Per-prayer offsets (± 30 min)</SectionHeader>
        <Card>
          {PRAYERS.map((p, i) => (
            <View key={p}>
              {i > 0 && <Divider />}
              <View style={styles.row}>
                <AppText style={{ flex: 1 }}>{p}</AppText>
                <Pressable
                  onPress={() => bumpOffset(p, -1)}
                  style={[styles.stepper, { borderColor: colors.border }]}
                  accessibilityRole="button"
                  accessibilityLabel={`Decrease ${p} offset`}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </Pressable>
                <AppText
                  variant="bodyMedium"
                  style={{ width: 60, textAlign: 'center' }}
                >
                  {(settings.offsets[p] ?? 0) > 0 ? '+' : ''}
                  {settings.offsets[p] ?? 0} min
                </AppText>
                <Pressable
                  onPress={() => bumpOffset(p, 1)}
                  style={[styles.stepper, { borderColor: colors.border }]}
                  accessibilityRole="button"
                  accessibilityLabel={`Increase ${p} offset`}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </Pressable>
              </View>
            </View>
          ))}
        </Card>

        {/* Location */}
        <SectionHeader>Location</SectionHeader>
        <Card>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <AppText variant="bodyMedium">
                {location ? `${location.city}${location.country ? `, ${location.country}` : ''}` : 'Not set'}
              </AppText>
              {location && (
                <AppText variant="small" tone="muted" style={{ marginTop: 2 }}>
                  {location.latitude.toFixed(3)}°, {location.longitude.toFixed(3)}°
                </AppText>
              )}
            </View>
            <Pressable
              onPress={refreshLocation}
              style={[styles.btnSmall, { borderColor: colors.primary }]}
              accessibilityRole="button"
              accessibilityLabel="Refresh location"
            >
              {locRefreshing ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <AppText variant="small" style={{ color: colors.primary }}>Refresh</AppText>
              )}
            </Pressable>
          </View>
        </Card>

        {/* Notifications */}
        <SectionHeader>Notifications</SectionHeader>
        <Card>
          <View style={styles.row}>
            <AppText style={{ flex: 1 }}>Enabled</AppText>
            <Switch
              value={settings.notifications.enabled}
              onValueChange={async (v) => {
                if (v) await ensureNotificationPermissions();
                save({ notifications: { ...settings.notifications, enabled: v } });
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
          <Divider />
          {PRAYERS.map((p, i) => (
            <View key={p}>
              {i > 0 && <Divider />}
              <View style={styles.row}>
                <AppText style={{ flex: 1 }}>{p}</AppText>
                <Switch
                  value={settings.notifications.perPrayer[p]}
                  onValueChange={(v) =>
                    save({
                      notifications: {
                        ...settings.notifications,
                        perPrayer: { ...settings.notifications.perPrayer, [p]: v },
                      },
                    })
                  }
                  trackColor={{ false: colors.border, true: colors.primary }}
                  disabled={!settings.notifications.enabled}
                />
              </View>
            </View>
          ))}
          <Divider />
          <View style={styles.row}>
            <AppText style={{ flex: 1 }}>Follow-up reminder</AppText>
            <View style={styles.segment}>
              {[10, 15, 20].map((n) => (
                <SegmentBtn
                  key={n}
                  label={`${n}m`}
                  active={settings.notifications.followUpMinutes === n}
                  onPress={() =>
                    save({
                      notifications: { ...settings.notifications, followUpMinutes: n },
                    })
                  }
                />
              ))}
            </View>
          </View>
        </Card>

        {/* Appearance */}
        <SectionHeader>Appearance</SectionHeader>
        <Card>
          <View style={styles.row}>
            <AppText style={{ flex: 1 }}>Theme</AppText>
            <View style={styles.segment}>
              {(['light', 'dark', 'auto'] as ThemeMode[]).map((m) => (
                <SegmentBtn
                  key={m}
                  label={m[0].toUpperCase() + m.slice(1)}
                  active={mode === m}
                  onPress={() => {
                    setMode(m);
                    save({ theme: m });
                  }}
                />
              ))}
            </View>
          </View>
        </Card>

        {/* Qada */}
        <SectionHeader>Missed prayers</SectionHeader>
        <Card>
          <Row
            label="Make up missed prayers"
            value={qadaTotal > 0 ? `${qadaTotal} owed` : 'All caught up'}
            onPress={() => router.push('/qada')}
            chevron
          />
        </Card>

        {/* Support */}
        <SectionHeader>Support</SectionHeader>
        <Card>
          <Row
            label="Support the developer"
            onPress={() => router.push('/donate')}
            chevron
          />
        </Card>

        {/* Privacy */}
        <SectionHeader>Privacy</SectionHeader>
        <Card>
          <View style={{ padding: 16 }}>
            <AppText variant="small" tone="muted">
              All data stays on your device. PrayerOnTime does not collect or send your
              data anywhere. Prayer times are fetched from the free Aladhan API using
              only your coordinates; no personal identifiers are sent.
            </AppText>
          </View>
        </Card>

        <AppText
          variant="small"
          tone="muted"
          style={{ textAlign: 'center', marginTop: 24 }}
        >
          PrayerOnTime · v1.0.0
        </AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <AppText
      variant="caption"
      tone="muted"
      style={{ marginTop: 20, marginBottom: 8, marginLeft: 4, letterSpacing: 1 }}
    >
      {typeof children === 'string' ? children.toUpperCase() : children}
    </AppText>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {children}
    </View>
  );
}

function Divider() {
  const { colors } = useTheme();
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function Row({
  label, value, right, onPress, chevron,
}: {
  label: string;
  value?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  const { colors } = useTheme();
  const content = (
    <View style={styles.row}>
      <AppText style={{ flex: 1 }}>{label}</AppText>
      {value !== undefined && (
        <AppText tone="muted" style={{ marginRight: chevron ? 8 : 0 }}>
          {value}
        </AppText>
      )}
      {right}
      {chevron && (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      )}
    </View>
  );
  return onPress ? (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}${value ? `, ${value}` : ''}`}
    >
      {content}
    </Pressable>
  ) : (
    content
  );
}

function SegmentBtn({
  label, active, onPress,
}: { label: string; active: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.segmentBtn,
        { backgroundColor: active ? colors.primary : 'transparent' },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <AppText
        variant="small"
        color={active ? colors.textInverse : colors.text}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
  },
  divider: { height: 1, marginHorizontal: 16 },
  subList: { paddingVertical: 6 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 48,
  },
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    gap: 4,
  },
  segmentBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    minWidth: 52,
    alignItems: 'center',
  },
  stepper: {
    width: 36,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  btnSmall: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: 'center',
  },
});
