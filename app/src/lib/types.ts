// Shape of src/content/pack.json, produced by tools/content/validate.py --export.

export type Lang = 'en' | 'hi';
export type Course = 'akshara' | 'adult' | 'kids';
export type Localized = Record<Lang, string>;

export type Participle = 'kta' | 'ktavatu' | 'Satf' | 'tavya' | 'anIyar';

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
  // "to do" and "having done" never change; the participles (done, has done, doing, to be done) take g, case and num.
  krt?: 'tumun' | 'ktvA' | Participle;
  lakara?: string;
  person?: number;
  passive?: boolean; // "is read", not "reads"
  causative?: boolean; // "teaches" (makes someone read), not "reads"
  cit?: boolean; // कः + चित्: "someone", not "who"
  ind?: boolean;
  exception?: string;
  distractors?: string[]; // other forms of the same stem/root (engine-generated), wrong in this sentence
};

type Common = { id: string; source: string; status: 'draft' | 'reviewed' | 'approved' };

export type LetterItem = Common & { type: 'letter'; letter: string; iast: string; en: string; hi: string };
export type ContrastItem = Common & { type: 'sound_contrast'; pair: [string, string]; en: string; hi: string };
export type SyllableItem = Common & { type: 'syllable'; parts: string[]; sa: string; iast: string; en?: string; hi?: string };
export type SentenceItem = Common & {
  type: 'translate' | 'picture_choice';
  sa: string;
  sa_iast: string;
  en: string[];
  hi: string[];
  words: Word[];
  word_order?: 'free' | 'fixed';
  picture?: string;
};
export type Item = LetterItem | ContrastItem | SyllableItem | SentenceItem;

/** One turn of a story. `who`: a traveller's id (components/art/people.ts), or `shuka`. */
export type StoryLine = Pick<SentenceItem, 'sa' | 'sa_iast' | 'words'> & Localized & { who: string };
export type Story = {
  title: Localized;
  lines: StoryLine[];
  questions: { q: Localized; options: Localized[]; answer: number }[];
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
