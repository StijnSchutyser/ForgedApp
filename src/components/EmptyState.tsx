import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTabBarRoom } from '../design-system/tabBar';
import { layout, space } from '../design-system/theme';
import PrimaryButton from './PrimaryButton';
import StatusHero from './StatusHero';

type Props = {
  icon: LucideIcon;
  title: string;
  body: string;
  /** The one primary action of the screen, e.g. "Schema maken". */
  action?: { label: string; onPress: () => void };
  /** Tab screens without a top bar keep clear of the status bar. */
  safeTop?: boolean;
};

/** A screen with nothing in it yet: a picture, a title, a short explanation and one primary action. */
export default function EmptyState({ icon, title, body, action, safeTop = false }: Props) {
  const room = useTabBarRoom();
  return (
    <SafeAreaView style={styles.screen} edges={safeTop ? ['top'] : []}>
      <View style={[styles.content, safeTop && { paddingBottom: space[12] + room }]}>
        <StatusHero icon={icon} title={title} body={body} />
        {action && <PrimaryButton label={action.label} onPress={action.onPress} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: space[6],
    padding: layout.screenMargin,
    paddingBottom: space[12],
  },
});
