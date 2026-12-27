import { useEffect, useState } from 'react';

import { plannedText } from '../workouts/draft';
import { useDraft } from '../workouts/DraftProvider';
import { previousSets } from '../workouts/stats';
import type { Rest } from '../workouts/types';
import { useWorkouts } from '../workouts/WorkoutsProvider';
import { addToRest, nextSet } from './rest';

/** The rest that is going on, what comes after it, and the buttons of the timer. */
export function useRest() {
  const { draft, setDraft } = useDraft();
  const { workouts } = useWorkouts();
  const rest = draft?.rest ?? null;
  const next = draft && rest ? nextSet(draft.exercises, rest) : null;

  /** "75 kg × 8": to put the right weight on the bar during the rest. Empty when nothing is known. */
  function nextNumbers() {
    if (!draft || !next) return '';
    const exercise = draft.exercises[next.exercise];
    const previous = previousSets(workouts ?? [], exercise.exerciseId, draft.planId);
    return plannedText(exercise, next.set, previous[next.set], draft.units);
  }

  const change = (update: (rest: Rest) => Rest | null) =>
    setDraft((now) => (now?.rest ? { ...now, rest: update(now.rest) } : now));

  return {
    rest,
    next,
    numbers: nextNumbers(),
    /** Adds seconds, also when the rest is just over, or takes them off; without time left it is over right away. */
    add: (seconds: number) => change((now) => addToRest(now, seconds)),
    skip: () => change(() => null),
  };
}

/** Whole seconds left, counted down on the second. 0 = the rest is over. */
export function useSecondsLeft(rest: Rest) {
  const left = Math.max(0, rest.endsAt - Date.now());
  const [, redraw] = useState(0);

  // Runs after every drawing, so it waits for the next whole second each time.
  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => redraw((n) => n + 1), left % 1000 || 1000);
    return () => clearTimeout(timer);
  });

  return Math.ceil(left / 1000);
}
