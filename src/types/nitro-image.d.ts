import type { StyleProp, ViewStyle } from 'react-native';

declare module 'react-native-nitro-image' {
  interface NitroImageProps {
    style?: StyleProp<ViewStyle>;
    resizeMode?: 'cover' | 'contain' | 'center' | 'stretch';
  }
}
