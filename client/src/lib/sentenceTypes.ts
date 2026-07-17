export type SectionNumber = 1 | 4;
export type PassageType = 'form-completion' | 'note-completion';
export type BlankKind = 'word' | 'number' | 'name';

export interface SentenceLine {
  speaker: string;
  text: string;
}

export interface SentenceBlank {
  n: number;
  answer: string;
  wordRef: string | null;
  kind: BlankKind;
  maxWords: number;
}

export interface SentencePassage {
  id: string;
  section: SectionNumber;
  type: PassageType;
  title: string;
  context: string;
  instructions: string;
  speakers: Record<string, string>;
  lines: SentenceLine[];
  blanks: SentenceBlank[];
}

export interface SentenceSet {
  id: string;
  title: string;
  passages: SentencePassage[];
}

export interface SentenceData {
  version: number;
  sets: SentenceSet[];
}
