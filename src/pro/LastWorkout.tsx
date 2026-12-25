import { ChevronDown, CircleAlert, ClipboardList, MessageCircle } from 'lucide-react-native';
import { useState } from 'react';

import { EFFORT_MAX, RESULTS } from '../checkIns/types';
import { ListRow, ListSection } from '../components/List';
import { Icon } from '../design-system/Icon';
import { colors, icon } from '../design-system/theme';
import type { SubmittedForm } from '../forms/formsApi';
import { parqYesCount, yesText } from '../forms/parqAdvice';
import { painOf, remarksOf } from '../progress/feel';
import type { Reply } from '../replies/types';
import { dateText } from '../workouts/format';
import type { Workout } from '../workouts/types';
import { recentWorkouts } from './signals';

/** More than this would push the last workout off the screen. */
const SHOWN = 3;

type Props = {
  /** Newest first. */
  workouts: Workout[];
  parq?: SubmittedForm;
  /** What the trainer wrote back. */
  replies?: Reply[];
  /** "2 van 3 dagen" */
  week: string;
  onOpenWorkout: (id: string) => void;
  onOpenParq: () => void;
};

/** What a trainer wants to know first about a client: pain, remarks, and how the last workout went. */
export default function LastWorkout({ workouts, parq, replies = [], week, onOpenWorkout, onOpenParq }: Props) {
  const last = workouts.at(0);
  const recent = recentWorkouts(workouts);
  const yes = parq ? parqYesCount(parq.answers) : 0;
  const [all, setAll] = useState(false);
  // Newest first; with the same workout, pain comes before the remark.
  const mentions = [
    ...painOf(recent).map((m) => ({ ...m, kind: 'pain' as const })),
    ...remarksOf(recent).map((m) => ({ ...m, kind: 'remark' as const })),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const review = last?.review;
  const result = RESULTS.find(({ key }) => key === review?.result)?.label;

  return (
    <>
      {(yes > 0 || mentions.length > 0) && (
        <ListSection title="Let op" large>
          {mentions.slice(0, all ? undefined : SHOWN).map(({ kind, workoutId, date, text }) => (
            <ListRow
              key={kind + workoutId}
              label={text}
              detail={`${kind === 'pain' ? 'Pijn of ongemak' : 'Opmerking voor jou'}, ${dateText(new Date(date))}${replies.some((r) => r.workout_id === workoutId) ? '. Beantwoord' : ''}`}
              leading={
                <Icon
                  icon={kind === 'pain' ? CircleAlert : MessageCircle}
                  size={icon.sizeInline}
                  color={kind === 'pain' ? colors.warning : colors.textSecondary}
                />
              }
              accessibilityHint="Opent de workout"
              onPress={() => onOpenWorkout(workoutId)}
            />
          ))}
          {!all && mentions.length > SHOWN && (
            <ListRow
              label={`Nog ${mentions.length - SHOWN} van de laatste twee weken`}
              trailing={<Icon icon={ChevronDown} size={icon.sizeInline} color={colors.textMuted} />}
              accessibilityHint="Toont ze allemaal"
              onPress={() => setAll(true)}
            />
          )}
          {yes > 0 && (
            <ListRow
              label="PAR-Q"
              detail={yesText(yes)}
              leading={<Icon icon={ClipboardList} size={icon.sizeInline} color={colors.warning} />}
              accessibilityHint="Opent de antwoorden"
              onPress={onOpenParq}
            />
          )}
        </ListSection>
      )}
      <ListSection title="Laatste workout" large>
        {last ? (
          <ListRow
            label={last.name}
            detail={[dateText(new Date(last.started_at)), result].filter(Boolean).join('. ')}
            accessibilityHint="Opent de workout"
            onPress={() => onOpenWorkout(last.id)}
          />
        ) : (
          <ListRow label="Nog geen workout" disabled />
        )}
        {typeof review?.effort === 'number' && <ListRow label="Zwaarte" value={`${review.effort} op ${EFFORT_MAX}`} />}
        <ListRow label="Deze week getraind" value={week} />
      </ListSection>
    </>
  );
}
