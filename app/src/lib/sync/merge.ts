// Merge two learner states (this device and the cloud copy) without losing progress made on
// either. Profiles are united by id (minus deleted ones); each profile's progress is merged
// field by field, keeping the further-along value. Settings that are not progress (a profile's
// name, language, goal; the active profile; the parent PIN) come from `local`.

import { MISTAKES_CAP, REPORTS_CAP } from '../progress/engine.ts';
import type { AppState, CardState, ProfileProgress, Quest, UnitProgress } from '../progress/model.ts';

const maxBy = <T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T): Record<string, T> => {
  const out = { ...a };
  for (const [k, y] of Object.entries(b)) out[k] = k in out ? pick(out[k], y) : y;
  return out;
};

const union = (a: string[], b: string[]) => [...new Set([...b, ...a])]; // a's order wins at the end

function mergeUnit(a: UnitProgress, b: UnitProgress): UnitProgress {
  const u: UnitProgress = { levelsDone: Math.max(a.levelsDone, b.levelsDone), completed: a.completed || b.completed };
  if (a.testedOut || b.testedOut) u.testedOut = true;
  if (a.challengeDone || b.challengeDone) u.challengeDone = true;
  if (a.storyDone || b.storyDone) u.storyDone = true;
  return u;
}

/** The card reviewed most recently (then the one with more reviews). */
function mergeCard(a: CardState, b: CardState): CardState {
  const la = a.last_review ?? 0;
  const lb = b.last_review ?? 0;
  if (la !== lb) return la > lb ? a : b;
  return b.reps > a.reps ? b : a;
}

function mergeQuests(a: ProfileProgress['quests'], b: ProfileProgress['quests']): ProfileProgress['quests'] {
  if (a.day !== b.day) return a.day > b.day ? a : b;
  const other = new Map(b.list.map((q) => [q.id, q]));
  const list = a.list.map((q): Quest => {
    const o = other.get(q.id);
    return o && o.progress > q.progress ? { ...q, progress: o.progress, done: q.done || o.done } : q;
  });
  return { day: a.day, list };
}

export function mergeProgress(a: ProfileProgress, b: ProfileProgress): ProfileProgress {
  const streak = (b.streak.lastDay ?? '') > (a.streak.lastDay ?? '') ? b.streak : a.streak;
  const reportKey = (r: ProfileProgress['reports'][number]) => `${r.itemId}@${r.at}`;
  const reportKeys = new Set(a.reports.map(reportKey));
  const reports = [...a.reports, ...b.reports.filter((r) => !reportKeys.has(reportKey(r)))].sort((x, y) => x.at - y.at);
  const mistakes = union(a.mistakes, b.mistakes);
  return {
    xp: Math.max(a.xp, b.xp),
    gems: Math.max(a.gems, b.gems),
    xpByDay: maxBy(a.xpByDay, b.xpByDay, Math.max),
    secondsByDay: maxBy(a.secondsByDay, b.secondsByDay, Math.max),
    streak: { ...streak, longest: Math.max(a.streak.longest, b.streak.longest, streak.current) },
    units: maxBy(a.units, b.units, mergeUnit),
    checkpoints: maxBy(a.checkpoints, b.checkpoints, (x, y) => x || y),
    cards: maxBy(a.cards, b.cards, mergeCard),
    badges: maxBy(a.badges, b.badges, Math.min), // earned at the earliest time either device saw
    quests: mergeQuests(a.quests, b.quests),
    mistakes: mistakes.slice(Math.max(0, mistakes.length - MISTAKES_CAP)),
    stickers: union(a.stickers, b.stickers),
    reports: reports.slice(Math.max(0, reports.length - REPORTS_CAP)),
    sessions: Math.max(a.sessions, b.sessions),
    perfectSessions: Math.max(a.perfectSessions, b.perfectSessions),
  };
}

export function mergeStates(local: AppState, remote: AppState): AppState {
  const deletedIds = union(local.deletedIds, remote.deletedIds);
  const gone = new Set(deletedIds);
  const ids = new Set(local.profiles.map((p) => p.id));
  const profiles = [...local.profiles, ...remote.profiles.filter((p) => !ids.has(p.id))].filter((p) => !gone.has(p.id));
  const progress: AppState['progress'] = {};
  for (const p of profiles) {
    const a = local.progress[p.id];
    const b = remote.progress[p.id];
    progress[p.id] = a && b ? mergeProgress(a, b) : (a ?? b)!;
  }
  const keep = (id: string | null) => (id && profiles.some((p) => p.id === id) ? id : null);
  return {
    version: local.version,
    profiles,
    activeId: keep(local.activeId) ?? profiles[0]?.id ?? null,
    progress,
    parentPin: local.parentPin ?? remote.parentPin,
    deletedIds,
  };
}
