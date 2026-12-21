import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, radii, shadow, spacing } from '../theme';
import { LanguageToggle } from './LanguageToggle';
import { LeafMark } from './LeafMark';

interface PermissionScreenProps {
  canRequestPermission: boolean;
  requestPermission: () => Promise<boolean>;
}

export function PermissionScreen({
  canRequestPermission,
  requestPermission,
}: PermissionScreenProps) {
  const { t } = useTranslation();
  const [isRequesting, setIsRequesting] = useState(false);

  const handlePress = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (!canRequestPermission) {
      await Linking.openSettings();
      return;
    }

    setIsRequesting(true);
    try {
      await requestPermission();
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0A120D', '#15261C', '#0A100C']}
        locations={[0, 0.56, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      <View style={styles.ring} />

      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <LeafMark size={34} />
            <Text style={styles.brand}>AGRIVISION</Text>
          </View>
          <LanguageToggle />
        </View>

        <View style={styles.center}>
          <View style={styles.hero}>
            <View style={styles.heroInner}>
              <LeafMark size={82} />
            </View>
            <View style={styles.heroBadge}>
              <Ionicons name="camera" size={15} color={colors.canvas} />
            </View>
          </View>

          <Text style={styles.eyebrow}>{t('permissionEyebrow')}</Text>
          <Text style={styles.title}>{t('permissionTitle')}</Text>
          <Text style={styles.body}>{t('permissionBody')}</Text>

          <Pressable
            onPress={() => void handlePress()}
            disabled={isRequesting}
            accessibilityRole="button"
            accessibilityLabel={
              canRequestPermission
                ? t('permissionButton')
                : t('permissionSettings')
            }
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              isRequesting && styles.buttonDisabled,
            ]}
          >
            {isRequesting ? (
              <ActivityIndicator color={colors.mint} />
            ) : (
              <>
                <Text style={styles.buttonLabel}>
                  {canRequestPermission
                    ? t('permissionButton')
                    : t('permissionSettings')}
                </Text>
                <Ionicons
                  name={canRequestPermission ? 'arrow-forward' : 'settings-outline'}
                  size={18}
                  color={colors.mint}
                />
              </>
            )}
          </Pressable>

          <View style={styles.footnote}>
            <Ionicons
              name="lock-closed"
              size={12}
              color={colors.textFaint}
            />
            <Text style={styles.footnoteText}>{t('permissionFootnote')}</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
    overflow: 'hidden',
  },
  safe: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brand: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    letterSpacing: 2,
    color: colors.text,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.xxl,
  },
  hero: {
    marginBottom: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInner: {
    width: 126,
    height: 126,
    borderRadius: 63,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(232, 245, 233, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.14)',
  },
  heroBadge: {
    position: 'absolute',
    right: 2,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    borderWidth: 3,
    borderColor: '#132019',
    ...shadow.control,
  },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 2.4,
    color: colors.gold,
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1,
    textAlign: 'center',
    color: colors.text,
    maxWidth: 340,
  },
  body: {
    marginTop: spacing.md,
    marginBottom: spacing.xxl,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 23,
    textAlign: 'center',
    color: colors.textMuted,
    maxWidth: 330,
  },
  button: {
    width: '100%',
    maxWidth: 340,
    height: 58,
    borderRadius: radii.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.forest,
    borderWidth: 1,
    borderColor: 'rgba(139, 226, 139, 0.35)',
    ...shadow.control,
  },
  buttonPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonLabel: {
    fontFamily: fonts.bold,
    fontSize: 14,
    letterSpacing: 0.2,
    color: colors.mint,
  },
  footnote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.lg,
    maxWidth: 320,
  },
  footnoteText: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    lineHeight: 15,
    color: colors.textFaint,
    textAlign: 'center',
    flexShrink: 1,
  },
  glowTop: {
    position: 'absolute',
    top: -160,
    right: -120,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(46, 125, 50, 0.22)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -220,
    left: -150,
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: 'rgba(255, 179, 0, 0.06)',
  },
  ring: {
    position: 'absolute',
    top: 90,
    right: -84,
    width: 238,
    height: 238,
    borderRadius: 119,
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.07)',
  },
});
