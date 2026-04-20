import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { useTheme } from '@/theme/ThemeProvider';

type DonationLink = { label: string; icon: keyof typeof Ionicons.glyphMap; url: string | null };

// TODO: add real links before shipping. Using `null` keeps the button visibly
// disabled; never invent URLs that Farha didn't approve.
const DONATION_LINKS: DonationLink[] = [
  { label: 'PayPal', icon: 'logo-paypal', url: null /* TODO: add real link */ },
  { label: 'Buy Me A Coffee', icon: 'cafe-outline', url: null /* TODO: add real link */ },
  { label: 'Other', icon: 'link-outline', url: null /* TODO: add real link */ },
];

export default function DonateScreen() {
  const { colors } = useTheme();

  const openLink = (url: string | null) => {
    if (!url) return;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.heroCircle, { backgroundColor: colors.primaryMuted }]}>
          <Ionicons name="heart" size={40} color={colors.primary} />
        </View>

        <AppText variant="display" style={{ textAlign: 'center', marginTop: 16 }}>
          Thank you
        </AppText>
        <AppText tone="accent" variant="arabic" style={{ textAlign: 'center', fontSize: 24, marginTop: 4 }}>
          جزاك الله خيرا
        </AppText>

        <AppText style={{ textAlign: 'center', marginTop: 24, lineHeight: 24 }}>
          PrayerOnTime is free and made by one developer, Farha. If the app helps you
          keep your prayers on time, a small gift helps keep the lights on, the
          servers running, and the app ad-free for everyone.
        </AppText>
        <AppText tone="muted" style={{ textAlign: 'center', marginTop: 12 }}>
          Every contribution, no matter the size, means the world. May Allah accept it.
        </AppText>

        <View style={styles.linksWrap}>
          {DONATION_LINKS.map((l) => {
            const disabled = !l.url;
            return (
              <Pressable
                key={l.label}
                onPress={() => openLink(l.url)}
                disabled={disabled}
                style={[
                  styles.linkBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: disabled ? 0.55 : 1,
                  },
                ]}
                accessibilityRole="link"
                accessibilityLabel={`${l.label} donation link${disabled ? ', not yet configured' : ''}`}
                accessibilityState={{ disabled }}
              >
                <Ionicons name={l.icon} size={22} color={colors.primary} />
                <AppText variant="bodyMedium" style={{ flex: 1, marginLeft: 14 }}>
                  {l.label}
                </AppText>
                {disabled ? (
                  <AppText variant="small" tone="muted">coming soon</AppText>
                ) : (
                  <Ionicons name="open-outline" size={18} color={colors.textMuted} />
                )}
              </Pressable>
            );
          })}
        </View>

        <AppText variant="small" tone="muted" style={{ textAlign: 'center', marginTop: 24 }}>
          — Farha
        </AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingTop: 32, alignItems: 'center' },
  heroCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linksWrap: { width: '100%', marginTop: 28 },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    minHeight: 56,
  },
});
