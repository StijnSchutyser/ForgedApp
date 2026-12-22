import { router } from 'expo-router';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { PartKey } from '../plans/types';

export type PickerRequest = {
  /** Shows the exercises for this part first. */
  part?: PartKey;
  /** Ids that are already chosen; they start ticked. */
  selected: string[];
  /** Gets all ticked ids: the ones that were already chosen keep their order, new ones come after. */
  onDone: (exerciseIds: string[]) => void;
};

type PickerState = {
  request: PickerRequest | null;
  pickExercises: (request: PickerRequest) => void;
};

const PickerContext = createContext<PickerState>({ request: null, pickExercises: () => {} });

/** Lets any screen open the exercise picker (/exercises) and get the choice back. */
export function ExercisePickerProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<PickerRequest | null>(null);

  const pickExercises = useCallback((next: PickerRequest) => {
    setRequest(next);
    router.push('/exercises');
  }, []);

  const value = useMemo(() => ({ request, pickExercises }), [request, pickExercises]);
  return <PickerContext.Provider value={value}>{children}</PickerContext.Provider>;
}

/** Open the picker: pickExercises({ part: 'strength', selected: ids, onDone: setIds }). */
export function useExercisePicker() {
  return useContext(PickerContext).pickExercises;
}

/** Only for the picker screen itself. */
export function usePickerRequest() {
  return useContext(PickerContext).request;
}
