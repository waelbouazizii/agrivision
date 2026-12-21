import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, shadow } from '../theme';

interface ShutterButtonProps {
  frozen: boolean;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
}

export function ShutterButton({
  frozen,
  onPress,
  disabled = false,
  accessibilityLabel,
}: ShutterButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={10}
      style={({ pressed }) => [
        styles.pressable,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.outerRing}>
        <LinearGradient
          colors={
            frozen
              ? [colors.mint, '#C8E6C9']
              : [colors.forestDeep, colors.forestBright]
          }
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.inner}
        >
          <Ionicons
            name={frozen ? 'play' : 'pause'}
            size={28}
            color={frozen ? colors.forestDeep : colors.mint}
          />
        </LinearGradient>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.control,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.4,
  },
  outerRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2.5,
    borderColor: 'rgba(247, 251, 247, 0.88)',
    padding: 6,
    backgroundColor: 'rgba(14, 23, 17, 0.16)',
  },
  inner: {
    flex: 1,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
