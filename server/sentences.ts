import type { SentenceData, SentenceLine, SentencePassage } from './sentenceTypes.ts'

/**
 * Collect all {{n}} gap numbers embedded in the spoken lines, sorted ascending.
 */
export function extractTokens(lines: SentenceLine[]): number[] {
  const out: number[] = []
  for (const line of lines) {
    for (const m of line.text.matchAll(/\{\{(\d+)\}\}/g)) out.push(Number(m[1]))
  }
  return out.sort((a, b) => a - b)
}

/**
 * Invariant: the {{n}} tokens in `lines` must equal the set of blank.n.
 * Returns human-readable problems (empty = valid).
 */
export function validatePassage(p: SentencePassage): string[] {
  const tokens = extractTokens(p.lines)
  const blanks = p.blanks.map((b) => b.n).sort((a, b) => a - b)
  if (JSON.stringify(tokens) !== JSON.stringify(blanks)) {
    return [`${p.id}: tokens [${tokens}] != blanks [${blanks}]`]
  }
  return []
}

export function validateData(data: SentenceData): string[] {
  return data.sets.flatMap((s) => s.passages).flatMap(validatePassage)
}
