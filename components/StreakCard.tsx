import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';

type Props = { current: number; best: number };

export function StreakCard({ current, best }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      accessibilityLabel={`Streak. Current ${current} days. Best ${best} days.`}
    >
      <View style={styles.header}>
        <Ionicons name="flame" size={20} color={colors.accent} />
        <AppText variant="caption" tone="muted" style={{ marginLeft: 6 }}>
          STREAK
        </AppText>
      </View>
      <View style={styles.numbersRow}>
        <View style={styles.number}>
          <AppText variant="display">{current}</AppText>
          <AppText variant="small" tone="muted">current</AppText>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.number}>
          <AppText variant="display">{best}</AppText>
          <AppText variant="small" tone="muted">best</AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    marginTop: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  numbersRow: { flexDirection: 'row', marginTop: 12, alignItems: 'center' },
  number: { flex: 1, alignItems: 'center' },
  divider: { width: 1, height: 36 },
});
