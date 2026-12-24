// What a lesson is made of. Builders (build.ts) turn content items into exercises; the player
// (components/lesson) shows them; check.ts grades the learner's answer.

import type { SanskritTarget } from '../answer.ts';
import type { ContrastItem, JoinedPair, LetterItem, SentenceItem, Story, SyllableItem, Verse, Word } from '../types.ts';

export type ExerciseKind =
  | 'tip'
  | 'teach'
  | 'letter_intro'
  | 'letter_pick'
  | 'contrast'
  | 'syllable_build'
  | 'picture_pick'
  | 'to_lang'
  | 'to_sanskrit'
  | 'type_lang'
  | 'type_sanskrit'
  | 'fill_ending'
  | 'split'
  | 'join'
  | 'match_pairs'
  | 'story'
  | 'question'
  | 'verse';

type Base = {
  /** Unique within a session. */
  id: string;
  /** The content item this exercise practises (reported in outcomes, mistakes and reports). */
  itemId: string;
  /** Knowledge components exercised (kc.ts). */
  kcs: string[];
};

export type PictureOption = { id: string; picture: string; label: string };

export type MatchPair = { itemId: string; kcs: string[]; sa: string; iast: string; right: string };

/** A new word: shown before it is asked. */
export type TeachCard = { word: Word; picture?: string };

export type Exercise = Base &
  (
    /** The unit's idea in a few lines, before its first level. */
    | { kind: 'tip'; title: string; goal: string; body: string }
    | { kind: 'teach'; cards: TeachCard[] }
    | { kind: 'letter_intro'; item: LetterItem }
    /** 'sound': hear/read the sound (IAST), pick the letter. 'shape': find the same letter (kids). */
    | { kind: 'letter_pick'; item: LetterItem; mode: 'sound' | 'shape'; options: string[] }
    /** With a target: pick which of the pair is the named sound. Without: just compare. */
    | { kind: 'contrast'; item: ContrastItem; target: { letter: string; iast: string } | null; iasts: Record<string, string> }
    /** 'join': build the syllable from part tiles. 'pick': choose the syllable the parts make. */
    | { kind: 'syllable_build'; item: SyllableItem; mode: 'join'; tiles: string[] }
    | { kind: 'syllable_build'; item: SyllableItem; mode: 'pick'; options: string[] }
    | { kind: 'picture_pick'; item: SentenceItem; options: PictureOption[] }
    /** Read Sanskrit, build the translation from tiles. */
    | { kind: 'to_lang'; item: SentenceItem; tiles: string[] }
    /**
     * Read the translation, build the Sanskrit from tiles (includes wrong forms of the same words).
     * `alternates`: other sentences with the same prompt (gender/politeness), also accepted.
     */
    | { kind: 'to_sanskrit'; item: SentenceItem; tiles: string[]; alternates?: SanskritTarget[] }
    | { kind: 'type_lang'; item: SentenceItem }
    /** Type Sanskrit. `answer` is the Devanagari target; `free` allows any word order; `alternates` as above. */
    | { kind: 'type_sanskrit'; item: SentenceItem | LetterItem | SyllableItem; answer: string; free: boolean; alternates?: SanskritTarget[] }
    /** One word of the sentence is blank (`token` = its index in tokens(sa)); pick its form. */
    | { kind: 'fill_ending'; item: SentenceItem; token: number; word: Word; options: string[] }
    /** Read the sentence as books print it; build its separate words from tiles (joined ones are traps). */
    | { kind: 'split'; item: SentenceItem; tiles: string[] }
    /** Two neighbouring words of the sentence: pick how they are written together. */
    | { kind: 'join'; item: SentenceItem; pair: JoinedPair; options: string[] }
    /** Tap matching pairs. `order` is the display order of the right-hand column. */
    | { kind: 'match_pairs'; pairs: MatchPair[]; right: 'meaning' | 'picture' | 'roman'; order: number[] }
    | { kind: 'story'; story: Story }
    /** About the story just read. `correct` is one of `options`; `pictures`: a picture for each option. */
    | { kind: 'question'; question: string; options: string[]; correct: string; pictures?: Record<string, string> }
    | { kind: 'verse'; verse: Verse }
  );

export type ExerciseOf<K extends ExerciseKind> = Extract<Exercise, { kind: K }>;

/** What the learner gave. */
export type Answer =
  | { type: 'choice'; value: string }
  | { type: 'tiles'; value: string[] }
  | { type: 'text'; value: string }
  /** Match pairs: all matched; `missed` if any wrong pairing, `missedItemId` = the first item mismatched. */
  | { type: 'match'; missed: boolean; missedItemId?: string };

const UNGRADED: ReadonlySet<ExerciseKind> = new Set(['tip', 'teach', 'letter_intro', 'story', 'verse']);

export const TYPING_KINDS: ReadonlySet<ExerciseKind> = new Set(['type_lang', 'type_sanskrit']);

/** Exercises with a right or wrong answer (the rest are introductions). */
export function isGraded(ex: Exercise): boolean {
  if (UNGRADED.has(ex.kind)) return false;
  if (ex.kind === 'contrast') return ex.target !== null;
  return true;
}

export function isTyping(ex: Exercise): boolean {
  return TYPING_KINDS.has(ex.kind);
}

/** The sentence an exercise is about (for "Why?" and tap-a-word), if any. */
export function sentenceOf(ex: Exercise): SentenceItem | null {
  if (!('item' in ex)) return null;
  const item = ex.item;
  return item.type === 'translate' || item.type === 'picture_choice' ? item : null;
}

// ---------------------------------------------------------------- deterministic randomness

export function hash(seed: string): number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Deterministic shuffle so a lesson is reproducible (and testable). */
export function shuffle<T>(xs: readonly T[], seed: string): T[] {
  let h = hash(seed);
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1597334677) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
