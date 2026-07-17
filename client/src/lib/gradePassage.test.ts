import { describe, expect, it } from 'vitest';
import { gradePassage } from './gradePassage';
import type { SentencePassage } from './sentenceTypes';

const p = {
  blanks: [
    { n: 1, answer: 'air conditioning', wordRef: 'air conditioning', kind: 'word', maxWords: 2 },
    { n: 2, answer: '250', wordRef: null, kind: 'number', maxWords: 1 },
  ],
} as unknown as SentencePassage;

describe('gradePassage', () => {
  it('accepts hyphen/space + case variation and grades each blank', () => {
    const r = gradePassage(p, { 1: 'Air-Conditioning', 2: '250' });
    expect(r.map((x) => x.correct)).toEqual([true, true]);
  });

  it('marks wrong answers', () => {
    const r = gradePassage(p, { 1: 'heating', 2: '260' });
    expect(r.map((x) => x.correct)).toEqual([false, false]);
  });

  it('treats a missing input as wrong and carries wordRef through', () => {
    const r = gradePassage(p, {});
    expect(r[0]).toMatchObject({ n: 1, correct: false, wordRef: 'air conditioning', input: '' });
    expect(r[1].wordRef).toBeNull();
  });
});
