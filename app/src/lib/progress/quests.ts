// Daily quests: three per local day, deterministic for a profile and date.
//   1. earn the daily-goal XP;
//   2. finish 2 levels;
//   3. one of: a perfect session, or a review session.
// Rewards are 10, 15 or 20 gems, paid once when the quest completes.

import { localDay } from './dates.ts';
import type { Profile, ProfileProgress, Quest, QuestKind } from './model.ts';

export const LEVELS_QUEST_TARGET = 2;
const REWARDS = [10, 15, 20] as const;

/** FNV-1a, 32-bit: a small stable hash for deterministic choices. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function quest(kind: QuestKind, target: number, day: string, seed: string): Quest {
  return { id: `${day}:${kind}`, kind, target, progress: 0, done: false, reward: REWARDS[hash(`${seed}:${kind}`) % REWARDS.length] };
}

const goalOf = (profile: Pick<Profile, 'dailyGoalXp'>) =>
  Number.isFinite(profile.dailyGoalXp) && profile.dailyGoalXp > 0 ? profile.dailyGoalXp : 20;

/** The quests for `day` (YYYY-MM-DD), fresh (no progress). */
export function generateQuests(profile: Pick<Profile, 'id' | 'dailyGoalXp'>, day: string): Quest[] {
  const seed = `${profile.id}:${day}`;
  const goal = goalOf(profile);
  const third: QuestKind = hash(seed) % 2 === 0 ? 'perfect' : 'review';
  return [quest('xp', goal, day, seed), quest('levels', LEVELS_QUEST_TARGET, day, seed), quest(third, 1, day, seed)];
}

/**
 * Today's quests with their progress; regenerated (progress 0) on a new local day. An open XP
 * quest follows the current daily goal, so changing the goal mid-day changes its target too.
 */
export function todayQuests(p: ProfileProgress, profile: Pick<Profile, 'id' | 'dailyGoalXp'>, now: Date): Quest[] {
  const day = localDay(now);
  if (p.quests.day !== day) return generateQuests(profile, day);
  const goal = goalOf(profile);
  const stale = (q: Quest) => q.kind === 'xp' && !q.done && q.target !== goal;
  if (!p.quests.list.some(stale)) return p.quests.list;
  return p.quests.list.map((q) => (stale(q) ? { ...q, target: goal, progress: Math.min(q.progress, goal) } : q));
}

export type QuestEvent = { xp: number; level: boolean; perfect: boolean; review: boolean };

/** Apply one session to the quest list. Returns the new list and the quests completed now. */
export function progressQuests(list: Quest[], ev: QuestEvent): { list: Quest[]; completed: Quest[] } {
  const completed: Quest[] = [];
  const next = list.map((q) => {
    if (q.done) return q;
    const step = q.kind === 'xp' ? ev.xp : q.kind === 'levels' ? +ev.level : q.kind === 'perfect' ? +ev.perfect : +ev.review;
    if (step <= 0) return q;
    const progress = Math.min(q.target, q.progress + step);
    const done = progress >= q.target;
    const updated = { ...q, progress, done };
    if (done) completed.push(updated);
    return updated;
  });
  return { list: next, completed };
}
