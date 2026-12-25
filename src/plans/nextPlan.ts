import type { Workout } from '../workouts/types';
import type { Plan } from './types';

const DAY = 86_400_000;
/** A plan that wasn't touched for this long is one the user moved on from. */
const IN_USE_DAYS = 28;

/** When the user last did this plan; null for a plan that was never done. */
export function lastDone(plan: Pick<Plan, 'id'>, workouts: Workout[]): Date | null {
  const times = workouts.filter((w) => w.plan_id === plan.id).map((w) => Date.parse(w.started_at));
  return times.length ? new Date(Math.max(...times)) : null;
}

/**
 * The plan to do next: a recent one that was never done, or else the one that was done the longest ago.
 * Plans the user stopped doing don't count, unless there is nothing else. null without a plan that
 * has exercises.
 */
export function nextPlan(plans: Plan[], workouts: Workout[], now = new Date()): { plan: Plan; last: Date | null } | null {
  const all = plans
    .filter((plan) => plan.exercises.length > 0)
    .map((plan) => {
      const last = lastDone(plan, workouts);
      return { plan, last, touched: last?.getTime() ?? Date.parse(plan.created_at) };
    });
  const inUse = all.filter(({ touched }) => now.getTime() - touched < IN_USE_DAYS * DAY);
  const [next] = (inUse.length ? inUse : all).sort(
    (a, b) => Number(!!a.last) - Number(!!b.last) || a.touched - b.touched,
  );
  return next ? { plan: next.plan, last: next.last } : null;
}
