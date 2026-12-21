import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '../theme';

interface LeafMarkProps {
  size?: number;
}

export function LeafMark({ size = 40 }: LeafMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx="24" cy="24" r="23" fill={colors.mint} />
      <Path
        d="M13.6 34.8C13.2 22.9 21.7 14.4 35.7 13.2C35.2 26.5 26.9 34.7 13.6 34.8Z"
        fill={colors.forest}
      />
      <Path
        d="M17.2 31.4C22.2 26.8 27 22.1 32.1 17.2"
        stroke={colors.mint}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <Path
        d="M17.6 31.6C16.6 33.4 16 35.4 15.8 37.4"
        stroke={colors.forest}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <Circle cx="35.4" cy="12.4" r="2.1" fill={colors.gold} />
    </Svg>
  );
}
