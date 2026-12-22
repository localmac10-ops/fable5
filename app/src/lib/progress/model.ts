// Persisted learner state. Everything lives on the device (no account needed); optional cloud
// sync (lib/sync) uploads it. Bump `version` and add a migration in progress/persist.ts (migrate) when the shape changes.

import type { HelpScript } from '../translit.ts';
import type { Course, Lang } from '../types.ts';

export type ProfileKind = 'adult' | 'kid';

export type Profile = {
  id: string;
  name: string;
  kind: ProfileKind; // kid profiles: Kids World only, no streak pressure, parent gate on settings
  avatar: string; // an emoji
  lang: Lang; // instruction language
  romanize: boolean; // show reading help under Sanskrit (kids default false)
  helpScript: HelpScript; // the script of that help: 'iast' (Roman) or the learner's own
  readsDevanagari: boolean; // false → Akṣara path recommended first
  course: Course; // course shown on the Learn tab
  dailyGoalXp: number; // 10 | 20 | 30 | 50
  createdAt: number;
};

/** ts-fsrs Card, serialized (dates as ms epoch). */
export type CardState = {
  due: number;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number; // ts-fsrs State enum
  last_review?: number;
};

export type UnitProgress = {
  levelsDone: number; // levels completed (0..levelCount)
  completed: boolean;
  testedOut?: boolean;
  challengeDone?: boolean;
  storyDone?: boolean;
};

export type Streak = {
  current: number;
  longest: number;
  lastDay: string | null; // YYYY-MM-DD (local) of the last day with ≥ 1 session
  freezes: number; // earned, max 2; a missed day consumes one instead of breaking the streak
};

export type QuestKind = 'xp' | 'levels' | 'perfect' | 'review';
export type Quest = { id: string; kind: QuestKind; target: number; progress: number; done: boolean; reward: number };

export type Report = { itemId: string; reason: 'wrong_answer_rejected' | 'wrong_answer_accepted' | 'translation' | 'sanskrit' | 'other'; note?: string; at: number };

export type ProfileProgress = {
  xp: number;
  gems: number; // "Ratna": earned only; spent on streak freezes
  xpByDay: Record<string, number>; // YYYY-MM-DD → XP
  secondsByDay: Record<string, number>;
  streak: Streak;
  units: Record<string, UnitProgress>;
  checkpoints: Record<string, boolean>; // `${course}:${section}` → passed
  cards: Record<string, CardState>; // kc id → FSRS card
  badges: Record<string, number>; // badge id → earned at (ms)
  quests: { day: string; list: Quest[] };
  mistakes: string[]; // item ids answered wrong, most recent last (cap 100)
  stickers: string[]; // kids: sticker ids earned
  reports: Report[];
  sessions: number;
  perfectSessions: number;
};

export type AppState = {
  version: 1;
  profiles: Profile[];
  activeId: string | null;
  progress: Record<string, ProfileProgress>; // by profile id
  parentPin: string | null; // optional 4-digit PIN; without it the gate uses an arithmetic question
  deletedIds: string[]; // deleted profile ids, so cloud sync does not bring them back
};
