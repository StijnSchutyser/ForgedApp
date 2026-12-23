import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, layout, space } from '../design-system/theme';

/**
 * Cards that follow each other, joined by a small neck like links in a chain. Only for things
 * with an order: the parts of a plan, the exercises of a workout, the week and its streak.
 */
export default function Linked({ children }: { children: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <View>
      {items.map((item, i) => (
        <Fragment key={item.key ?? i}>
          {i > 0 && <Neck />}
          {item}
        </Fragment>
      ))}
    </View>
  );
}

const GAP = layout.linkGap;
/** The neck reaches this far into both cards, so their edge line doesn't cross it. */
const OVERLAP = 1;
const HEIGHT = GAP + OVERLAP * 2;
const WIDTH = space[12];
/** Half of the gap, so each side of the neck is a half circle. */
const CURVE = GAP / 2;

const BOTTOM = HEIGHT - OVERLAP;
/** Half circles on both sides, from the upper card to the lower one. */
const LEFT = `M0 ${OVERLAP} A${CURVE} ${CURVE} 0 0 1 0 ${BOTTOM}`;
const RIGHT = `M${WIDTH} ${OVERLAP} A${CURVE} ${CURVE} 0 0 0 ${WIDTH} ${BOTTOM}`;
const FILL = `${LEFT} V${HEIGHT} H${WIDTH} V${BOTTOM} A${CURVE} ${CURVE} 0 0 1 ${WIDTH} ${OVERLAP} V0 H0 Z`;

function Neck() {
  return (
    <View style={styles.neck} pointerEvents="none">
      <Svg width={WIDTH} height={HEIGHT}>
        <Path d={FILL} fill={colors.surfaceCard} />
        <Path d={LEFT} fill="none" stroke={colors.edge} />
        <Path d={RIGHT} fill="none" stroke={colors.edge} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  // Above the cards, so it covers their edge line where they meet.
  neck: { height: HEIGHT, marginVertical: -OVERLAP, zIndex: 1, alignItems: 'center' },
});
