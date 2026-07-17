/**
 * Normalize a string for spelling comparison: trim, lowercase, strip punctuation/symbols, collapse spaces.
 */
export function normalize(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[\p{P}\p{S}]/gu, '')
    .replace(/\s+/g, ' ')
}

/**
 * Compare input vs answer allowing hyphen/space variation and basic spellingMap substitutions.
 * Hyphens are folded to spaces BEFORE normalize(), which would otherwise strip them
 * entirely ("Air-Conditioning" -> "airconditioning") and break hyphen/space absorption.
 */
export function spellingEqual(input: string, answer: string, spellingMap?: Record<string, string>) {
  const fold = (s: string) => normalize(s.replace(/-/g, ' '))
  // spellingMap maps an accepted variant of the INPUT (e.g. UK "colour") to the
  // canonical answer spelling ("color"); the old code substituted the answer
  // instead, so the mapping never actually matched.
  const substituted = spellingMap && spellingMap[input] ? spellingMap[input] : input
  return fold(substituted) === fold(answer)
}
