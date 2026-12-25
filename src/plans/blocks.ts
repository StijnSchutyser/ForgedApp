// Exercises that are done one after the other without rest: a superset of two, or a circuit of
// three or more. They share a number (block), stand next to each other, and have the same number
// of sets (rounds) and the same rest, which comes after every round. Used for plans and workouts.

export type InBlock = { block?: number | null };

/** What a block with this many exercises is called. */
export const blockName = (size: number) => (size > 2 ? 'Circuit' : 'Superset');

/** An exercise with its place in the whole list. */
export type Placed<T> = { item: T; index: number };

/** The list in pieces: a block, or an exercise on its own. */
export function groupBlocks<T extends InBlock>(items: T[]): Placed<T>[][] {
  const groups: Placed<T>[][] = [];
  items.forEach((item, index) => {
    const last = groups.at(-1);
    if (item.block && last?.[0].item.block === item.block) last.push({ item, index });
    else groups.push([{ item, index }]);
  });
  return groups;
}

/** After removing exercises: a block with one exercise left isn't a block any more. */
export function tidyBlocks<T extends InBlock>(items: T[]): T[] {
  return groupBlocks(items).flatMap((group) =>
    group.map(({ item }) => (item.block && group.length < 2 ? { ...item, block: null } : item)),
  );
}

/**
 * Puts the exercise at `from` in a block with the one at `to`, right behind it. `share` gives the
 * new one the rounds and rest of the block.
 */
export function linkToBlock<T extends InBlock>(items: T[], to: number, from: number, share: (first: T, added: T) => T): T[] {
  const first = items[to];
  const block = first.block || Math.max(0, ...items.map((item) => item.block ?? 0)) + 1;
  const added = { ...share(first, items[from]), block };
  const rest = items.map((item, i) => (i === to ? { ...item, block } : item)).filter((_, i) => i !== from);
  const end = rest.findLastIndex((item) => item.block === block);
  return [...rest.slice(0, end + 1), added, ...rest.slice(end + 1)];
}

export function unlinkBlock<T extends InBlock>(items: T[], block: number): T[] {
  return items.map((item) => (item.block === block ? { ...item, block: null } : item));
}

/**
 * Puts the item that was removed at `index` back in its place, and in its superset or circuit when
 * that is still there. The rest of `now` stays: it may have changed since.
 */
export function putBack<T extends InBlock>(before: T[], index: number, now: T[], isSame: (a: T, b: T) => boolean): T[] {
  const removed = before[index];
  const place = Math.min(index, now.length);
  const { block } = removed;
  const partners = before.filter((item, i) => !!block && i !== index && item.block === block);
  // With one left it was no longer a block, so that one gets its number back too.
  const rejoined = now.map((item) =>
    !item.block && partners.some((partner) => isSame(partner, item)) ? { ...item, block } : item,
  );
  return tidyBlocks([...rejoined.slice(0, place), removed, ...rejoined.slice(place)]);
}
