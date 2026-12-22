import * as Haptics from 'expo-haptics';
import { Check, type LucideIcon } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = {
  label: string;
  /** Key fact under the label, e.g. "1 tot 3 jaar ervaring". */
  detail?: string;
  /** Longer explanation that sets this option apart from the others. */
  description?: string;
  /** A Lucide icon component, e.g. Flame. */
  icon?: LucideIcon;
  selected: boolean;
  onPress: () => void;
  /** "radio" = pick one, "checkbox" = pick several. */
  kind?: 'radio' | 'checkbox';
};

/**
 * A tappable card for single and multiple choice questions. The whole card is the tap target.
 * Marker per platform: iOS a circle that fills (like Reminders); Android a Material checkbox
 * or radio button. Selected state in amber.
 */
export default function OptionCard({ label, detail, description, icon: glyph, selected, onPress, kind = 'radio' }: Props) {
  function press() {
    if (ios) Haptics.selectionAsync();
    onPress();
  }

  const square = !ios && kind === 'checkbox';
  const androidRadio = !ios && kind === 'radio';

  return (
    <Pressable
      accessibilityRole={kind}
      accessibilityState={{ checked: selected }}
      onPress={press}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, ios && pressed && styles.pressed]}
    >
      {glyph && (
        <View style={[styles.iconCircle, selected && styles.iconCircleSelected]}>
          <Icon icon={glyph} size={icon.sizeInline} color={selected ? colors.onBrand : colors.textPrimary} />
        </View>
      )}
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {detail && <Text style={styles.detail}>{detail}</Text>}
        {description && <Text style={styles.description}>{description}</Text>}
      </View>
      <View style={[styles.marker, square && styles.markerSquare, selected && !androidRadio && styles.markerSelected, androidRadio && selected && styles.radioSelected]}>
        {selected && !androidRadio && <Icon icon={Check} size={icon.sizeSmall} color={colors.onBrand} />}
        {selected && androidRadio && <View style={styles.radioDot} />}
      </View>
    </Pressable>
  );
}

/** Marker sizes: 24 for the iOS circle, 20 for Material controls (18dp box plus border). */
const MARKER = ios ? 24 : 20;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 64,
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceCard,
  },
  cardSelected: { borderColor: colors.brandPrimary },
  pressed: { backgroundColor: colors.surfaceRaised, borderColor: colors.surfaceRaised },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  iconCircleSelected: { backgroundColor: colors.brandPrimary },
  text: { flex: 1, gap: space[1] },
  label: { ...typography.headline, color: colors.textPrimary },
  detail: { ...typography.label, color: colors.textPrimary },
  description: { ...typography.body, color: colors.textSecondary },
  marker: {
    width: MARKER,
    height: MARKER,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.borderControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerSquare: { borderRadius: radius.xs / 2 },
  markerSelected: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
  radioSelected: { borderColor: colors.brandPrimary },
  radioDot: {
    width: MARKER / 2,
    height: MARKER / 2,
    borderRadius: radius.pill,
    backgroundColor: colors.brandPrimary,
  },
});
