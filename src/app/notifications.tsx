import { Bell } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import StatusHero from '../components/StatusHero';
import { colors, layout } from '../design-system/theme';

/** In-app notifications. Empty for now; the notifications themselves come later. */
export default function NotificationsScreen() {
  return (
    <View style={styles.screen}>
      <StatusHero
        icon={Bell}
        title="Nog geen meldingen"
        body="Hier verschijnen straks herinneringen voor je workouts en nieuws over je voortgang."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: layout.screenMargin,
    backgroundColor: colors.surfaceCanvas,
  },
});
