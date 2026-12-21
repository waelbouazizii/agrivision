import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';

type StatusVariant = 'healthy' | 'infected' | 'neutral';

interface StatusPillProps {
  label: string;
  variant: StatusVariant;
}

const VARIANTS = {
  healthy: {
    background: 'rgba(76, 175, 80, 0.18)',
    border: 'rgba(139, 226, 139, 0.36)',
    dot: colors.forestBright,
    text: '#B9F2BC',
  },
  infected: {
    background: 'rgba(255, 179, 0, 0.16)',
    border: 'rgba(255, 179, 0, 0.38)',
    dot: colors.gold,
    text: '#FFD678',
  },
  neutral: {
    background: 'rgba(232, 245, 233, 0.10)',
    border: 'rgba(232, 245, 233, 0.20)',
    dot: colors.textMuted,
    text: colors.mint,
  },
} as const;

export function StatusPill({ label, variant }: StatusPillProps) {
  const palette = VARIANTS[variant];

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 0.3,
  },
});
