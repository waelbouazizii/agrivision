import { BlurView } from 'expo-blur';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, fonts, spacing } from '../theme';
import { LeafMark } from './LeafMark';

export function LoadingOverlay() {
  const { t } = useTranslation();

  return (
    <View style={styles.root}>
      <BlurView
        intensity={34}
        tint="dark"
        blurMethod="dimezisBlurViewSdk31Plus"
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <LeafMark size={58} />
        <Text style={styles.title}>{t('modelLoading')}</Text>
        <ActivityIndicator size="small" color={colors.gold} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 18, 13, 0.58)',
    zIndex: 20,
  },
  content: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
});
