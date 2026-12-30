import type { LucideIcon } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Keyboard,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, radius, space, typography } from '../design-system/theme';
import IconTile from './IconTile';
import PrimaryButton, { type ButtonVariant } from './PrimaryButton';

type Action = {
  label: string;
  /** Runs once the sheet is gone, so it can safely navigate. */
  onPress: () => void;
  /** primary (default) for going on, danger for a delete that was asked for, destructive for a delete in a menu. */
  variant?: ButtonVariant;
};

export type ActionSheetRequest = {
  icon: LucideIcon;
  title: string;
  body?: string;
  /** Most likely choice first. Leave out for a message that only needs to be read. */
  actions?: Action[];
  /** Label of the last button, which changes nothing. Swiping down or tapping outside does the same. */
  cancel?: string;
};

/** iOS can't show a next sheet, or the photo library, while the action sheet is still going away: wait this long. */
export const SHEET_GONE_MS = 100;

let present: ((request: ActionSheetRequest) => void) | null = null;

/**
 * Asks something in a bottom sheet in the Forged style, instead of Alert.alert. Works from anywhere.
 * Never call it from a screen that is a sheet itself: sheets don't stack (DESIGN.md).
 */
export function openActionSheet(request: ActionSheetRequest) {
  Keyboard.dismiss();
  present?.(request);
}

/** Draws the sheet for openActionSheet. Rendered once, in the root layout. */
export default function ActionSheetHost() {
  const [request, setRequest] = useState<ActionSheetRequest | null>(null);

  useEffect(() => {
    present = setRequest;
    return () => {
      present = null;
    };
  }, []);

  const close = useCallback((action?: Action) => {
    setRequest(null);
    // Let the sheet go away first; iOS can't move to another screen underneath it.
    if (action) requestAnimationFrame(action.onPress);
  }, []);

  return request && <Sheet request={request} onClose={close} />;
}

const ios = Platform.OS === 'ios';
const OPEN_MS = 280;
const CLOSE_MS = 200;
/** Dragged this far, or flicked this fast (points per millisecond), the sheet closes. */
const DRAG_TO_CLOSE = 80;
const FLICK_TO_CLOSE = 0.8;

function Sheet({ request, onClose }: { request: ActionSheetRequest; onClose: (action?: Action) => void }) {
  const { icon, title, body, actions = [], cancel = 'Annuleren' } = request;
  const { bottom, top } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // How far the sheet is below its place: 0 is open, the screen height is gone.
  const [offset] = useState(() => new Animated.Value(height));
  const closing = useRef(false);
  const reduceMotion = useRef(false);
  // Only very large text needs scrolling; otherwise the text is part of what you drag down.
  const [contentHeight, setContentHeight] = useState(0);
  const [viewHeight, setViewHeight] = useState(0);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduced) => {
        if (!active || closing.current) return;
        reduceMotion.current = reduced;
        Animated.timing(offset, {
          toValue: 0,
          duration: reduced ? 0 : OPEN_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      });
    return () => {
      active = false;
    };
  }, [offset]);

  function close(action?: Action) {
    // A second tap while the sheet slides away does nothing.
    if (closing.current) return;
    closing.current = true;
    Animated.timing(offset, {
      toValue: height,
      duration: reduceMotion.current ? 0 : CLOSE_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => onClose(action));
  }

  // The responder is made once, so it reaches the newest close through a ref.
  const latestClose = useRef(close);
  useEffect(() => {
    latestClose.current = close;
  });
  const [drag] = useState(() => {
    const settle = () => Animated.spring(offset, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dx, dy }) => !closing.current && dy > space[2] && dy > Math.abs(dx),
      onPanResponderMove: (_, { dy }) => offset.setValue(Math.max(0, dy)),
      onPanResponderRelease: (_, { dy, vy }) => {
        if (dy > DRAG_TO_CLOSE || vy > FLICK_TO_CLOSE) latestClose.current();
        else settle();
      },
      onPanResponderTerminate: settle,
    });
  });

  const danger = actions.some((a) => a.variant === 'danger');
  const scrim = offset.interpolate({ inputRange: [0, height / 2], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={() => close()}>
      <Animated.View style={[styles.scrim, { opacity: scrim }]}>
        {/* The cancel button does the same, so a screen reader can skip this. */}
        <Pressable
          style={styles.fill}
          onPress={() => close()}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      </Animated.View>

      <View style={styles.place} pointerEvents="box-none">
        <Animated.View
          {...drag.panHandlers}
          accessibilityViewIsModal
          onAccessibilityEscape={() => close()}
          style={[
            styles.sheet,
            {
              maxHeight: height - top - space[4],
              // iOS: the corners follow those of the screen. Android: stay clear of the navigation bar.
              marginBottom: ios ? space[2] : bottom + space[2],
              paddingBottom: ios ? Math.max(bottom - space[2], space[4]) : space[4],
              transform: [{ translateY: offset }],
            },
          ]}
        >
          <View style={styles.grabber} />
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            scrollEnabled={contentHeight > viewHeight + 1}
            onContentSizeChange={(_, value) => setContentHeight(value)}
            onLayout={(e) => setViewHeight(e.nativeEvent.layout.height)}
          >
            <IconTile
              icon={icon}
              size={56}
              tone={danger ? 'neutral' : 'ember'}
              color={danger ? colors.danger : undefined}
            />
            <View style={styles.text}>
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
              {!!body && <Text style={styles.body}>{body}</Text>}
            </View>
          </ScrollView>
          <View style={styles.actions}>
            {actions.map((action) => (
              <PrimaryButton
                key={action.label}
                label={action.label}
                variant={action.variant}
                onPress={() => close(action)}
              />
            ))}
            <PrimaryButton
              label={cancel}
              variant={actions.length > 0 ? 'secondary' : 'primary'}
              onPress={() => close()}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  place: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderRadius: radius.frame,
    borderWidth: 1,
    borderColor: colors.edge,
    borderTopColor: colors.edgeLight,
    backgroundColor: colors.surfaceCard,
    marginHorizontal: space[2],
    paddingHorizontal: layout.screenMargin,
    paddingTop: space[2],
    gap: space[6],
  },
  grabber: {
    alignSelf: 'center',
    width: space[8],
    height: space[1],
    borderRadius: radius.pill,
    backgroundColor: colors.borderControl,
  },
  // Takes the height of its text, and gives way when the sheet reaches the top.
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { alignItems: 'center', gap: space[4] },
  text: { gap: space[2], paddingHorizontal: space[2] },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  actions: { gap: space[2] },
});
