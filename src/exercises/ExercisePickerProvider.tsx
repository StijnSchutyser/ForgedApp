import { router } from 'expo-router';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { PartKey } from '../plans/types';
import { NO_FILTER, type ExerciseFilter } from './search';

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

type FilterState = {
  filter: ExerciseFilter;
  changeFilter: (change: Partial<ExerciseFilter>) => void;
};

const PickerContext = createContext<PickerState>({ request: null, pickExercises: () => {} });
/** Apart from the request, so typing a search only redraws the picker and its filter sheet. */
const FilterContext = createContext<FilterState>({ filter: NO_FILTER, changeFilter: () => {} });

/** Lets any screen open the exercise picker (/exercises) and get the choice back. */
export function ExercisePickerProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<PickerRequest | null>(null);
  const [filter, setFilter] = useState(NO_FILTER);

  const pickExercises = useCallback((next: PickerRequest) => {
    setRequest(next);
    setFilter(NO_FILTER);
    router.push('/exercises');
  }, []);

  const value = useMemo(() => ({ request, pickExercises }), [request, pickExercises]);
  const changeFilter = useCallback(
    (change: Partial<ExerciseFilter>) => setFilter((current) => ({ ...current, ...change })),
    [],
  );
  const filterValue = useMemo(() => ({ filter, changeFilter }), [filter, changeFilter]);

  return (
    <PickerContext.Provider value={value}>
      <FilterContext.Provider value={filterValue}>{children}</FilterContext.Provider>
    </PickerContext.Provider>
  );
}

/** Open the picker: pickExercises({ part: 'strength', selected: ids, onDone: setIds }). */
export function useExercisePicker() {
  return useContext(PickerContext).pickExercises;
}

/** Only for the picker screen itself. */
export function usePickerRequest() {
  return useContext(PickerContext).request;
}

/** What the picker shows now; shared by the picker and its filter sheet. */
export function useExerciseFilter() {
  return useContext(FilterContext);
}
