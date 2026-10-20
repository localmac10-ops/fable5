// Answer checking. Sanskrit-specific rules from PRD §6.6:
// - free word order: any permutation of the words is correct (case endings carry the grammar);
// - endings are never "typos": रामः vs रामम् is a different word, so tokens must match exactly.

import type { SentenceItem } from './types.ts';

const PUNCT = /[?!.,।॥"“”'‘’]/g;

export function normalize(s: string): string {
  return s.replace(PUNCT, ' ').toLowerCase().split(/\s+/).filter(Boolean).join(' ');
}

export function tokens(s: string): string[] {
  return normalize(s).split(' ').filter(Boolean);
}

/** Learner built a translation (English/Hindi) from tiles. */
export function checkTranslation(answer: string[], accepted: string[]): boolean {
  const given = normalize(answer.join(' '));
  return accepted.some((a) => normalize(a) === given);
}

/** Learner built the Sanskrit sentence from tiles. */
export function checkSanskrit(answer: string[], item: SentenceItem): boolean {
  const expected = tokens(item.sa);
  const given = answer.map((t) => normalize(t));
  if (given.length !== expected.length) return false;
  if (item.word_order === 'free') {
    return [...given].sort().join(' ') === [...expected].sort().join(' ');
  }
  return given.join(' ') === expected.join(' ');
}
