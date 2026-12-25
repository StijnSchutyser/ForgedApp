import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors, gradients } from '../design-system/theme';

const { carbon, coal, iron, copper, hot, amber, gold } = gradients.ember;

type Tone = 'hero' | 'scene' | 'quiet';

/** A soft spot of colour. Positions and radii in percent of the glow. */
type Spot = { x: number; y: number; rx: number; ry: number; color: string; opacity: number };

/** Vertical base colours plus the spots on top, dark at the top so light text and the status bar stay readable. */
const TONES: Record<Tone, { base: [offset: number, color: string, opacity?: number][]; spots: Spot[] }> = {
  /**
   * Behind the top of a main screen: greeting or number on the dark part, panel on the bright part.
   * It stays copper at the bottom, so the amber button on the panel is the brightest thing there.
   */
  hero: {
    base: [
      [0, carbon],
      [0.3, coal],
      [0.68, iron],
      [1, copper],
    ],
    spots: [
      { x: 100, y: 50, rx: 75, ry: 42, color: copper, opacity: 0.75 },
      { x: 0, y: 92, rx: 75, ry: 36, color: hot, opacity: 0.7 },
      { x: 92, y: 108, rx: 75, ry: 34, color: hot, opacity: 0.55 },
      { x: 0, y: 26, rx: 60, ry: 34, color: carbon, opacity: 0.7 },
    ],
  },
  /** A framed picture, for signing in and unlocking. */
  scene: {
    base: [
      [0, coal],
      [0.55, iron],
      [1, copper],
    ],
    spots: [
      { x: 10, y: 0, rx: 85, ry: 75, color: carbon, opacity: 0.9 },
      { x: 100, y: 30, rx: 60, ry: 70, color: copper, opacity: 0.8 },
      { x: 0, y: 105, rx: 70, ry: 65, color: hot, opacity: 0.9 },
      { x: 85, y: 115, rx: 75, ry: 65, color: amber, opacity: 0.95 },
    ],
  },
  /** A faint warmth at the top of a calm screen; melts into the canvas. */
  quiet: {
    base: [
      [0, coal, 0.8],
      [0.5, coal, 0.4],
      [1, coal, 0],
    ],
    spots: [
      { x: 85, y: 0, rx: 110, ry: 80, color: iron, opacity: 0.6 },
      { x: 100, y: 0, rx: 60, ry: 45, color: copper, opacity: 0.35 },
    ],
  },
};

/** Fades a spot out along a soft curve instead of a straight line, so its edge never shows. */
const FALLOFF = [
  [0, 1],
  [0.25, 0.84],
  [0.5, 0.5],
  [0.75, 0.16],
  [1, 0],
];

/**
 * The ember glow of Forged: heated metal, from carbon to amber. Fills its parent; the parent sets
 * the shape. Only on the screens in DESIGN.md (rule 12), at most one per screen, and always with a dark panel or a title on it.
 */
export default function Glow({ tone = 'scene', bars = false }: { tone?: Tone; bars?: boolean }) {
  // Colons are not allowed in an SVG reference.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { base, spots } = TONES[tone];
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={`${id}base`} x1="0%" y1="0%" x2="0%" y2="100%">
          {base.map(([offset, color, opacity = 1]) => (
            <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
          ))}
        </LinearGradient>
        {spots.map((spot, i) => (
          <RadialGradient
            key={i}
            id={`${id}spot${i}`}
            cx={`${spot.x}%`}
            cy={`${spot.y}%`}
            fx={`${spot.x}%`}
            fy={`${spot.y}%`}
            rx={`${spot.rx}%`}
            ry={`${spot.ry}%`}
          >
            {FALLOFF.map(([offset, opacity]) => (
              <Stop key={offset} offset={offset} stopColor={spot.color} stopOpacity={opacity * spot.opacity} />
            ))}
          </RadialGradient>
        ))}
        {bars && (
          <LinearGradient id={`${id}bar`} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset={0} stopColor={gold} stopOpacity={0} />
            <Stop offset={0.5} stopColor={gold} stopOpacity={0.5} />
            <Stop offset={1} stopColor={gold} stopOpacity={0} />
          </LinearGradient>
        )}
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id}base)`} />
      {spots.map((_, i) => (
        <Rect key={i} width="100%" height="100%" fill={`url(#${id}spot${i})`} />
      ))}
      {bars &&
        BARS.map(({ x, height }) => (
          <Rect
            key={x}
            x={`${x}%`}
            y={`${50 - height / 2}%`}
            width={BAR_WIDTH}
            height={`${height}%`}
            fill={`url(#${id}bar)`}
          />
        ))}
    </Svg>
  );
}

const BAR_WIDTH = 2;
/** Upright bars, like plates on a barbell: tallest at the sides, shrinking towards the middle. */
const BARS = Array.from({ length: 27 }, (_, i) => {
  const x = 2 + (i * 96) / 26;
  return { x, height: 34 + Math.abs(x - 50) * 0.75 };
});

/** Amber to copper, for small solid shapes: icon tiles and the chosen bar in a chart. */
export function GradientFill() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const last = gradients.tile.length - 1;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="60%" y2="100%">
          {gradients.tile.map((color, i) => (
            <Stop key={color} offset={i / last} stopColor={color} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Covers what scrolls behind the status bar: solid at the top, gone at the bottom. */
export function CanvasFade() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset={0} stopColor={colors.surfaceCanvas} stopOpacity={1} />
          <Stop offset={0.7} stopColor={colors.surfaceCanvas} stopOpacity={0.9} />
          <Stop offset={1} stopColor={colors.surfaceCanvas} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
