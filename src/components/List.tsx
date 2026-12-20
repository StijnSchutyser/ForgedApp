import Ionicons from '@expo/vector-icons/Ionicons';
import { Children, isValidElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '../theme';

/** A titled group of rows, like the grouped lists in iOS Settings. */
export function ListSection({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: string;
  children: ReactNode;
}) {
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={styles.section}>
      {title && (
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title.toUpperCase()}
        </Text>
      )}
      <View style={styles.card}>
        {rows.map((row, i) => (
          <View key={i} style={i > 0 && styles.divider}>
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
  /** Element on the left, e.g. an avatar. */
  leading?: ReactNode;
  /** Element on the right instead of the value, e.g. a switch or badge. */
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  accessibilityHint?: string;
};

/** One row in a ListSection: label left, value or control right, chevron when tappable. */
export function ListRow({
  label,
  value,
  leading,
  trailing,
  onPress,
  disabled = false,
  destructive = false,
  accessibilityHint,
}: RowProps) {
  const content = (
    <>
      {leading}
      <Text style={[styles.label, destructive && styles.destructive, disabled && styles.muted]}>
        {label}
      </Text>
      {trailing ??
        (value !== undefined && (
          <Text style={styles.value} numberOfLines={2}>
            {value}
          </Text>
        ))}
      {/* Like iOS Settings: a chevron means "opens a screen"; red actions don't get one. */}
      {onPress && !trailing && !destructive && (
        <Ionicons name="chevron-forward" size={18} color={disabled ? colors.border : colors.textMuted} />
      )}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={value ? `${label}, ${value}` : label}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

/** Small grey label, e.g. "Binnenkort". */
export function Badge({ label }: { label: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.textMuted,
    paddingHorizontal: 4,
  },
  sectionFooter: { fontSize: 13, lineHeight: 18, color: colors.textMuted, paddingHorizontal: 4 },
  card: {
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  pressed: { backgroundColor: colors.inputBackground },
  label: { flex: 1, fontSize: 16, color: colors.text },
  value: { flexShrink: 1, maxWidth: '60%', textAlign: 'right', fontSize: 15, color: colors.textMuted },
  destructive: { color: colors.error, textAlign: 'center' },
  muted: { color: colors.textMuted },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: colors.inputBackground,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
});
