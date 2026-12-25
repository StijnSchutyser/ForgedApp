import type { ReactNode } from 'react';

import { ListRow, ListSection } from '../components/List';
import { amountUnit } from '../exercises/amount';
import type { UnitSystem } from '../profile/types';
import { setText, shortDate } from './format';
import type { PersonalRecord } from './stats';

type Props = {
  title?: string;
  records: PersonalRecord[];
  units: UnitSystem;
  /** Opens the progress of one exercise. */
  onOpen: (exerciseId: string) => void;
  /** A last row, below the records. */
  children?: ReactNode;
};

/** Records as a list: the exercise, when it was, and the set. */
export default function RecordRows({ title, records, units, onOpen, children }: Props) {
  return (
    <ListSection title={title} large>
      {records.map((r) => (
        <ListRow
          key={r.exerciseId}
          label={r.name}
          detail={shortDate(new Date(r.date))}
          value={setText(r.best, units, amountUnit(r.exerciseId))}
          accessibilityHint="Toont de voortgang met deze oefening"
          onPress={() => onOpen(r.exerciseId)}
        />
      ))}
      {children}
    </ListSection>
  );
}
