import { useCallback, useEffect, useState } from 'react';

import type { Workout } from '../workouts/types';
import { fetchAllWorkouts, PAGE_SIZE } from '../workouts/workoutsApi';
import { useWorkouts } from '../workouts/WorkoutsProvider';

/**
 * Every workout of the user, also when there are more than the rest of the app loads. Without a connection,
 * the ones kept on this device, as long as those are all of them. null while loading, or when it failed.
 */
export function useAllWorkouts() {
  const { workouts: loaded } = useWorkouts();
  const [all, setAll] = useState<Workout[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setAll(await fetchAllWorkouts());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const kept = loaded && loaded.length < PAGE_SIZE ? loaded : null;
  const workouts = all ?? kept;
  return { workouts, failed: failed && !workouts, retry: load };
}
