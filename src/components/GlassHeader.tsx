import { BlurView } from 'expo-blur';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, fonts, radii, shadow, spacing } from '../theme';
import { LanguageToggle } from './LanguageToggle';
import { LeafMark } from './LeafMark';

export function GlassHeader() {
  const { t } = useTranslation();

  return (
    <View style={styles.wrapper}>
      <BlurView
        intensity={44}
        tint="dark"
        blurMethod="dimezisBlurViewSdk31Plus"
        style={styles.blur}
      >
        <View style={styles.content}>
          <LeafMark size={42} />
          <View style={styles.titles}>
            <Text style={styles.title}>{t('appName')}</Text>
            <View style={styles.metaRow}>
              <View style={styles.liveDot} />
              <Text style={styles.meta}>{t('localInference')}</Text>
              <View style={styles.separator} />
              <Text style={styles.meta}>{t('classCount')}</Text>
            </View>
          </View>
          <LanguageToggle />
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    ...shadow.card,
  },
  blur: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.xl,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: spacing.md,
  },
  titles: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    letterSpacing: 1.7,
    color: colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.forestBright,
  },
  meta: {
    fontFamily: fonts.semibold,
    fontSize: 9,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  separator: {
    width: 1,
    height: 8,
    backgroundColor: colors.line,
  },
});
