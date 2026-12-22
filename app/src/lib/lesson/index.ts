// Lesson engine: builders, exercise model, grading and session state (see docs/app-architecture.md).

export { buildChallenge, buildCheckpoint, buildLevel, buildReview, buildStory, buildTestOut, langTileWords, romanOf } from './build.ts';
export { checkAnswer, type Feedback, passes } from './check.ts';
export {
  type Answer,
  type Exercise,
  type ExerciseKind,
  type ExerciseOf,
  isGraded,
  isTyping,
  type MatchPair,
  type PictureOption,
  sentenceOf,
  shuffle,
  type TeachCard,
} from './exercise.ts';
export { PASS_RATIO, type Outcome, type SessionKind, type SessionResult } from './result.ts';
export * from './session.ts';
export { lessonStrings, type LessonStrings, lessonT } from './strings.ts';
