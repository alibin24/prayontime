import { Text, TextProps, StyleProp, TextStyle } from 'react-native';
import { type, TypeVariant } from '@/theme/typography';
import { useTheme } from '@/theme/ThemeProvider';

type Tone = 'primary' | 'muted' | 'accent' | 'inverse' | 'success' | 'danger';

type Props = TextProps & {
  variant?: TypeVariant;
  tone?: Tone;
  color?: string;
  style?: StyleProp<TextStyle>;
};

export function AppText({
  variant = 'body',
  tone = 'primary',
  color,
  style,
  ...rest
}: Props) {
  const { colors } = useTheme();
  const toneColor =
    color ??
    (tone === 'muted' ? colors.textMuted
      : tone === 'accent' ? colors.accent
      : tone === 'inverse' ? colors.textInverse
      : tone === 'success' ? colors.success
      : tone === 'danger' ? colors.danger
      : colors.text);
  return <Text {...rest} style={[type[variant], { color: toneColor }, style]} />;
}
