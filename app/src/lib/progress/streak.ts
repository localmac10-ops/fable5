// Streak rules (docs/app-architecture.md, "Progress engine contract"):
// - the first session of a new local day increments the streak;
// - if exactly one day was missed and a freeze is available, the freeze is consumed and the
//   streak continues; otherwise it resets to 1;
// - one freeze is earned at every 7-day multiple, max 2. Freezes can also be bought with gems.

import { addDays, daysBetween, localDay } from './dates.ts';
import type { ProfileProgress, Streak } from './model.ts';

export const MAX_FREEZES = 2;
export const FREEZE_EVERY = 7;
export const FREEZE_COST = 50;

export type StreakUpdate = {
  streak: Streak;
  extended: boolean; // first session of a new local day: the streak counter moved
  freezeUsed: boolean;
  freezeEarned: boolean;
};

export function newStreak(): Streak {
  return { current: 0, longest: 0, lastDay: null, freezes: 0 };
}

/** The streak after a session on `today` (YYYY-MM-DD, local). */
export function advanceStreak(s: Streak, today: string): StreakUpdate {
  // NaN when there is no (valid) last day: falls through to "start at 1".
  const gap = s.lastDay === null ? NaN : daysBetween(s.lastDay, today);
  // Same day, or the clock went backwards: nothing changes.
  if (gap <= 0) return { streak: s, extended: false, freezeUsed: false, freezeEarned: false };
  let { current, freezes } = s;
  let freezeUsed = false;
  if (gap === 1) current += 1;
  else if (gap === 2 && freezes > 0) {
    freezes -= 1;
    freezeUsed = true;
    current += 1;
  } else current = 1;

  let freezeEarned = false;
  if (current % FREEZE_EVERY === 0 && freezes < MAX_FREEZES) {
    freezes += 1;
    freezeEarned = true;
  }
  return {
    streak: { current, longest: Math.max(s.longest, current), lastDay: today, freezes },
    extended: true,
    freezeUsed,
    freezeEarned,
  };
}

/**
 * The streak to show on `now`'s day, before any session today: `current` while it is still
 * alive (practised today or yesterday, or one missed day covered by a freeze), else 0.
 */
export function displayStreak(p: ProfileProgress, now: Date): number {
  const { lastDay, current, freezes } = p.streak;
  if (!lastDay) return 0;
  const gap = daysBetween(lastDay, localDay(now));
  if (gap <= 1) return current;
  if (gap === 2 && freezes > 0) return current;
  return 0;
}

export function practicedToday(p: ProfileProgress, now: Date): boolean {
  return p.streak.lastDay === localDay(now);
}

/** Local days with at least one session (XP > 0), oldest first: the kids "days learned" calendar. */
export function daysLearned(p: ProfileProgress): string[] {
  return Object.keys(p.xpByDay)
    .filter((d) => p.xpByDay[d] > 0)
    .sort();
}

/** The last `n` local days ending today, each with its XP: for a streak calendar. */
export function recentDays(p: ProfileProgress, now: Date, n = 7): { day: string; xp: number }[] {
  const today = localDay(now);
  const out: { day: string; xp: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const day = addDays(today, -i);
    out.push({ day, xp: p.xpByDay[day] ?? 0 });
  }
  return out;
}

/** Spend gems on a streak freeze. */
export function buyFreeze(p: ProfileProgress): { progress: ProfileProgress; ok: boolean } {
  if (p.gems < FREEZE_COST || p.streak.freezes >= MAX_FREEZES) return { progress: p, ok: false };
  return {
    progress: { ...p, gems: p.gems - FREEZE_COST, streak: { ...p.streak, freezes: p.streak.freezes + 1 } },
    ok: true,
  };
}
