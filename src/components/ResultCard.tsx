import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import type { Detection } from '../hooks/usePlantClassifier';
import { getLocalizedText, parseClassLabel } from '../lib/labels';
import { colors, fonts, radii, shadow, spacing } from '../theme';
import { StatusPill } from './StatusPill';

interface ResultCardProps {
  detection: Detection;
}

export function ResultCard({ detection }: ResultCardProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? 'fr';
  const parsed = parseClassLabel(detection.raw);
  const isHealthy = parsed.healthy;
  const percentage = Math.round(detection.confidence * 100);

  const [translateY] = useState(() => new Animated.Value(42));
  const [opacity] = useState(() => new Animated.Value(0));
  const [barProgress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 18,
        stiffness: 170,
        mass: 0.9,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [opacity, translateY]);

  useEffect(() => {
    const animation = Animated.timing(barProgress, {
      toValue: detection.confidence,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    animation.start();
    return () => animation.stop();
  }, [barProgress, detection.confidence]);

  const barWidth = barProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
      accessibilityLiveRegion="polite"
    >
      <BlurView
        intensity={58}
        tint="dark"
        blurMethod="dimezisBlurViewSdk31Plus"
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.eyebrowRow}>
            <Ionicons
              name="scan-outline"
              size={14}
              color={colors.textMuted}
            />
            <Text style={styles.eyebrow}>{t('result')}</Text>
          </View>
          <StatusPill
            label={isHealthy ? t('healthy') : t('infected')}
            variant={isHealthy ? 'healthy' : 'infected'}
          />
        </View>

        <View style={styles.mainRow}>
          <View
            style={[
              styles.iconCircle,
              isHealthy ? styles.iconHealthy : styles.iconInfected,
            ]}
          >
            <Ionicons
              name={isHealthy ? 'leaf' : 'bug'}
              size={23}
              color={isHealthy ? colors.forestBright : colors.gold}
            />
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.crop} numberOfLines={1}>
              {getLocalizedText(parsed.crop, language)}
            </Text>
            <Text style={styles.condition} numberOfLines={2}>
              {getLocalizedText(parsed.condition, language)}
            </Text>
          </View>
        </View>

        <View style={styles.confidenceRow}>
          <Text style={styles.confidenceLabel}>{t('confidence')}</Text>
          <Text
            style={[
              styles.confidenceValue,
              { color: isHealthy ? '#B9F2BC' : '#FFD678' },
            ]}
          >
            {percentage}%
          </Text>
        </View>

        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width: barWidth }]}>
            <LinearGradient
              colors={
                isHealthy
                  ? ['#8BE28B', colors.forestBright, colors.forest]
                  : [colors.gold, '#FF8F3D', colors.danger]
              }
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>

        <Text style={styles.detail}>
          {isHealthy ? t('healthyDetail') : t('infectedDetail')}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 0,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.20)',
    backgroundColor: colors.glassStrong,
    overflow: 'hidden',
    ...shadow.card,
  },
  content: {
    padding: spacing.lg,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconHealthy: {
    backgroundColor: 'rgba(76, 175, 80, 0.16)',
    borderColor: 'rgba(139, 226, 139, 0.26)',
  },
  iconInfected: {
    backgroundColor: 'rgba(255, 179, 0, 0.12)',
    borderColor: 'rgba(255, 179, 0, 0.26)',
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  crop: {
    fontFamily: fonts.extrabold,
    fontSize: 22,
    letterSpacing: -0.4,
    color: colors.text,
  },
  condition: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  confidenceLabel: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  confidenceValue: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
    letterSpacing: -0.2,
  },
  track: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(232, 245, 233, 0.12)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
    overflow: 'hidden',
  },
  detail: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.textFaint,
  },
});
