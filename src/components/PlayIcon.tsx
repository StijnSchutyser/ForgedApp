import { useId } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { gradients, icon } from '../design-system/theme';

/** The filled play icon that starts a workout, from pink to amber. The shape of Lucide's Play, which can't hold a gradient. */
export default function PlayIcon({ size = icon.size }: { size?: number }) {
  const id = `play-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={4} y1={4} x2={18} y2={20}>
          {gradients.progress.map((color, i, { length }) => (
            <Stop key={color} offset={i / (length - 1)} stopColor={color} />
          ))}
        </LinearGradient>
      </Defs>
      <Path
        d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
        fill={`url(#${id})`}
        stroke={`url(#${id})`}
        strokeWidth={icon.strokeWidth}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
