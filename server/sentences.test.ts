import { describe, expect, it } from 'vitest'
import { extractTokens, validatePassage } from './sentences.ts'
import type { SentencePassage } from './sentenceTypes.ts'

const base: SentencePassage = {
  id: 'p',
  section: 1,
  type: 'form-completion',
  title: 't',
  context: 'c',
  instructions: 'i',
  speakers: { A: 'A' },
  lines: [{ speaker: 'A', text: 'hello {{1}} and {{2}}' }],
  blanks: [
    { n: 1, answer: 'x', wordRef: 'x', kind: 'word', maxWords: 1 },
    { n: 2, answer: 'y', wordRef: 'y', kind: 'word', maxWords: 1 },
  ],
}

describe('extractTokens', () => {
  it('finds gap numbers in order', () => {
    expect(extractTokens(base.lines)).toEqual([1, 2])
  })

  it('collects tokens across multiple lines', () => {
    const lines = [
      { speaker: 'A', text: 'a {{2}}' },
      { speaker: 'B', text: 'b {{1}}' },
    ]
    expect(extractTokens(lines)).toEqual([1, 2])
  })
})

describe('validatePassage', () => {
  it('passes when tokens match blanks', () => {
    expect(validatePassage(base)).toEqual([])
  })

  it('flags a missing blank definition', () => {
    const bad = { ...base, blanks: [base.blanks[0]] }
    expect(validatePassage(bad)).toContain('p: tokens [1,2] != blanks [1]')
  })

  it('flags a blank without a token in the text', () => {
    const bad = { ...base, lines: [{ speaker: 'A', text: 'hello {{1}}' }] }
    expect(validatePassage(bad)).toContain('p: tokens [1] != blanks [1,2]')
  })
})
