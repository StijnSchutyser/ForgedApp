import { StyleSheet, View } from 'react-native';

import SegmentedControl from '../components/SegmentedControl';
import { space } from '../design-system/theme';
import { usePro } from './ProProvider';

/** Switches between the user's own workouts and their clients. Only for who has a professional account. */
export default function AccountSwitch() {
  const { account, mode, switchTo } = usePro();
  if (!account) return null;
  return (
    <View style={styles.switch}>
      <SegmentedControl
        options={[
          { value: 'personal', label: 'Persoonlijk' },
          { value: 'pro', label: 'Professioneel' },
        ]}
        value={mode}
        onChange={switchTo}
      />
    </View>
  );
}

const styles = StyleSheet.create({ switch: { alignSelf: 'stretch', marginTop: space[4] } });
