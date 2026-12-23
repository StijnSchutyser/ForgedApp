/** Lower case, without accents and hyphens, so "een been" finds "Op één been staan". */
export function simplify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-\s]+/g, ' ')
    .trim();
}

/** True when every word of the query is the start of a word in the text. An empty query always matches. */
export function matches(text: string, query: string) {
  const words = ` ${simplify(text)}`;
  return simplify(query)
    .split(' ')
    .every((word) => words.includes(` ${word}`));
}
