import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing } from '../theme';

interface ScanGuideProps {
  size: number;
  hint: string;
  subhint: string;
  paused?: boolean;
}

export function ScanGuide({
  size,
  hint,
  subhint,
  paused = false,
}: ScanGuideProps) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (paused) {
      progress.stopAnimation();
      progress.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 2100,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 2100,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [paused, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [10, size - 14],
  });

  return (
    <View style={styles.container}>
      <View style={[styles.frame, { width: size, height: size }]}>
        <View style={[styles.corner, styles.topLeft]} />
        <View style={[styles.corner, styles.topRight]} />
        <View style={[styles.corner, styles.bottomLeft]} />
        <View style={[styles.corner, styles.bottomRight]} />

        <View style={styles.crosshair}>
          <View style={styles.crosshairH} />
          <View style={styles.crosshairV} />
          <View style={styles.crosshairDot} />
        </View>

        {!paused && (
          <Animated.View
            style={[styles.scanLine, { transform: [{ translateY }] }]}
          >
            <LinearGradient
              colors={[
                'rgba(232, 245, 233, 0)',
                'rgba(232, 245, 233, 0.92)',
                'rgba(232, 245, 233, 0)',
              ]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        )}
      </View>

      <View style={styles.hintBlock}>
        <Text style={styles.hint}>{hint}</Text>
        <Text style={styles.subhint}>{subhint}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  frame: {
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 233, 0.10)',
    backgroundColor: 'rgba(14, 23, 17, 0.06)',
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderColor: colors.mint,
  },
  topLeft: {
    top: -1,
    left: -1,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderTopLeftRadius: 22,
  },
  topRight: {
    top: -1,
    right: -1,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderTopRightRadius: 22,
  },
  bottomLeft: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderBottomLeftRadius: 22,
  },
  bottomRight: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderBottomRightRadius: 22,
  },
  crosshair: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 34,
    height: 34,
    marginLeft: -17,
    marginTop: -17,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.42,
  },
  crosshairH: {
    position: 'absolute',
    width: 28,
    height: 1,
    backgroundColor: colors.mint,
  },
  crosshairV: {
    position: 'absolute',
    width: 1,
    height: 28,
    backgroundColor: colors.mint,
  },
  crosshairDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
  scanLine: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: 0,
    height: 2,
    shadowColor: colors.mint,
    shadowOpacity: 0.9,
    shadowRadius: 10,
  },
  hintBlock: {
    alignItems: 'center',
    gap: 4,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  hint: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  subhint: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
