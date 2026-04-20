import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { useTheme } from '@/theme/ThemeProvider';
import { LearnSection, learnSections } from '@/content/learn';

export default function LearnScreen() {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="caption" tone="muted" style={{ letterSpacing: 1 }}>
          LEARN
        </AppText>
        <AppText variant="display" style={{ marginTop: 4, marginBottom: 6 }}>
          The basics of salah
        </AppText>
        <AppText tone="muted" style={{ marginBottom: 16 }}>
          Short reference material for daily prayer — pillars, conditions, wudu, ghusl,
          and dhikr after salah.
        </AppText>

        {learnSections.map((section) => (
          <Section
            key={section.id}
            section={section}
            expanded={expanded === section.id}
            onToggle={() => setExpanded(expanded === section.id ? null : section.id)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  section, expanded, onToggle,
}: { section: LearnSection; expanded: boolean; onToggle: () => void }) {
  const { colors } = useTheme();
  const paragraphs = section.body.split(/\n\s*\n/);
  return (
    <View
      style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${section.title}. ${expanded ? 'Expanded' : 'Collapsed'}. Tap to ${expanded ? 'collapse' : 'expand'}.`}
        style={styles.sectionHeader}
      >
        <View style={{ flex: 1 }}>
          <AppText variant="heading">{section.title}</AppText>
          {section.arabicTitle && (
            <AppText tone="accent" variant="arabic" style={{ fontSize: 18, marginTop: 2 }}>
              {section.arabicTitle}
            </AppText>
          )}
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={22}
          color={colors.textMuted}
        />
      </Pressable>
      {expanded && (
        <View style={[styles.sectionBody, { borderTopColor: colors.border }]}>
          {paragraphs.map((p, i) => (
            <AppText key={i} style={{ marginBottom: 10 }}>{p.trim()}</AppText>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    minHeight: 64,
  },
  sectionBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
});
