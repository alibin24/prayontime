import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { AppText } from '@/components/AppText';
import { useTheme } from '@/theme/ThemeProvider';
import {
  ARABIC_NAMES, DEFAULT_QADA, PRAYERS, PrayerName, QadaCounts,
} from '@/lib/types';
import { getQada } from '@/lib/storage';
import { decrementQada } from '@/lib/qada';

export default function QadaScreen() {
  const { colors } = useTheme();
  const [qada, setQada] = useState<QadaCounts>(DEFAULT_QADA);

  const load = useCallback(async () => {
    setQada(await getQada());
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const makeUp = async (p: PrayerName) => {
    if (qada[p] <= 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const next = await decrementQada(p);
    setQada(next);
  };

  const total = Object.values(qada).reduce((a, b) => a + b, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Make up prayers' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="caption" tone="muted" style={{ letterSpacing: 1 }}>
          QADA
        </AppText>
        <AppText variant="display" style={{ marginTop: 4 }}>
          Make up missed prayers
        </AppText>
        <AppText tone="muted" style={{ marginTop: 8, marginBottom: 20 }}>
          {total === 0
            ? 'All caught up. When a prayer time passes unmarked, it will appear here automatically.'
            : `You have ${total} prayer${total === 1 ? '' : 's'} to make up. Tap "Made up" when you complete one.`}
        </AppText>

        {PRAYERS.map((p) => (
          <View
            key={p}
            style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{p}</AppText>
              <AppText tone="accent" variant="arabic" style={{ fontSize: 18, marginTop: 2 }}>
                {ARABIC_NAMES[p]}
              </AppText>
            </View>
            <AppText variant="display" style={{ marginRight: 14, color: qada[p] > 0 ? colors.warn : colors.textMuted }}>
              {qada[p]}
            </AppText>
            <Pressable
              onPress={() => makeUp(p)}
              disabled={qada[p] === 0}
              style={[
                styles.cta,
                {
                  backgroundColor: qada[p] > 0 ? colors.primary : 'transparent',
                  borderColor: qada[p] > 0 ? colors.primary : colors.border,
                  opacity: qada[p] > 0 ? 1 : 0.5,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Made up ${p}. Current count ${qada[p]}.`}
              accessibilityState={{ disabled: qada[p] === 0 }}
            >
              <AppText
                variant="small"
                color={qada[p] > 0 ? colors.textInverse : colors.textMuted}
              >
                Made up
              </AppText>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    minHeight: 72,
  },
  cta: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: 'center',
  },
});
