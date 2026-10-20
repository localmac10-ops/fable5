// Spaced repetition per knowledge component (kc.ts), using ts-fsrs. Cards are stored as
// `CardState` (model.ts): the ts-fsrs Card with dates as ms epoch.
//
// Short-term (minute-level) learning steps are off: within a session the lesson player
// re-queues mistakes, and the mistakes list covers same-day practice, so the scheduler only
// deals in days. A new card rated Again/Hard/Good comes back in 1/2/3 days.

import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs';

import type { Outcome } from '../lesson/result.ts';
import type { CardState, ProfileProgress } from './model.ts';

export type ReviewGrade = 'again' | 'hard' | 'good';

const scheduler = fsrs({ enable_fuzz: false, enable_short_term: false });

const RATING: Record<ReviewGrade, Grade> = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good };
const SEVERITY: Record<ReviewGrade, number> = { good: 0, hard: 1, again: 2 };

/** first-try correct → good; correct after a miss → hard; wrong → again. */
export function gradeOf(o: Pick<Outcome, 'correct' | 'firstTry'>): ReviewGrade {
  if (!o.correct) return 'again';
  return o.firstTry ? 'good' : 'hard';
}

/** The worse of two grades (again > hard > good). */
export function worseGrade(a: ReviewGrade, b: ReviewGrade): ReviewGrade {
  return SEVERITY[a] >= SEVERITY[b] ? a : b;
}

export function toCardState(card: Card): CardState {
  const s: CardState = {
    due: card.due.getTime(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
  };
  if (card.last_review) s.last_review = card.last_review.getTime();
  return s;
}

export function fromCardState(s: CardState): Card {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    elapsed_days: s.elapsed_days,
    scheduled_days: s.scheduled_days,
    learning_steps: s.learning_steps,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state,
    last_review: s.last_review === undefined ? undefined : new Date(s.last_review),
  };
}

export function newCardState(now: Date): CardState {
  return toCardState(createEmptyCard(now));
}

/** Review one card (a new card when `prev` is undefined). */
export function reviewCard(prev: CardState | undefined, grade: ReviewGrade, now: Date): CardState {
  const card = prev ? fromCardState(prev) : createEmptyCard(now);
  // ts-fsrs throws when reviewing before the last review (the device clock went back): review
  // at the last review time instead.
  const at = prev?.last_review !== undefined && prev.last_review > now.getTime() ? new Date(prev.last_review) : now;
  return toCardState(scheduler.next(card, at, RATING[grade]).card);
}

/**
 * One grade per knowledge component for a whole session: the worst grade among the outcomes
 * that exercise it. A KC seen in five exercises is reviewed once, not five times at the same
 * instant (which would inflate its stability).
 */
export function sessionGrades(outcomes: Outcome[]): Map<string, ReviewGrade> {
  const grades = new Map<string, ReviewGrade>();
  for (const o of outcomes) {
    const g = gradeOf(o);
    for (const kc of o.kcs) {
      const prev = grades.get(kc);
      grades.set(kc, prev ? worseGrade(prev, g) : g);
    }
  }
  return grades;
}

/** Cards updated with this session's outcomes (input not mutated). */
export function reviewOutcomes(cards: Record<string, CardState>, outcomes: Outcome[], now: Date): Record<string, CardState> {
  const next = { ...cards };
  for (const [kc, grade] of sessionGrades(outcomes)) next[kc] = reviewCard(cards[kc], grade, now);
  return next;
}

/** KC ids whose card is due at `now`, most overdue first. */
export function dueKcs(p: ProfileProgress, now: Date): string[] {
  const t = now.getTime();
  return Object.entries(p.cards)
    .filter(([, c]) => c.due <= t)
    .sort((a, b) => a[1].due - b[1].due || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([kc]) => kc);
}

/** Lexemes (lex:* cards) reviewed at least once. */
export function wordsLearned(p: ProfileProgress): number {
  let n = 0;
  for (const [kc, c] of Object.entries(p.cards)) if (kc.startsWith('lex:') && c.reps >= 1) n++;
  return n;
}

/** Letters/syllables (gr:* cards) reviewed at least once — for the parent dashboard. */
export function lettersLearned(p: ProfileProgress): number {
  let n = 0;
  for (const [kc, c] of Object.entries(p.cards)) if (kc.startsWith('gr:') && c.reps >= 1) n++;
  return n;
}
