import { ListRow } from '../components/List';
import type { UnitSystem } from '../profile/types';
import RecordRows from './RecordRows';
import { newestRecords } from './stats';
import type { Workout } from './types';

const SHOWN = 3;

type Props = {
  workouts: Workout[];
  units: UnitSystem;
  /** Opens the progress of one exercise. */
  onOpen: (exerciseId: string) => void;
  /** Opens the page with all of them. */
  onAll: () => void;
};

/** The newest records on a progress screen, and the way to all of them. */
export default function RecordsSection({ workouts, units, onOpen, onAll }: Props) {
  const records = newestRecords(workouts);
  return (
    <RecordRows title="Records" records={records.slice(0, SHOWN)} units={units} onOpen={onOpen}>
      {records.length > SHOWN && <ListRow label="Alle records" badge={String(records.length)} onPress={onAll} />}
    </RecordRows>
  );
}
