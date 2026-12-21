import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '../design-system/Icon';
import { colors, layout, space, typography } from '../design-system/theme';
import PrimaryButton from './PrimaryButton';
import WarmGlow from './WarmGlow';

type Props = {
  icon: LucideIcon;
  title: string;
  body: string;
  /** The one primary action of the screen, e.g. "Schema maken". */
  action?: { label: string; onPress: () => void };
  /** Tab screens without a top bar keep clear of the status bar. */
  safeTop?: boolean;
};

/**
 * A screen with nothing in it yet: a large icon on a warm amber glow,
 * a title, a short explanation and, where it helps, one primary action.
 * The glow has no edge, so it melts into the background.
 */
export default function EmptyState({ icon, title, body, action, safeTop = false }: Props) {
  return (
    <SafeAreaView style={styles.screen} edges={safeTop ? ['top'] : []}>
      <View style={styles.content}>
        <View style={styles.halo} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <WarmGlow />
          <Icon icon={icon} size={ICON} color={colors.brandPrimary} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.body}>{body}</Text>
        </View>
        {action && (
          <View style={styles.action}>
            <PrimaryButton label={action.label} onPress={action.onPress} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

/** Empty-state icon: larger than the usual 24/20/16, as an illustration. */
const ICON = space[12];
/** The glow is an oval in the proportions of the design (about 2 : 1), 352 × 176pt. */
const GLOW_WIDTH = space[12] * 7 + space[4];
const GLOW_HEIGHT = GLOW_WIDTH / 2;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[6],
    padding: layout.screenMargin,
    paddingBottom: space[12],
  },
  halo: { width: GLOW_WIDTH, height: GLOW_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  text: { alignItems: 'center', gap: space[2], maxWidth: GLOW_WIDTH },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  action: { alignSelf: 'stretch' },
});
