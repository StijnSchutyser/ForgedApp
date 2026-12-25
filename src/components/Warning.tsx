import { CircleAlert } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, space, typography } from '../design-system/theme';

/** A quiet warning under the label of a row: icon and colour, so never colour alone. */
export default function Warning({ text }: { text: string }) {
  return (
    <View style={styles.warning}>
      <View style={styles.icon}>
        <Icon icon={CircleAlert} size={icon.sizeSmall} color={colors.warning} />
      </View>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  warning: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  icon: { flexShrink: 0 },
  text: { ...typography.caption, flexShrink: 1, color: colors.warning },
});
