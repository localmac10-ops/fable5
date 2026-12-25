// Shape of src/content/pack.json, produced by tools/content/validate.py --export.

import type { Lang } from './langs.ts';

export type { Lang };
export type Course = 'akshara' | 'adult' | 'kids';
export type Localized = Record<Lang, string>;

export type Participle = 'kta' | 'ktavatu' | 'Satf' | 'tavya' | 'anIyar' | 'tfc';

export type Word = {
  w: string;
  iast: string;
  hint?: Localized;
  gloss?: string; // lexicon gloss (English), fallback when no hint
  stem?: string;
  g?: 'm' | 'f' | 'n';
  case?: number;
  num?: number;
  dhatu?: string;
  pre?: string[]; // prefixes (upasarga, SLP1): आ + गम् in आगच्छति
  // "to do" and "having done" never change; the participles (done, has done, doing, to be done, doer) take g, case and num.
  krt?: 'tumun' | 'ktvA' | Participle;
  lakara?: string;
  person?: number;
  passive?: boolean; // "is read", not "reads"
  causative?: boolean; // "teaches" (makes someone read), not "reads"
  cit?: boolean; // कः + चित्: "someone", not "who"
  matup?: boolean; // बुद्धि + मत्: बुद्धिमान् "having sense", not "sense"
  ind?: boolean;
  exception?: string;
  distractors?: string[]; // other forms of the same stem/root (engine-generated), wrong in this sentence
};

/** A pair of neighbouring words that changes when written together: रामः + गच्छति → रामो गच्छति. */
export type JoinedPair = {
  at: number; // index of the first word
  rule: string; // a key of joinRule (explain.ts)
  right: string;
  wrong: string[]; // empty when the pair is not asked (another spelling is allowed too)
};

/** The sentence as books print it, with its words joined. Absent where the course does not join yet. */
export type Joined = {
  joined?: string;
  joined_iast?: string;
  chunks?: number[][]; // for each written word of `joined`, the words inside it
  pairs?: JoinedPair[];
};

type Common = { id: string; source: string; status: 'draft' | 'reviewed' | 'approved' };

export type LetterItem = Common & { type: 'letter'; letter: string; iast: string } & Localized;
export type ContrastItem = Common & { type: 'sound_contrast'; pair: [string, string] } & Localized;
export type SyllableItem = Common & { type: 'syllable'; parts: string[]; sa: string; iast: string } & Partial<Localized>;
export type SentenceItem = Common & Joined & {
  type: 'translate' | 'picture_choice';
  sa: string;
  sa_iast: string;
  words: Word[];
  word_order?: 'free' | 'fixed';
  picture?: string;
} & Record<Lang, string[]>; // accepted answers, the one we show first
export type Item = LetterItem | ContrastItem | SyllableItem | SentenceItem;

/**
 * One turn of a story. `who`: a traveller's id (components/art/people.ts), or `shuka`.
 * A page of a picture book has 1–3 pictures (separated by spaces) instead.
 */
export type StoryLine = Pick<SentenceItem, 'sa' | 'sa_iast' | 'words'> & Localized & { who?: string; picture?: string };
export type Story = {
  title: Localized;
  lines: StoryLine[];
  questions: { q: Localized; options: (Localized & { picture?: string })[]; answer: number }[];
};
/** A line from an old text, word by word. `source` names the text and place. */
export type Verse = Pick<SentenceItem, 'sa' | 'sa_iast' | 'words'> & Localized & { source: Localized };

export type Unit = {
  unit: string;
  course: Course;
  section: number;
  order: number;
  title: Localized;
  goal: Localized;
  tip: Localized;
  items: Item[];
  story?: Story;
  verse?: Verse;
};

export type Pack = { units: Unit[] };
