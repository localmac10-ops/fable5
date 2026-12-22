// Progress engine: pure functions over the persisted state (model.ts). The React store
// (store.tsx) calls these; nothing here touches storage, React or the clock (`now` is passed in).
// Rules: docs/app-architecture.md, "Progress engine contract".

import type { Outcome, SessionResult } from '../lesson/result.ts';
import { levelCount, levelItems, levelStart, sections, sectionUnits } from '../plan.ts';
import type { Course, Item, Unit } from '../types.ts';
import { awardBadges } from './badges.ts';
import { localDay } from './dates.ts';
import { reviewOutcomes } from './fsrs.ts';
import type { AppState, Profile, ProfileProgress, Quest, Report, UnitProgress } from './model.ts';
import { progressQuests, todayQuests } from './quests.ts';
import { advanceStreak, newStreak } from './streak.ts';

export { BADGES, badgesFor, type Badge, type BadgeAudience } from './badges.ts';
export { localDay } from './dates.ts';
export { dueKcs, lettersLearned, wordsLearned } from './fsrs.ts';
export { generateQuests, todayQuests } from './quests.ts';
export { buyFreeze, daysLearned, displayStreak, FREEZE_COST, MAX_FREEZES, practicedToday, recentDays } from './streak.ts';

export type SessionSummary = {
  xp: number;
  gems: number; // earned this session: per-session gems + quest rewards
  streak: number; // streak.current after the session
  streakExtended: boolean; // first session of a new local day
  goalReached: boolean; // today's XP crossed the daily goal in this session
  questsDone: Quest[]; // quests completed by this session
  badgesEarned: string[]; // badge ids earned by this session
  sticker?: string; // kids: the sticker earned by this level
  unitCompleted?: string; // unit id that became completed in this session
  sectionPassed?: number; // checkpoint passed in this session
  freezeUsed?: boolean; // a streak freeze covered one missed day
  freezeEarned?: boolean; // a streak freeze was earned (7-day multiple)
};

export const XP = {
  level: 10,
  levelFirstTry: 1, // per first-try correct
  levelPerfect: 5,
  review: 5,
  reviewCorrect: 1, // per correct
  checkpoint: 30,
  testout: 20,
  challenge: 15,
  story: 15,
  attempt: 5, // a checkpoint/test-out that was not passed: 5 + 1 per first-try correct
} as const;
export const GEMS_PER_SESSION = 5;
export const MISTAKES_CAP = 100;
export const REPORTS_CAP = 200;
const MAX_SESSION_SECONDS = 60 * 60;

/** Stickers for a kids level whose pictures are all collected already. */
export const EXTRA_STICKERS = ['⭐', '🌈', '🎈', '🌸', '🦋', '🌻', '🍎', '🚀', '🎵', '🌙', '☀️', '🐢', '🐟', '🍉', '🪁', '🎁'];

// ---------------------------------------------------------------------------------------------
// Factories

export function newProfileProgress(): ProfileProgress {
  return {
    xp: 0,
    gems: 0,
    xpByDay: {},
    secondsByDay: {},
    streak: newStreak(),
    units: {},
    checkpoints: {},
    cards: {},
    badges: {},
    quests: { day: '', list: [] },
    mistakes: [],
    stickers: [],
    reports: [],
    sessions: 0,
    perfectSessions: 0,
  };
}

export function newAppState(): AppState {
  return { version: 1, profiles: [], activeId: null, progress: {}, parentPin: null, deletedIds: [] };
}

// ---------------------------------------------------------------------------------------------
// Session scoring

const firstTryCorrect = (o: Outcome) => o.correct && o.firstTry;

/** Every exercise answered right the first time (and at least one exercise). */
export function isPerfect(r: Pick<SessionResult, 'outcomes'>): boolean {
  return r.outcomes.length > 0 && r.outcomes.every(firstTryCorrect);
}

export function sessionXp(r: SessionResult): number {
  const firstTry = r.outcomes.filter(firstTryCorrect).length;
  switch (r.kind) {
    case 'level':
      return XP.level + XP.levelFirstTry * firstTry + (isPerfect(r) ? XP.levelPerfect : 0);
    case 'review':
      return XP.review + XP.reviewCorrect * r.outcomes.filter((o) => o.correct).length;
    case 'checkpoint':
      return r.passed ? XP.checkpoint : Math.min(XP.checkpoint - 1, XP.attempt + firstTry);
    case 'testout':
      return r.passed ? XP.testout : Math.min(XP.testout - 1, XP.attempt + firstTry);
    case 'challenge':
      return XP.challenge;
    case 'story':
      return XP.story;
  }
}

/**
 * Items missed in this session (wrong, or right only after a miss) move to the end of the list
 * (most recent last, no duplicates, capped). Items answered right the first time — and not
 * missed elsewhere in the session — are removed.
 */
export function updateMistakes(mistakes: string[], outcomes: Outcome[]): string[] {
  const missed = new Set(outcomes.filter((o) => !firstTryCorrect(o)).map((o) => o.itemId));
  const cleared = new Set(outcomes.filter((o) => firstTryCorrect(o) && !missed.has(o.itemId)).map((o) => o.itemId));
  const kept = mistakes.filter((id) => !missed.has(id) && !cleared.has(id));
  const next = [...kept, ...missed];
  return next.length > MISTAKES_CAP ? next.slice(next.length - MISTAKES_CAP) : next;
}

// ---------------------------------------------------------------------------------------------
// Path: units, levels, checkpoints

/** Units of a course in path order (section, then order). */
export function courseUnits(units: Unit[], course: Course): Unit[] {
  return units.filter((u) => u.course === course).sort((a, b) => a.section - b.section || a.order - b.order);
}

export function unitProgress(p: ProfileProgress, unitId: string): UnitProgress {
  return p.units[unitId] ?? { levelsDone: 0, completed: false };
}

/** First unit of a course, or the previous unit is completed/tested out (or this one is started). */
export function isUnitUnlocked(p: ProfileProgress, units: Unit[], unitId: string): boolean {
  const unit = units.find((u) => u.unit === unitId);
  if (!unit) return false;
  const list = courseUnits(units, unit.course);
  const i = list.findIndex((u) => u.unit === unitId);
  if (i === 0) return true;
  const own = p.units[unitId];
  if (own && (own.completed || own.testedOut || own.levelsDone > 0)) return true;
  const prev = p.units[list[i - 1].unit];
  return !!(prev && (prev.completed || prev.testedOut));
}

/**
 * The unit with only the items the learner has been taught (for review): all of them once the
 * unit is completed or tested out, else those of the levels done; none when not started.
 */
export function taughtUnit(p: ProfileProgress, unit: Unit): Unit {
  const up = p.units[unit.unit];
  if (!up) return { ...unit, items: [] };
  if (up.completed || up.testedOut) return unit;
  return { ...unit, items: unit.items.slice(0, levelStart(unit, up.levelsDone)) };
}

/**
 * State of a level node within its unit. Does not check whether the unit itself is unlocked
 * (combine with isUnitUnlocked).
 */
export function levelState(p: ProfileProgress, unit: Unit, level: number): 'locked' | 'current' | 'done' {
  const up = p.units[unit.unit];
  const done = up?.levelsDone ?? 0;
  if (level < done || up?.testedOut) return 'done';
  return level === done ? 'current' : 'locked';
}

/** All units of the section are completed. */
export function checkpointUnlocked(p: ProfileProgress, units: Unit[], course: Course, section: number): boolean {
  const list = sectionUnits(units, course, section);
  return list.length > 0 && list.every((u) => p.units[u.unit]?.completed);
}

export function checkpointKey(course: Course, section: number): string {
  return `${course}:${section}`;
}

/**
 * Where the learner is on the path: the first open, unfinished unit, or `cp:<section>` for a
 * section's open checkpoint. A learner who goes on without taking a checkpoint is not sent back
 * to it until the units run out.
 */
export function pathTarget(p: ProfileProgress, units: Unit[], course: Course): string | null {
  const openCheckpoint = (sec: number) => !p.checkpoints[checkpointKey(course, sec)] && checkpointUnlocked(p, units, course, sec);
  const secs = sections(units, course);
  for (const sec of secs) {
    for (const u of sectionUnits(units, course, sec)) {
      if (p.units[u.unit]?.completed) continue;
      if (isUnitUnlocked(p, units, u.unit)) return u.unit;
    }
    const wentOn = courseUnits(units, course).some((u) => u.section > sec && p.units[u.unit]);
    if (openCheckpoint(sec) && !wentOn) return `cp:${sec}`;
  }
  const left = secs.find(openCheckpoint);
  return left === undefined ? null : `cp:${left}`;
}

// ---------------------------------------------------------------------------------------------
// Kids stickers

const pictures = (items: Item[]) =>
  items.flatMap((i) => ('picture' in i && typeof i.picture === 'string' && i.picture ? [i.picture] : []));

/** A sticker not yet owned: from the level's pictures, then the unit's, then EXTRA_STICKERS. */
export function pickSticker(unit: Unit, level: number, owned: string[]): string | undefined {
  const have = new Set(owned);
  const candidates = [...pictures(levelItems(unit, level)), ...pictures(unit.items), ...EXTRA_STICKERS];
  return candidates.find((s) => !have.has(s));
}

// ---------------------------------------------------------------------------------------------
// applySession

export function applySession(
  p: ProfileProgress,
  profile: Profile,
  r: SessionResult,
  units: Unit[],
  now: Date,
): { progress: ProfileProgress; summary: SessionSummary } {
  const today = localDay(now);
  const unit = r.unit ? units.find((u) => u.unit === r.unit) : undefined;
  const perfect = isPerfect(r);
  const xp = sessionXp(r);
  const probe = r.kind === 'testout' && !r.passed;

  // Units, checkpoints, stickers
  const unitsP = { ...p.units };
  let unitCompleted: string | undefined;
  let sectionPassed: number | undefined;
  let checkpoints = p.checkpoints;
  let stickers = p.stickers;
  let sticker: string | undefined;

  if (r.kind === 'level' && unit && typeof r.level === 'number' && r.level >= 0) {
    const prev = unitProgress(p, unit.unit);
    const count = levelCount(unit);
    const levelsDone = Math.min(count, Math.max(prev.levelsDone, Math.floor(r.level) + 1));
    const completed = prev.completed || levelsDone >= count;
    unitsP[unit.unit] = { ...prev, levelsDone, completed };
    if (completed && !prev.completed) unitCompleted = unit.unit;
    if (unit.course === 'kids') {
      sticker = pickSticker(unit, r.level, stickers);
      if (sticker) stickers = [...stickers, sticker];
    }
  } else if (r.kind === 'testout' && r.passed && unit) {
    const list = courseUnits(units, unit.course);
    for (const u of list.slice(0, list.findIndex((x) => x.unit === unit.unit) + 1)) {
      const prev = unitProgress(p, u.unit);
      if (prev.completed) continue;
      unitsP[u.unit] = { ...prev, levelsDone: levelCount(u), completed: true, testedOut: true };
      if (u.unit === unit.unit) unitCompleted = u.unit;
    }
  } else if (r.kind === 'challenge' && unit) {
    unitsP[unit.unit] = { ...unitProgress(p, unit.unit), challengeDone: true };
  } else if (r.kind === 'story' && unit) {
    unitsP[unit.unit] = { ...unitProgress(p, unit.unit), storyDone: true };
  } else if (r.kind === 'checkpoint' && r.passed && typeof r.section === 'number') {
    checkpoints = { ...checkpoints, [checkpointKey(r.course, r.section)]: true };
    sectionPassed = r.section;
  }

  // Streak, daily XP and time
  const streak = advanceStreak(p.streak, today);
  const before = p.xpByDay[today] ?? 0;
  const goal = profile.dailyGoalXp > 0 ? profile.dailyGoalXp : 20;
  const elapsed = Math.round((r.finishedAt - r.startedAt) / 1000);
  const seconds = Number.isFinite(elapsed) ? Math.min(MAX_SESSION_SECONDS, Math.max(0, elapsed)) : 0;

  // Quests
  const quests = progressQuests(todayQuests(p, profile, now), {
    xp,
    level: r.kind === 'level',
    perfect,
    review: r.kind === 'review',
  });
  const gems = GEMS_PER_SESSION + quests.completed.reduce((n, q) => n + q.reward, 0);

  const next: ProfileProgress = {
    ...p,
    xp: p.xp + xp,
    gems: p.gems + gems,
    xpByDay: { ...p.xpByDay, [today]: before + xp },
    secondsByDay: { ...p.secondsByDay, [today]: (p.secondsByDay[today] ?? 0) + seconds },
    streak: streak.streak,
    units: unitsP,
    checkpoints,
    // A failed test-out is a placement probe on a unit not taught yet: its items are not
    // scheduled for review or listed as mistakes (review only covers introduced items).
    cards: probe ? p.cards : reviewOutcomes(p.cards, r.outcomes, now),
    quests: { day: today, list: quests.list },
    // Story questions are about the story, not about items that can come back in review.
    mistakes: probe || r.kind === 'story' ? p.mistakes : updateMistakes(p.mistakes, r.outcomes),
    stickers,
    sessions: p.sessions + 1,
    perfectSessions: p.perfectSessions + (perfect ? 1 : 0),
  };

  const badges = awardBadges(next, profile, units, now);

  const summary: SessionSummary = {
    xp,
    gems,
    streak: streak.streak.current,
    streakExtended: streak.extended,
    goalReached: before < goal && before + xp >= goal,
    questsDone: quests.completed,
    badgesEarned: badges.earned,
  };
  if (sticker) summary.sticker = sticker;
  if (unitCompleted) summary.unitCompleted = unitCompleted;
  if (sectionPassed !== undefined) summary.sectionPassed = sectionPassed;
  if (streak.freezeUsed) summary.freezeUsed = true;
  if (streak.freezeEarned) summary.freezeEarned = true;
  return { progress: badges.progress, summary };
}

// ---------------------------------------------------------------------------------------------
// Small helpers for screens

/** XP earned on `now`'s local day. */
export function todayXp(p: ProfileProgress, now: Date): number {
  return p.xpByDay[localDay(now)] ?? 0;
}

export function addReport(p: ProfileProgress, report: Report): ProfileProgress {
  const reports = [...p.reports, report];
  return { ...p, reports: reports.length > REPORTS_CAP ? reports.slice(reports.length - REPORTS_CAP) : reports };
}
