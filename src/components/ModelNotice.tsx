import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';

interface ModelNoticeProps {
  title: string;
  message: string;
  onPress: () => void;
}

export function ModelNotice({ title, message, onPress }: ModelNoticeProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={message}
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}
    >
      <BlurView
        intensity={50}
        tint="dark"
        blurMethod="dimezisBlurViewSdk31Plus"
        style={styles.blur}
      >
        <View style={styles.icon}>
          <Ionicons name="warning" size={15} color={colors.gold} />
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Ionicons
          name="information-circle-outline"
          size={16}
          color={colors.textMuted}
        />
      </BlurView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: spacing.sm,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.74,
  },
  blur: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 179, 0, 0.30)',
    backgroundColor: 'rgba(46, 34, 10, 0.55)',
  },
  icon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 179, 0, 0.14)',
  },
  title: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: '#FFE0A3',
  },
});
