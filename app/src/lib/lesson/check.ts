// Grades one answer to one exercise, and says what to show in the feedback panel.

import {
  type CheckResult,
  checkSanskritTiles,
  checkWithAlternates,
  checkTiles,
  checkTyped,
  checkTypedSanskrit,
  sameSanskrit,
  sentenceTarget,
  type Verdict,
} from '../answer.ts';
import type { Lang } from '../types.ts';
import type { Answer, Exercise } from './exercise.ts';

export type Feedback = {
  verdict: Verdict;
  /** The right answer, as it should be shown (Devanagari for Sanskrit). Empty when nothing to show. */
  answer: string;
  /** IAST of `answer` when it is Sanskrit. */
  answerRoman?: string;
  /** Picture that goes with the answer (picture_pick). */
  picture?: string;
  /** Learner was right, but this is the canonical way to say it (other word order or alternate). */
  alsoCorrect?: string;
  alsoCorrectRoman?: string;
};

const choice = (a: Answer) => (a.type === 'choice' ? a.value : '');
const tiles = (a: Answer) => (a.type === 'tiles' ? a.value : []);
const text = (a: Answer) => (a.type === 'text' ? a.value : '');
const ok = (b: boolean): CheckResult => ({ verdict: b ? 'correct' : 'wrong' });

export function checkAnswer(ex: Exercise, a: Answer, lang: Lang): Feedback {
  switch (ex.kind) {
    case 'tip':
    case 'teach':
    case 'story':
    case 'verse':
      return { verdict: 'correct', answer: '' };
    case 'question':
      return { ...ok(choice(a) === ex.correct), answer: ex.correct };
    case 'letter_intro':
      return { verdict: 'correct', answer: ex.item.letter, answerRoman: ex.item.iast };
    case 'letter_pick':
      return { ...ok(choice(a) === ex.item.letter), answer: ex.item.letter, answerRoman: ex.item.iast };
    case 'contrast':
      if (!ex.target) return { verdict: 'correct', answer: '' };
      return { ...ok(choice(a) === ex.target.letter), answer: ex.target.letter, answerRoman: ex.target.iast };
    case 'syllable_build': {
      const given = ex.mode === 'join' ? tiles(a).join('') : choice(a);
      return { ...ok(given.normalize('NFC') === ex.item.sa.normalize('NFC')), answer: ex.item.sa, answerRoman: ex.item.iast };
    }
    case 'picture_pick':
      return { ...ok(choice(a) === ex.item.id), answer: ex.item.sa, answerRoman: ex.item.sa_iast, picture: ex.item.picture };
    case 'to_lang':
      return { ...checkTiles(tiles(a), ex.item[lang]), answer: ex.item[lang][0] ?? '' };
    case 'type_lang':
      return { ...checkTyped(text(a), ex.item[lang]), answer: ex.item[lang][0] ?? '' };
    case 'to_sanskrit': {
      const given = tiles(a);
      const r = checkWithAlternates((t) => checkSanskritTiles(given, t), sentenceTarget(ex.item), ex.alternates);
      return withRoman(r, ex.item.sa, ex.item.sa_iast);
    }
    case 'split':
      return withRoman(checkSanskritTiles(tiles(a), { sa: ex.item.sa, word_order: 'fixed' }), ex.item.sa, ex.item.sa_iast);
    case 'join':
      return { ...ok(choice(a) === ex.pair.right), answer: ex.pair.right, answerRoman: '' };
    case 'type_sanskrit': {
      const item = ex.item;
      if (item.type === 'letter' || item.type === 'syllable') {
        return withRoman(checkTypedSanskrit(text(a), { sa: ex.answer }), ex.answer, item.iast);
      }
      const typed = text(a);
      // Typed the way books print it: right too.
      const joined = item.joined ? [{ sa: item.joined }] : [];
      const r = checkWithAlternates((t) => checkTypedSanskrit(typed, t), sentenceTarget(item), [...joined, ...(ex.alternates ?? [])]);
      return withRoman(r, item.sa, item.sa_iast);
    }
    case 'fill_ending':
      return { ...ok(sameSanskrit(choice(a), ex.word.w)), answer: ex.word.w, answerRoman: ex.word.iast };
    case 'match_pairs':
      return { verdict: 'correct', answer: '' };
  }
}

function withRoman(r: CheckResult, answer: string, roman: string): Feedback {
  return r.alsoCorrect ? { ...r, answer, answerRoman: roman, alsoCorrectRoman: roman } : { ...r, answer, answerRoman: roman };
}

/** Typo verdicts count as correct. */
export const passes = (f: Feedback) => f.verdict !== 'wrong';
