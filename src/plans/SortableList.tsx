import * as Haptics from 'expo-haptics';
import { GripVertical } from 'lucide-react-native';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type GestureResponderEvent, type ViewInstance } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space } from '../design-system/theme';

/** What a row needs to be dragged: put DragHandle around its title. */
export type Sorting = {
  /** While dragging every row of the list is only its title, SORT_ROW high, so there is little way to go. */
  compact: boolean;
  /** False when it can't start; the row then stays where it is. */
  onStart: () => boolean;
  onDrag: (by: number) => void;
  onDrop: (by: number) => void;
};

type Props = {
  /** Without `sorting` the row can't be dragged: it is the only one. */
  rows: { key: string; render: (sorting?: Sorting) => ReactNode }[];
  onMove: (from: number, to: number) => void;
  /** While dragging, the screen itself has to stay still. */
  onDragging: (dragging: boolean) => void;
  /** Where the row ended up on the screen, to scroll there when it is out of sight. */
  onPlaced: (top: number) => void;
};

type Drag = {
  from: number;
  by: number;
  /** The list keeps its height, and the held row its place under the finger, although the rows are shorter now. */
  height: number;
  top: number;
};

/** Rows to put in another order by holding and dragging them. The arrows of PartOrder do the same without a gesture. */
export default function SortableList({ rows, onMove, onDragging, onPlaced }: Props) {
  const list = useRef<ViewInstance>(null);
  const views = useRef(new Map<string, ViewInstance>());
  const [drag, setDrag] = useState<Drag | null>(null);
  const placed = useRef<string | null>(null);
  const to = drag ? targetOf(drag.from, drag.by, rows.length) : 0;

  useLayoutEffect(() => {
    if (drag || !placed.current) return;
    const view = views.current.get(placed.current);
    placed.current = null;
    if (view) onPlaced(view.getBoundingClientRect().top);
  });

  function start(from: number) {
    const box = list.current?.getBoundingClientRect();
    const row = views.current.get(rows[from].key)?.getBoundingClientRect();
    if (!box || !row) return false;
    const room = Math.max(0, box.height - rows.length * SORT_ROW);
    setDrag({ from, by: 0, height: box.height, top: Math.min(room, Math.max(0, row.top - box.top - from * SORT_ROW)) });
    onDragging(true);
    return true;
  }

  function drop(from: number, by: number) {
    const place = targetOf(from, by, rows.length);
    placed.current = rows[from].key;
    setDrag(null);
    onDragging(false);
    if (place !== from) onMove(from, place);
  }

  return (
    <View ref={list} style={drag && { height: drag.height, paddingTop: drag.top }}>
      {rows.map(({ key, render }, i) => {
        const held = drag?.from === i;
        // The rows in between make room.
        const shift = !drag || held ? 0 : i > drag.from && i <= to ? -SORT_ROW : i < drag.from && i >= to ? SORT_ROW : 0;
        return (
          <View
            key={key}
            ref={(view) => {
              if (view) views.current.set(key, view);
              else views.current.delete(key);
            }}
            style={[held && styles.held, drag && { transform: [{ translateY: held ? drag.by : shift }] }]}
          >
            {i > 0 && !held && <View style={styles.divider} />}
            {render(
              rows.length > 1
                ? {
                    compact: !!drag,
                    onStart: () => start(i),
                    onDrag: (by) => setDrag((now) => now && { ...now, by }),
                    onDrop: (by) => drop(i, by),
                  }
                : undefined,
            )}
          </View>
        );
      })}
    </View>
  );
}

const targetOf = (from: number, by: number, count: number) =>
  Math.min(count - 1, Math.max(0, from + Math.round(by / SORT_ROW)));

/** The title of a row, with a grip. Hold it for a moment and it comes along with the finger; a swipe still scrolls. */
export function DragHandle({ sorting, children }: { sorting?: Sorting; children: ReactNode }) {
  const view = useRef<ViewInstance>(null);
  const touch = useRef<{ x: number; y: number; timer?: ReturnType<typeof setTimeout>; active: boolean } | null>(null);
  // The timer starts the drag with the newest list, not with the one from when the finger came down.
  const latest = useRef(sorting);
  useLayoutEffect(() => {
    latest.current = sorting;
  });

  // Browsers scroll along with the finger, unless the page says no at every move.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = view.current as unknown as HTMLElement | null;
    const stay = (event: Event) => {
      if (touch.current?.active) event.preventDefault();
    };
    element?.addEventListener('touchmove', stay, { passive: false });
    return () => element?.removeEventListener('touchmove', stay);
  }, []);

  function release(by: number) {
    const last = touch.current;
    touch.current = null;
    clearTimeout(last?.timer);
    if (last?.active) latest.current?.onDrop(by);
  }

  // Taken off the screen while holding.
  useEffect(() => () => clearTimeout(touch.current?.timer), []);

  const by = (e: GestureResponderEvent) => e.nativeEvent.pageY - (touch.current?.y ?? 0);

  return (
    <View
      ref={view}
      onStartShouldSetResponder={() => !!sorting}
      onResponderTerminationRequest={() => !touch.current?.active}
      onResponderGrant={(e) => {
        const { pageX: x, pageY: y } = e.nativeEvent;
        const timer = setTimeout(() => {
          if (!touch.current || !latest.current?.onStart()) return;
          touch.current.active = true;
          if (Platform.OS === 'ios') Haptics.selectionAsync();
          else if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Long_Press);
        }, HOLD_MS);
        touch.current = { x, y, timer, active: false };
      }}
      onResponderMove={(e) => {
        const now = touch.current;
        if (!now) return;
        if (now.active) return latest.current?.onDrag(by(e));
        // Moved before it was held long enough: that is scrolling.
        if (Math.hypot(e.nativeEvent.pageX - now.x, by(e)) > SLACK) release(0);
      }}
      onResponderRelease={(e) => release(by(e))}
      onResponderTerminate={() => release(0)}
      style={[styles.handle, !!sorting && Platform.OS === 'web' && WEB_HANDLE]}
    >
      {sorting && (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Icon icon={GripVertical} size={icon.sizeInline} color={colors.textMuted} />
        </View>
      )}
      <View style={styles.title}>{children}</View>
    </View>
  );
}

/** Every row has this height while dragging, so the distance says which place it is. */
export const SORT_ROW = 60;
const HOLD_MS = 250;
/** How far a finger may move while holding still. */
const SLACK = 8;
/** Holding text would select it, or open the menu of the browser. */
const WEB_HANDLE = { cursor: 'grab', userSelect: 'none', WebkitTouchCallout: 'none' } as object;

const styles = StyleSheet.create({
  held: { zIndex: 1, borderRadius: radius.sm, backgroundColor: colors.surfaceRaised },
  divider: {
    position: 'absolute',
    top: 0,
    left: space[4],
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderDivider,
  },
  // Reaches above and below the title, so it is easy to hold.
  handle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: space[3], marginVertical: -space[3] },
  title: { flex: 1 },
});
