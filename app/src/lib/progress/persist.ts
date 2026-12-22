// Serialize / deserialize AppState, and load/save it through any key-value backend
// (AsyncStorage in the app, a fake in tests) without ever throwing.
//
// Loading is defensive: missing data starts fresh; malformed fields fall back to defaults
// field by field, so one bad value never loses a learner's whole history; data that cannot be
// read at all (not JSON, unknown version) starts fresh and the raw text is copied to
// `<key>:corrupt` so it can be recovered by hand.
//
// When the AppState shape changes: bump `version` in model.ts and add a step to `migrate`.

import { HELP_SCRIPTS } from '../translit.ts';
import type { Course, Lang } from '../types.ts';
import { isDay } from './dates.ts';
import { MISTAKES_CAP, newAppState, newProfileProgress, REPORTS_CAP } from './engine.ts';
import type {
  AppState,
  CardState,
  Profile,
  ProfileProgress,
  Quest,
  QuestKind,
  Report,
  Streak,
  UnitProgress,
} from './model.ts';
import { MAX_FREEZES } from './streak.ts';

export const STORAGE_KEY = 'shuka:v1';
export const STATE_VERSION = 1;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, d: number, min = -Infinity): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min ? v : d;
const str = (v: unknown, d: string): string => (typeof v === 'string' ? v : d);
const bool = (v: unknown, d: boolean): boolean => (typeof v === 'boolean' ? v : d);
const oneOf = <T extends string>(v: unknown, opts: readonly T[], d: T): T => (opts.includes(v as T) ? (v as T) : d);

function record<T>(v: unknown, item: (x: unknown, key: string) => T | undefined): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    const t = item(x, k);
    if (t !== undefined) out[k] = t;
  }
  return out;
}

const LANGS: readonly Lang[] = ['en', 'hi'];
const COURSES: readonly Course[] = ['akshara', 'adult', 'kids'];
const QUEST_KINDS: readonly QuestKind[] = ['xp', 'levels', 'perfect', 'review'];
const REPORT_REASONS: readonly Report['reason'][] = [
  'wrong_answer_rejected',
  'wrong_answer_accepted',
  'translation',
  'sanskrit',
  'other',
];

function normProfile(v: unknown): Profile | null {
  if (!isObj(v) || typeof v.id !== 'string' || !v.id) return null;
  const kind = oneOf(v.kind, ['adult', 'kid'] as const, 'adult');
  return {
    id: v.id,
    name: str(v.name, ''),
    kind,
    avatar: str(v.avatar, kind === 'kid' ? '🐘' : '🦜'),
    lang: oneOf(v.lang, LANGS, 'en'),
    romanize: bool(v.romanize, kind !== 'kid'),
    helpScript: oneOf(v.helpScript, HELP_SCRIPTS, 'iast'),
    readsDevanagari: bool(v.readsDevanagari, false),
    course: kind === 'kid' ? 'kids' : oneOf(v.course, COURSES, 'adult'),
    dailyGoalXp: num(v.dailyGoalXp, kind === 'kid' ? 10 : 20, 1),
    createdAt: num(v.createdAt, 0, 0),
  };
}

function normCard(v: unknown): CardState | undefined {
  if (!isObj(v)) return undefined;
  const keys = ['due', 'stability', 'difficulty', 'elapsed_days', 'scheduled_days', 'learning_steps', 'reps', 'lapses', 'state'] as const;
  for (const k of keys) if (typeof v[k] !== 'number' || !Number.isFinite(v[k])) return undefined;
  // ts-fsrs State is New 0 / Learning 1 / Review 2 / Relearning 3; anything else crashes a review.
  if (![0, 1, 2, 3].includes(v.state as number) || (v.reps as number) < 0 || (v.lapses as number) < 0) return undefined;
  const c: CardState = {
    due: v.due as number,
    stability: v.stability as number,
    difficulty: v.difficulty as number,
    elapsed_days: v.elapsed_days as number,
    scheduled_days: v.scheduled_days as number,
    learning_steps: v.learning_steps as number,
    reps: v.reps as number,
    lapses: v.lapses as number,
    state: v.state as number,
  };
  if (typeof v.last_review === 'number' && Number.isFinite(v.last_review)) c.last_review = v.last_review;
  return c;
}

function normUnit(v: unknown): UnitProgress | undefined {
  if (!isObj(v)) return undefined;
  const u: UnitProgress = { levelsDone: Math.floor(num(v.levelsDone, 0, 0)), completed: bool(v.completed, false) };
  if (v.testedOut === true) u.testedOut = true;
  if (v.challengeDone === true) u.challengeDone = true;
  if (v.storyDone === true) u.storyDone = true;
  return u;
}

function normStreak(v: unknown): Streak {
  if (!isObj(v)) return newProfileProgress().streak;
  const current = Math.floor(num(v.current, 0, 0));
  return {
    current,
    longest: Math.max(current, Math.floor(num(v.longest, 0, 0))),
    lastDay: isDay(v.lastDay) ? v.lastDay : null,
    freezes: Math.min(MAX_FREEZES, Math.floor(num(v.freezes, 0, 0))),
  };
}

function normQuest(v: unknown): Quest | null {
  if (!isObj(v) || typeof v.id !== 'string') return null;
  return {
    id: v.id,
    kind: oneOf(v.kind, QUEST_KINDS, 'xp'),
    target: num(v.target, 1, 1),
    progress: num(v.progress, 0, 0),
    done: bool(v.done, false),
    reward: num(v.reward, 10, 0),
  };
}

function normReport(v: unknown): Report | null {
  if (!isObj(v) || typeof v.itemId !== 'string') return null;
  const r: Report = { itemId: v.itemId, reason: oneOf(v.reason, REPORT_REASONS, 'other'), at: num(v.at, 0, 0) };
  if (typeof v.note === 'string') r.note = v.note;
  return r;
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const dayNumbers = (v: unknown) =>
  record(v, (x, k) => (isDay(k) && typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : undefined));

export function normProgress(v: unknown): ProfileProgress {
  const base = newProfileProgress();
  if (!isObj(v)) return base;
  const quests = isObj(v.quests) ? v.quests : {};
  const mistakes = [...new Set(strings(v.mistakes))];
  const reports = Array.isArray(v.reports) ? v.reports.map(normReport).filter((r): r is Report => r !== null) : [];
  return {
    xp: num(v.xp, 0, 0),
    gems: num(v.gems, 0, 0),
    xpByDay: dayNumbers(v.xpByDay),
    secondsByDay: dayNumbers(v.secondsByDay),
    streak: normStreak(v.streak),
    units: record(v.units, normUnit),
    checkpoints: record(v.checkpoints, (x) => (typeof x === 'boolean' ? x : undefined)),
    cards: record(v.cards, normCard),
    badges: record(v.badges, (x) => (typeof x === 'number' && Number.isFinite(x) ? x : undefined)),
    quests: {
      day: isDay(quests.day) ? quests.day : '',
      list: Array.isArray(quests.list) ? quests.list.map(normQuest).filter((q): q is Quest => q !== null) : [],
    },
    mistakes: mistakes.slice(Math.max(0, mistakes.length - MISTAKES_CAP)),
    stickers: [...new Set(strings(v.stickers))],
    reports: reports.slice(Math.max(0, reports.length - REPORTS_CAP)),
    sessions: Math.floor(num(v.sessions, 0, 0)),
    perfectSessions: Math.floor(num(v.perfectSessions, 0, 0)),
  };
}

/** Bring stored data of any known version to the current shape; null if unusable. */
export function migrate(data: unknown): Obj | null {
  if (!isObj(data)) return null;
  if (data.version === STATE_VERSION) return data;
  return null; // unknown (or future) version
}

/** A valid AppState from parsed JSON, or null when it is not usable at all. */
export function normalizeState(data: unknown): AppState | null {
  const d = migrate(data);
  if (!d) return null;
  const seen = new Set<string>();
  const profiles: Profile[] = [];
  for (const raw of Array.isArray(d.profiles) ? d.profiles : []) {
    const p = normProfile(raw);
    if (p && !seen.has(p.id)) {
      seen.add(p.id);
      profiles.push(p);
    }
  }
  const stored = isObj(d.progress) ? d.progress : {};
  const progress: Record<string, ProfileProgress> = {};
  for (const p of profiles) progress[p.id] = normProgress(stored[p.id]);
  const activeId = typeof d.activeId === 'string' && seen.has(d.activeId) ? d.activeId : (profiles[0]?.id ?? null);
  const parentPin = typeof d.parentPin === 'string' && /^\d{4}$/.test(d.parentPin) ? d.parentPin : null;
  const deletedIds = [...new Set(strings(d.deletedIds))].filter((id) => !seen.has(id));
  return { version: STATE_VERSION, profiles, activeId, progress, parentPin, deletedIds };
}

export function serialize(s: AppState): string {
  return JSON.stringify(s);
}

/** Parse stored text; null when missing, not JSON, or an unknown version. */
export function parseState(raw: string | null | undefined): AppState | null {
  if (typeof raw !== 'string' || raw === '') return null;
  try {
    return normalizeState(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** Stored text → AppState; never throws (fresh state when unusable). */
export function deserialize(raw: string | null | undefined): AppState {
  return parseState(raw) ?? newAppState();
}

// ---------------------------------------------------------------------------------------------
// Load / save through a backend

export type KeyValueBackend = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem?(key: string): Promise<void>;
};

export type Persistence = {
  load(): Promise<AppState>;
  /** true when written to the backend; false when kept in memory only. */
  save(s: AppState): Promise<boolean>;
  clear(): Promise<void>;
};

/**
 * load/save that never throw: on any backend error the state is kept in memory. When reading
 * fails (an error, not "no data"), the stored state was never seen, so saves go to
 * `<key>:unsaved` instead of overwriting it with a fresh one.
 */
export function createPersistence(backend: KeyValueBackend | null | undefined, key = STORAGE_KEY): Persistence {
  let memory: string | null = null;
  let readFailed = false;
  return {
    async load() {
      let raw: string | null = null;
      try {
        raw = backend ? await backend.getItem(key) : null;
        readFailed = false;
      } catch {
        raw = null;
        readFailed = true;
      }
      if (raw == null) raw = memory;
      const state = parseState(raw);
      if (state) return state;
      if (raw && backend) {
        try {
          await backend.setItem(`${key}:corrupt`, raw);
        } catch {
          // nothing more to do
        }
      }
      return newAppState();
    },
    async save(s) {
      let raw: string;
      try {
        raw = serialize(s);
      } catch {
        return false;
      }
      memory = raw;
      if (!backend) return false;
      try {
        if (readFailed) {
          await backend.setItem(`${key}:unsaved`, raw);
          return false;
        }
        await backend.setItem(key, raw);
        return true;
      } catch {
        return false;
      }
    },
    async clear() {
      memory = null;
      try {
        await backend?.removeItem?.(key);
      } catch {
        // ignore
      }
    },
  };
}
