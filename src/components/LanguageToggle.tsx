import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, fonts, radii } from '../theme';

const LANGUAGES = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
] as const;

export function LanguageToggle() {
  const { i18n, t } = useTranslation();
  const activeLanguage = i18n.resolvedLanguage?.startsWith('fr') ? 'fr' : 'en';

  const selectLanguage = (language: (typeof LANGUAGES)[number]['code']) => {
    if (language === activeLanguage) return;
    void Haptics.selectionAsync();
    void i18n.changeLanguage(language);
  };

  return (
    <View
      style={styles.container}
      accessibilityRole="radiogroup"
      accessibilityLabel={t('switchLanguage')}
    >
      {LANGUAGES.map((language) => {
        const isActive = language.code === activeLanguage;
        return (
          <Pressable
            key={language.code}
            onPress={() => selectLanguage(language.code)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => [
              styles.segment,
              isActive && styles.segmentActive,
              pressed && styles.segmentPressed,
            ]}
          >
            <Text
              style={[styles.label, isActive ? styles.labelActive : undefined]}
            >
              {language.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(232, 245, 233, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.14)',
  },
  segment: {
    minWidth: 34,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.mint,
  },
  segmentPressed: {
    opacity: 0.72,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.forestDeep,
  },
});
