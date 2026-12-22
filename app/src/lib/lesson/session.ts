// The running state of a lesson, as pure functions (the player keeps it in React state).
// No hearts: a missed exercise comes back once at the end of the session (PRD §7). If it is
// missed again it is recorded as wrong and the session moves on, so a learner is never stuck.

import { PASS_RATIO, type Outcome, type SessionKind, type SessionResult } from './result.ts';
import type { Course } from '../types.ts';
import { type Exercise, isGraded } from './exercise.ts';

export const MAX_RETRIES = 1;

type Final = { correct: boolean; firstTry: boolean; itemId?: string };

export type SessionState = {
  /** Exercise indices in play order; missed ones are appended. */
  queue: number[];
  /** Position in `queue`. */
  pos: number;
  /** Misses per exercise. */
  misses: number[];
  /** Per exercise: the recorded outcome once it will not come back. */
  final: (Final | null)[];
  /** Per exercise: an introduction was shown. */
  seen: boolean[];
};

export function startSession(exercises: Exercise[]): SessionState {
  return {
    queue: exercises.map((_, i) => i),
    pos: 0,
    misses: exercises.map(() => 0),
    final: exercises.map(() => null),
    seen: exercises.map(() => false),
  };
}

/** Index (into the exercise list) of the exercise on screen, or undefined when finished. */
export function currentIndex(s: SessionState): number | undefined {
  return s.queue[s.pos];
}

export function isFinished(s: SessionState): boolean {
  return s.pos >= s.queue.length;
}

/**
 * Records an answer. `missedBefore`: the learner slipped inside the exercise (match pairs) —
 * it is complete but not first-try. `itemId` overrides the reported item (the pair missed).
 */
export function grade(s: SessionState, index: number, correct: boolean, opts: { missedBefore?: boolean; itemId?: string } = {}): SessionState {
  const misses = [...s.misses];
  const final = [...s.final];
  const queue = [...s.queue];
  if (correct) {
    final[index] = { correct: true, firstTry: misses[index] === 0 && !opts.missedBefore, itemId: opts.itemId };
  } else {
    misses[index] += 1;
    if (misses[index] <= MAX_RETRIES) queue.push(index);
    else final[index] = { correct: false, firstTry: false, itemId: opts.itemId };
  }
  return { ...s, misses, final, queue };
}

/** An introduction (ungraded exercise) was shown. */
export function markSeen(s: SessionState, index: number): SessionState {
  const seen = [...s.seen];
  seen[index] = true;
  return { ...s, seen };
}

export function advance(s: SessionState): SessionState {
  return { ...s, pos: s.pos + 1 };
}

/** 0..1, never moves backwards: exercises that are done for good over all exercises. */
export function progress(s: SessionState): number {
  const n = s.final.length;
  if (n === 0) return 1;
  const done = s.final.filter((f, i) => f !== null || s.seen[i]).length;
  return done / n;
}

export function outcomes(s: SessionState, exercises: Exercise[]): Outcome[] {
  const out: Outcome[] = [];
  exercises.forEach((ex, i) => {
    const f = s.final[i];
    if (!f || !isGraded(ex)) return;
    out.push({ itemId: f.itemId ?? ex.itemId, kcs: ex.kcs, correct: f.correct, firstTry: f.firstTry });
  });
  return out;
}

export type SessionMeta = { kind: SessionKind; course: Course; unit?: string; level?: number; section?: number };

/** First-try correct share of the graded outcomes. */
export function firstTryRatio(list: Outcome[]): number {
  return list.length ? list.filter((o) => o.firstTry).length / list.length : 0;
}

export function sessionResult(meta: SessionMeta, s: SessionState, exercises: Exercise[], startedAt: number, finishedAt: number): SessionResult {
  const list = outcomes(s, exercises);
  const test = meta.kind === 'checkpoint' || meta.kind === 'testout';
  return {
    kind: meta.kind,
    course: meta.course,
    ...(meta.unit !== undefined ? { unit: meta.unit } : {}),
    ...(meta.level !== undefined ? { level: meta.level } : {}),
    ...(meta.section !== undefined ? { section: meta.section } : {}),
    outcomes: list,
    startedAt,
    finishedAt,
    passed: test ? list.length > 0 && firstTryRatio(list) >= PASS_RATIO : true,
  };
}
