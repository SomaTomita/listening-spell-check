import type { SentencePassage } from './sentenceTypes';

/**
 * Join a passage's lines into one TTS utterance, replacing each {{n}} gap
 * with its answer so the learner hears the words they must spell.
 */
export function toUtterance(p: SentencePassage): string {
  const answerByN = new Map(p.blanks.map((b) => [b.n, b.answer]));
  return p.lines
    .map((line) => line.text.replace(/\{\{(\d+)\}\}/g, (_, n) => answerByN.get(Number(n)) ?? '____'))
    .join(' ');
}
