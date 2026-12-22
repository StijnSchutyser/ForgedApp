import { Bike, Dumbbell, Flame, Footprints, HeartPulse, Moon, type LucideIcon } from 'lucide-react-native';
import { Image, StyleSheet, View } from 'react-native';

import WarmGlow from '../components/WarmGlow';
import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space } from '../design-system/theme';

/** Kinds of data around the Forged mark. Positions in % of the illustration. */
const BUBBLES: { icon: LucideIcon; left: `${number}%`; top: `${number}%`; large?: boolean }[] = [
  { icon: HeartPulse, left: '12%', top: '8%', large: true },
  { icon: Footprints, left: '2%', top: '58%' },
  { icon: Moon, left: '24%', top: '74%' },
  { icon: Flame, left: '64%', top: '2%' },
  { icon: Bike, left: '82%', top: '34%', large: true },
  { icon: Dumbbell, left: '66%', top: '72%' },
];

/** The Forged mark on the warm glow, with health and training data coming together around it. */
export default function ConnectIllustration() {
  return (
    <View style={styles.container} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <WarmGlow />
      <Image source={MARK} style={styles.mark} resizeMode="contain" />
      {BUBBLES.map((bubble) => (
        <View
          key={bubble.left}
          style={[styles.bubble, bubble.large && styles.bubbleLarge, { left: bubble.left, top: bubble.top }]}
        >
          <Icon
            icon={bubble.icon}
            size={bubble.large ? icon.size : icon.sizeInline}
            color={bubble.large ? colors.brandPrimary : colors.textSecondary}
          />
        </View>
      ))}
    </View>
  );
}

const MARK = require('../../assets/splash/forged-splash-mark.png');
/** Same height as the glow in the empty states. */
const HEIGHT = space[12] * 4;
const MARK_SIZE = space[12] * 2;
const BUBBLE = space[8] + space[2];
const BUBBLE_LARGE = space[12] + space[2];

const styles = StyleSheet.create({
  container: { height: HEIGHT, alignItems: 'center', justifyContent: 'center' },
  mark: { width: MARK_SIZE, height: MARK_SIZE },
  bubble: {
    position: 'absolute',
    width: BUBBLE,
    height: BUBBLE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  bubbleLarge: { width: BUBBLE_LARGE, height: BUBBLE_LARGE },
});
