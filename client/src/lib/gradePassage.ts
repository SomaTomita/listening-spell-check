import { spellingEqual } from './normalize';
import type { SentencePassage } from './sentenceTypes';

export interface BlankResult {
  n: number;
  answer: string;
  wordRef: string | null;
  input: string;
  correct: boolean;
}

/**
 * Grade every blank of a passage with the shared spelling comparison
 * (case, hyphen/space and UK/US folding). Pure — no stats side effects;
 * callers decide what to record (wordRef blanks only).
 */
export function gradePassage(p: SentencePassage, inputs: Record<number, string>): BlankResult[] {
  return p.blanks.map((b) => {
    const input = inputs[b.n] ?? '';
    return {
      n: b.n,
      answer: b.answer,
      wordRef: b.wordRef,
      input,
      correct: spellingEqual(input, b.answer),
    };
  });
}
