import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, spacing } from '../theme';
import { GlassHeader } from './GlassHeader';

export function CameraUnavailable() {
  const { t } = useTranslation();

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0A120D', '#15261C', '#0A100C']}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safe}>
        <GlassHeader />
        <View style={styles.center}>
          <View style={styles.iconCircle}>
            <Ionicons
              name="videocam-off-outline"
              size={38}
              color={colors.gold}
            />
          </View>
          <Text style={styles.title}>{t('noCameraTitle')}</Text>
          <Text style={styles.body}>{t('noCameraBody')}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  safe: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.xxl,
  },
  iconCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 179, 0, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.22)',
    marginBottom: spacing.xl,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    letterSpacing: -0.6,
    color: colors.text,
    textAlign: 'center',
  },
  body: {
    marginTop: spacing.sm,
    fontFamily: fonts.medium,
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: 'center',
    color: colors.textMuted,
    maxWidth: 300,
  },
});
