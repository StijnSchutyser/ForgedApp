import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';

type Row = { key: string; name: string };

type Props = {
  rows: Row[];
  /** Moves a row to another place. */
  onMove: (from: number, to: number) => void;
  /** While dragging, the screen itself has to stay still. */
  onDragging: (dragging: boolean) => void;
};

/** The exercises of one part as short rows, to drag or to move with the arrows. A superset moves as one. */
export default function PartOrder({ rows, onMove, onDragging }: Props) {
  /** Which row is held, and how far it is from its place. */
  const [drag, setDrag] = useState<{ from: number; by: number } | null>(null);
  const to = drag ? targetOf(drag.from, drag.by, rows.length) : 0;

  function drop(from: number, by: number) {
    const place = targetOf(from, by, rows.length);
    setDrag(null);
    onDragging(false);
    if (place !== from) onMove(from, place);
  }

  return (
    <View>
      {rows.map((row, i) => {
        const held = drag?.from === i;
        // The rows in between make room.
        const shift = !drag || held ? 0 : i > drag.from && i <= to ? -ROW : i < drag.from && i >= to ? ROW : 0;
        return (
          <View key={row.key} style={[styles.row, held && styles.held, { transform: [{ translateY: held ? drag.by : shift }] }]}>
            <Handle
              onDrag={(by) => {
                if (!drag) onDragging(true);
                setDrag({ from: i, by });
              }}
              onDrop={(by) => drop(i, by)}
            />
            <Text style={styles.name} numberOfLines={2}>
              {row.name}
            </Text>
            <Arrow icon={ChevronUp} label={`${row.name} omhoog`} disabled={i === 0} onPress={() => onMove(i, i - 1)} />
            <Arrow
              icon={ChevronDown}
              label={`${row.name} omlaag`}
              disabled={i === rows.length - 1}
              onPress={() => onMove(i, i + 1)}
            />
          </View>
        );
      })}
    </View>
  );
}

const targetOf = (from: number, by: number, count: number) =>
  Math.min(count - 1, Math.max(0, from + Math.round(by / ROW)));

type HandleProps = { onDrag: (by: number) => void; onDrop: (by: number) => void };

function Handle({ onDrag, onDrop }: HandleProps) {
  const start = useRef(0);
  const by = (e: GestureResponderEvent) => e.nativeEvent.pageY - start.current;
  return (
    // Screen readers use the arrows.
    <View
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        start.current = e.nativeEvent.pageY;
        onDrag(0);
      }}
      onResponderMove={(e) => onDrag(by(e))}
      onResponderRelease={(e) => onDrop(by(e))}
      onResponderTerminate={() => onDrop(0)}
      style={[styles.handle, Platform.OS === 'web' && WEB_HANDLE]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Icon icon={GripVertical} size={icon.sizeInline} color={colors.textMuted} />
    </View>
  );
}

type ArrowProps = { icon: typeof ChevronUp; label: string; disabled: boolean; onPress: () => void };

function Arrow({ icon: glyph, label, disabled, onPress }: ArrowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Icon icon={glyph} size={icon.sizeInline} color={disabled ? colors.disabledContent : colors.textPrimary} />
    </Pressable>
  );
}

/** Keeps a browser from scrolling the page while dragging. */
const WEB_HANDLE = { touchAction: 'none', cursor: 'grab' } as object;
/** Every row has the same height, so the distance says which place it is. */
const ROW = 60;
const TARGET = Platform.OS === 'ios' ? touch.ios : touch.android;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: ROW, paddingRight: space[2] },
  held: { zIndex: 1, borderRadius: radius.sm, backgroundColor: colors.surfaceRaised },
  handle: { width: TARGET, height: ROW, alignItems: 'center', justifyContent: 'center' },
  name: { ...typography.body, flex: 1, color: colors.textPrimary },
  arrow: { width: TARGET, height: TARGET, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
