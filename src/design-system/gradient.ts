import { gradients, personColors } from './theme';

/** A gradient as a `backgroundImage`. */
export const linear = (stops: readonly string[], angle = 135) => `linear-gradient(${angle}deg, ${stops.join(', ')})`;

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const alpha = (hex: string, opacity: number) => `rgba(${channels(hex).join(', ')}, ${opacity})`;

/** One colour out of the progress gradient: 0 = pink, the first step; 1 = amber, the last one. */
export function progressColor(at: number) {
  const { progress } = gradients;
  const place = Math.min(1, Math.max(0, at)) * (progress.length - 1);
  const i = Math.min(Math.floor(place), progress.length - 2);
  const [from, to] = [channels(progress[i]), channels(progress[i + 1])];
  return `rgb(${from.map((c, k) => Math.round(c + (to[k] - c) * (place - i))).join(', ')})`;
}

/** The colour of step `index` out of `count`. */
export const stepColor = (index: number, count: number) => progressColor(count > 1 ? index / (count - 1) : 1);

const { lila, roos, perzik, amber, koper, pruim } = personColors;
/** Neighbours that look good together; each person gets one of these. */
const PAIRS = [
  [lila, roos], [roos, perzik], [perzik, amber], [pruim, perzik], [koper, roos], [amber, koper], [lila, perzik], [pruim, lila],
  [roos, lila], [perzik, pruim], [amber, roos], [koper, pruim], [lila, pruim], [pruim, amber], [perzik, lila], [koper, amber],
];

function personPair(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  return PAIRS[((hash ^ (hash >>> 15)) >>> 0) % PAIRS.length];
}

/** The colours of a person: they look random, but the same `seed` (an id) always gives the same ones. */
export function personGradient(seed: string) {
  const [from, to] = personPair(seed);
  return { backgroundImage: linear([alpha(from, 0.5), alpha(to, 0.22)]), borderColor: alpha(from, 0.45) };
}

/** The first of those colours, for something too small for a gradient, such as a dot in a calendar. */
export const personColor = (seed: string) => personPair(seed)[0];
