// What a finished session reports. Produced by the lesson player (lesson engine), consumed by
// the progress engine. This is the only coupling between the two.

import type { Course } from '../types.ts';

export type SessionKind =
  | 'level' // a level (node) of a unit: new items + some review
  | 'review' // practice hub: due cards and past mistakes
  | 'checkpoint' // end-of-section test
  | 'testout' // jump ahead: pass to skip a unit
  | 'challenge' // optional, harder replay of a finished unit
  | 'story'; // optional: a finished unit's story, questions about it, and its verse

export type Outcome = {
  itemId: string;
  kcs: string[]; // knowledge components exercised (see kc.ts)
  correct: boolean; // final answer on this exercise
  firstTry: boolean; // correct with no earlier miss of this exercise in the session
};

export type SessionResult = {
  kind: SessionKind;
  course: Course;
  unit?: string; // level / testout / challenge / story
  level?: number; // level index (0-based) for kind 'level'
  section?: number; // checkpoint
  outcomes: Outcome[];
  startedAt: number; // ms epoch
  finishedAt: number;
  passed: boolean; // checkpoint/testout: ≥ PASS_RATIO first-try correct; otherwise true
};

export const PASS_RATIO = 0.8;
