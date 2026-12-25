import { ListRow, ListSection } from '../components/List';
import { EFFORT_MAX, ENERGY_MAX } from '../checkIns/types';
import { hasFeel, type Feel } from '../progress/feel';
import { decimalText } from '../progress/text';

/** The averages of the check-ins; nothing when there are none. */
export default function FeelSection({ feel }: { feel: Feel }) {
  if (!hasFeel(feel)) return null;
  const { effort, energy, sleep_hours } = feel;
  return (
    <ListSection title="Hoe het voelde" large footer="Gemiddeld, uit de check-ins van de laatste 4 weken.">
      {effort !== null && <ListRow label="Zwaarte van de workouts" value={`${decimalText(effort)} op ${EFFORT_MAX}`} />}
      {energy !== null && <ListRow label="Energie vooraf" value={`${decimalText(energy)} op ${ENERGY_MAX}`} />}
      {sleep_hours !== null && <ListRow label="Slaap" value={`${decimalText(sleep_hours)} uur`} />}
    </ListSection>
  );
}
