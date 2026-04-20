import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { AppText } from './AppText';
import { ARABIC_NAMES, PrayerName, PrayerStatus } from '@/lib/types';
import { format12h } from '@/lib/date';

type Props = {
  prayer: PrayerName;
  time: string;
  status: PrayerStatus;
  isCurrent?: boolean;
  onToggle: () => void;
  onLongPressQada: () => void;
};

export function PrayerRow({
  prayer, time, status, isCurrent, onToggle, onLongPressQada,
}: Props) {
  const { colors } = useTheme();
  const bg = isCurrent ? colors.highlight : colors.surface;
  const border = isCurrent ? colors.primary : colors.border;
  const statusColor =
    status === 'prayed' ? colors.success
      : status === 'qada' ? colors.warn
      : colors.textMuted;
  const statusIcon =
    status === 'prayed' ? 'checkmark-circle'
      : status === 'qada' ? 'time'
      : 'ellipse-outline';
  const statusLabel =
    status === 'prayed' ? 'prayed on time'
      : status === 'qada' ? 'marked as qada'
      : 'not marked';

  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onToggle();
      }}
      onLongPress={() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        onLongPressQada();
      }}
      accessibilityRole="button"
      accessibilityLabel={
        `${prayer} at ${format12h(time)}${isCurrent ? ', current prayer' : ''}. ` +
        `Status: ${statusLabel}. Tap to toggle prayed, long-press for qada.`
      }
      style={[styles.row, { backgroundColor: bg, borderColor: border, borderWidth: isCurrent ? 2 : 1 }]}
    >
      <View style={styles.left}>
        <AppText variant="heading">{prayer}</AppText>
        <AppText
          variant="arabic"
          tone="accent"
          style={{ marginTop: 2, fontSize: 20 }}
          accessibilityElementsHidden
        >
          {ARABIC_NAMES[prayer]}
        </AppText>
      </View>
      <View style={styles.right}>
        <AppText variant="heading" style={{ fontSize: 20 }}>{format12h(time)}</AppText>
        <Ionicons
          name={statusIcon}
          size={28}
          color={statusColor}
          style={{ marginLeft: 14 }}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 14,
    marginBottom: 10,
    minHeight: 72,
  },
  left: { flex: 1 },
  right: { flexDirection: 'row', alignItems: 'center' },
});
