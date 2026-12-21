import { StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * "Warm reflected light" from the Forged design: a soft amber oval that fades out completely,
 * so it has no visible edge. The colours are part of that artwork, not UI tokens.
 */
const STOPS = [
  { offset: 0, color: '#CF681E', opacity: 0.41 },
  { offset: 0.28, color: '#AC481D', opacity: 0.24 },
  { offset: 1, color: '#351910', opacity: 0 },
];

/** Fills its parent; the oval touches the parent's edges and is fully transparent there. */
export default function WarmGlow() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <RadialGradient id="warmGlow" cx="50%" cy="50%" rx="50%" ry="50%" fx="50%" fy="50%">
          {STOPS.map((stop) => (
            <Stop key={stop.offset} offset={stop.offset} stopColor={stop.color} stopOpacity={stop.opacity} />
          ))}
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#warmGlow)" />
    </Svg>
  );
}
