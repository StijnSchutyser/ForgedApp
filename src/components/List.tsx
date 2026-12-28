import { ChevronRight } from 'lucide-react-native';
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, surfaces, touch, typography } from '../design-system/theme';
import SectionHeading from './SectionHeading';

const ios = Platform.OS === 'ios';

/**
 * A titled group of rows in a card, with a thin inset line between them. The same on iOS, Android and the web.
 */
export function ListSection({
  title,
  large = false,
  footer,
  children,
}: {
  title?: string;
  /** The title as a heading, for the main groups of a screen instead of a small label. */
  large?: boolean;
  footer?: string;
  children: ReactNode;
}) {
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={[styles.section, large && styles.sectionLarge]}>
      {title &&
        (large ? (
          <SectionHeading>{title}</SectionHeading>
        ) : (
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {title}
          </Text>
        ))}
      <View style={styles.card}>
        {rows.map((row, i) => (
          <View key={i}>
            {i > 0 && <View style={styles.divider} />}
            {row}
          </View>
        ))}
      </View>
      {footer && <Text style={styles.sectionFooter}>{footer}</Text>}
    </View>
  );
}

type RowProps = {
  label: string;
  value?: string;
  /** A short number on a badge instead of the value, e.g. how many things are chosen. */
  badge?: string;
  /** What screen readers say for the value or badge, when that is short on screen. */
  spokenValue?: string;
  /** Second, quieter line under the label; or an element whose `text` says the same for screen readers. */
  detail?: string | ReactElement<{ text: string }>;
  /** Small drawing under the value that says the same, e.g. a week as little bars. */
  meter?: ReactNode;
  /** Element on the left, e.g. an avatar. */
  leading?: ReactNode;
  /** Element on the right instead of the value, e.g. a switch or badge. */
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  /**
   * Keeps the row on one line. Names the side that can get long and is then cut:
   * the value (e.g. an email address after a fixed label) or the label (e.g. the name of a client).
   */
  oneLine?: 'value' | 'label';
  /** For a row that is ticked on and off; put the tick itself in trailing. */
  checked?: boolean;
  /** For a row that opens and closes something below it. */
  expanded?: boolean;
  accessibilityHint?: string;
};

/**
 * One row in a ListSection: label left, value or control right.
 * A chevron shows that the row opens something. Without one, the row is only there to read.
 */
export function ListRow({
  label,
  value,
  badge,
  spokenValue = badge ?? value,
  detail,
  meter,
  leading,
  trailing,
  onPress,
  disabled = false,
  destructive = false,
  oneLine,
  checked,
  expanded,
  accessibilityHint,
}: RowProps) {
  const spoken = [label, isValidElement<{ text: string }>(detail) ? detail.props.text : detail, spokenValue].filter(Boolean).join(', ');
  const content = (
    <>
      {leading}
      <View style={oneLine === 'value' ? styles.fixedText : styles.text}>
        <Text style={[styles.label, destructive && styles.destructive, disabled && styles.muted]} numberOfLines={oneLine ? 1 : undefined}>
          {label}
        </Text>
        {typeof detail === 'string' ? detail !== '' && <Text style={styles.detail}>{detail}</Text> : detail}
      </View>
      {trailing ??
        (badge !== undefined ? (
          <Badge label={badge} />
        ) : (
          value !== undefined && (
            <View style={[styles.valueSide, oneLine === 'value' && styles.cutValue]}>
              <Text style={styles.value} numberOfLines={oneLine ? 1 : 2}>
                {value}
              </Text>
              {meter}
            </View>
          )
        ))}
      {/* A chevron means "opens a screen"; red actions don't get one. */}
      {onPress && !trailing && !destructive && (
        <Icon icon={ChevronRight} size={icon.sizeInline} color={disabled ? colors.disabledContent : colors.textMuted} />
      )}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={spoken}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole={checked === undefined ? 'button' : 'checkbox'}
      accessibilityLabel={spoken}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, checked, expanded }}
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [styles.row, ios && pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

/** Small label on a raised surface, e.g. "Binnenkort" or a number. */
export function Badge({ label }: { label: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

/** Row title: 17pt on iOS (like the system lists), body size on Android. */
const rowTitle = ios ? { ...typography.headline, fontFamily: typography.body.fontFamily } : typography.body;

const styles = StyleSheet.create({
  section: { gap: space[2] },
  sectionTitle: { ...typography.eyebrow, color: colors.textMuted, paddingHorizontal: space[4] },
  sectionLarge: { gap: space[3] },
  sectionFooter: { ...typography.caption, color: colors.textMuted, paddingHorizontal: space[4] },
  card: { ...surfaces.card, overflow: 'hidden' },
  // Inset divider: starts under the text, not at the card edge.
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: space[4],
    backgroundColor: colors.borderDivider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: ios ? touch.ios + space[2] : 56,
    paddingHorizontal: space[4],
    paddingVertical: space[3],
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  text: { flex: 1 },
  // As wide as the label itself; the limit only matters with very large text.
  fixedText: { flexShrink: 0, maxWidth: '70%' },
  label: { ...rowTitle, color: colors.textPrimary },
  detail: { ...typography.caption, color: colors.textMuted },
  value: {
    ...typography.body,
    textAlign: 'right',
    color: colors.textMuted,
  },
  valueSide: { flexShrink: 1, maxWidth: '60%', gap: space[1] },
  // Takes what the label leaves.
  cutValue: { flex: 1, maxWidth: '100%' },
  destructive: { color: colors.danger, textAlign: 'center' },
  muted: { color: colors.disabledContent },
  badge: {
    paddingHorizontal: space[2],
    paddingVertical: space[1],
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  badgeText: { ...typography.label, color: colors.textSecondary },
});
