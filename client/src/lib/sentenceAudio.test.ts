import { describe, expect, it } from 'vitest';
import { toUtterance } from './sentenceAudio';
import type { SentencePassage } from './sentenceTypes';

const p = {
  lines: [
    { speaker: 'A', text: 'I am an {{1}}.' },
    { speaker: 'B', text: 'A {{2}} too.' },
  ],
  blanks: [
    { n: 1, answer: 'accountant', wordRef: 'accountant', kind: 'word', maxWords: 1 },
    { n: 2, answer: 'teacher', wordRef: 'teacher', kind: 'word', maxWords: 1 },
  ],
} as unknown as SentencePassage;

describe('toUtterance', () => {
  it('replaces gaps with answers and joins lines', () => {
    expect(toUtterance(p)).toBe('I am an accountant. A teacher too.');
  });

  it('keeps multi-word answers intact', () => {
    const multi = {
      lines: [{ speaker: 'A', text: 'It has {{1}}.' }],
      blanks: [{ n: 1, answer: 'air conditioning', wordRef: 'air conditioning', kind: 'word', maxWords: 2 }],
    } as unknown as SentencePassage;
    expect(toUtterance(multi)).toBe('It has air conditioning.');
  });
});
