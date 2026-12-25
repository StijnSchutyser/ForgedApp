import SegmentedControl from '../components/SegmentedControl';
import { usePro } from './ProProvider';

/** Switches between the user's own workouts and their clients. Only for who has a professional account. */
export default function AccountSwitch() {
  const { account, mode, switchTo } = usePro();
  if (!account) return null;
  return (
    <SegmentedControl
      options={[
        { value: 'personal', label: 'Persoonlijk' },
        { value: 'pro', label: 'Professioneel' },
      ]}
      value={mode}
      onChange={switchTo}
    />
  );
}
