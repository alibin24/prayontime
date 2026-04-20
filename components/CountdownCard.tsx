import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';
import { PrayerName } from '@/lib/types';
import { formatCountdown } from '@/lib/date';

type Props = {
  nextPrayer: PrayerName | null;
  nextTime: Date | null;
};

export function CountdownCard({ nextPrayer, nextTime }: Props) {
  const { colors, scheme } = useTheme();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!nextPrayer || !nextTime) return null;
  const remaining = nextTime.getTime() - now;

  const bg = scheme === 'dark' ? colors.surfaceElevated : colors.primary;
  const fg = scheme === 'dark' ? colors.text : colors.textInverse;

  return (
    <View
      style={[styles.card, { backgroundColor: bg, borderColor: colors.border }]}
      accessibilityLabel={`Next prayer ${nextPrayer} in ${formatCountdown(remaining)}`}
    >
      <AppText variant="caption" color={fg} style={{ opacity: 0.75, letterSpacing: 1.2 }}>
        NEXT PRAYER
      </AppText>
      <AppText variant="display" color={fg} style={{ marginTop: 6 }}>
        {nextPrayer}
      </AppText>
      <AppText
        variant="arabicLarge"
        color={fg}
        style={{ opacity: 0.9, marginTop: 8, fontSize: 22 }}
      >
        in {formatCountdown(remaining)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 22,
    borderRadius: 18,
    alignItems: 'center',
    marginVertical: 12,
    borderWidth: 1,
  },
});
