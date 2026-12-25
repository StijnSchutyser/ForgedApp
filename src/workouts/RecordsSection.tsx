import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';

import { ListRow, ListSection } from '../components/List';
import { Icon } from '../design-system/Icon';
import { colors, icon } from '../design-system/theme';
import { amountUnit } from '../exercises/amount';
import type { UnitSystem } from '../profile/types';
import { setText, shortDate } from './format';
import { personalRecords } from './stats';
import type { Workout } from './types';

/** The newest ones; the rest is one tap away. */
const SHOWN = 3;

type Props = {
  workouts: Workout[];
  units: UnitSystem;
  /** Opens the progress of one exercise. */
  onOpen: (exerciseId: string) => void;
};

/** The best set of every exercise, the newest record first. */
export default function RecordsSection({ workouts, units, onOpen }: Props) {
  const [all, setAll] = useState(false);
  const records = personalRecords(workouts).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return (
    <ListSection title="Records" large footer="De zwaarste set per oefening, of de meeste reps of langste tijd.">
      {records.slice(0, all ? undefined : SHOWN).map((r) => (
        <ListRow
          key={r.exerciseId}
          label={r.name}
          detail={shortDate(new Date(r.date))}
          value={setText(r.best, units, amountUnit(r.exerciseId))}
          accessibilityHint="Toont de voortgang met deze oefening"
          onPress={() => onOpen(r.exerciseId)}
        />
      ))}
      {!all && records.length > SHOWN && (
        <ListRow
          label={`Alle ${records.length} records`}
          trailing={<Icon icon={ChevronDown} size={icon.sizeInline} color={colors.textMuted} />}
          accessibilityHint="Toont ze allemaal"
          onPress={() => setAll(true)}
        />
      )}
    </ListSection>
  );
}
