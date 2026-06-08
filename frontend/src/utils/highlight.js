/**
 * Split a string into an array of `{ text, match }` segments around
 * case-insensitive occurrences of `query`. Used to render <mark> highlights
 * in product cards.
 *
 * Returns the original text as a single non-match segment if `query` is empty.
 *
 * Regex metachars in the query are escaped so a user typing "(" doesn't crash.
 */
export const splitByQuery = (text, query) => {
  if (!text) return [];
  if (!query || !query.trim()) return [{ text, match: false }];

  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return parts
    .filter((p) => p !== '')
    .map((p) => ({ text: p, match: p.toLowerCase() === query.trim().toLowerCase() }));
};
