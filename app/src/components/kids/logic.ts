// Pure helpers for Kids World and the parent area: the week strip, the sticker book, the
// parent report and the parent-gate questions. No React, no storage, `now` passed in.

import { levelCount } from '../../lib/plan.ts';
import { addDays, localDay } from '../../lib/progress/dates.ts';
import { courseUnits, daysLearned, EXTRA_STICKERS, lettersLearned, wordsLearned } from '../../lib/progress/engine.ts';
import type { Profile, ProfileProgress } from '../../lib/progress/model.ts';
import type { Course, Item, Lang, Unit } from '../../lib/types.ts';

// ---------------------------------------------------------------------------------------------
// Week

/** The local days (YYYY-MM-DD) of `now`'s week, Monday first. */
export function weekDays(now: Date): string[] {
  const today = localDay(now);
  const offset = (now.getDay() + 6) % 7; // Monday → 0 … Sunday → 6
  const monday = addDays(today, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export type WeekDay = { day: string; learned: boolean; today: boolean; future: boolean };

/** The kids "days learned" strip: which days of this week had a session. No streak count. */
export function learnedThisWeek(p: ProfileProgress, now: Date): WeekDay[] {
  const learned = new Set(daysLearned(p));
  const today = localDay(now);
  return weekDays(now).map((day) => ({ day, learned: learned.has(day), today: day === today, future: day > today }));
}

/** Minutes for display: "0", "<1" for under a minute, else rounded. */
export function fmtMinutes(seconds: number): string {
  if (!seconds || seconds <= 0) return '0';
  if (seconds < 60) return '<1';
  return String(Math.round(seconds / 60));
}

export const BREAK_AFTER_SECONDS = 15 * 60; // PRD §8: suggest a break after 15 minutes

export function secondsToday(p: ProfileProgress, now: Date): number {
  return p.secondsByDay[localDay(now)] ?? 0;
}

// ---------------------------------------------------------------------------------------------
// What comes next

export type NextStep = { unit: Unit; level: number | 'story' };

/** The next thing to play: the story of the unit just finished, else the next level. Null when all is done. */
export function nextStep(p: ProfileProgress, units: Unit[]): NextStep | null {
  const list = courseUnits(units, 'kids');
  const i = list.findIndex((u) => !p.units[u.unit]?.completed);
  const unit = list[i];
  const before = list[(i < 0 ? list.length : i) - 1];
  if (before?.story && !p.units[before.unit]?.storyDone && !(unit && p.units[unit.unit]?.levelsDone)) return { unit: before, level: 'story' };
  return unit ? { unit, level: p.units[unit.unit]?.levelsDone ?? 0 } : null;
}

// ---------------------------------------------------------------------------------------------
// Items: Devanagari + meaning (for mistakes and stickers)

export type ItemText = { sa: string; iast?: string; meaning: string };

export function itemText(item: Item, lang: Lang): ItemText {
  switch (item.type) {
    case 'letter':
      return { sa: item.letter, iast: item.iast, meaning: item[lang] ?? item.en };
    case 'syllable':
      return { sa: item.sa, iast: item.iast, meaning: item[lang] ?? item.en ?? '' };
    case 'sound_contrast':
      return { sa: item.pair.join(' · '), meaning: item[lang] ?? item.en };
    case 'translate':
    case 'picture_choice':
      return { sa: item.sa, iast: item.sa_iast, meaning: item[lang]?.[0] ?? item.en[0] ?? '' };
  }
}

export function itemIndex(units: Unit[]): Map<string, Item> {
  const map = new Map<string, Item>();
  for (const u of units) for (const i of u.items) map.set(i.id, i);
  return map;
}

/** The most recent mistakes first, as Devanagari + meaning. Unknown ids are skipped. */
export function recentMistakes(p: ProfileProgress, index: Map<string, Item>, lang: Lang, max = 8): (ItemText & { id: string })[] {
  const out: (ItemText & { id: string })[] = [];
  for (let i = p.mistakes.length - 1; i >= 0 && out.length < max; i--) {
    const item = index.get(p.mistakes[i]);
    if (item) out.push({ id: item.id, ...itemText(item, lang) });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Stickers

const pictureOf = (i: Item): string | undefined => ('picture' in i && typeof i.picture === 'string' && i.picture ? i.picture : undefined);

/** Every sticker a child can collect: the kids course pictures, then the extras (no duplicates). */
export function stickerUniverse(units: Unit[]): string[] {
  const all = courseUnits(units, 'kids').flatMap((u) => u.items.flatMap((i) => pictureOf(i) ?? []));
  return [...new Set([...all, ...EXTRA_STICKERS])];
}

/** The Sanskrit word a sticker shows (its first picture item in the kids course), if any. */
export function stickerWord(sticker: string, units: Unit[], lang: Lang): ItemText | null {
  for (const u of courseUnits(units, 'kids')) {
    for (const i of u.items) if (pictureOf(i) === sticker && i.type === 'picture_choice') return itemText(i, lang);
  }
  return null;
}

export const STICKERS_PER_PAGE = 16;

/** Earned stickers plus empty slots: always at least one empty slot, filling whole pages of 16. */
export function stickerSlots(stickers: string[]): (string | null)[] {
  const total = Math.max(STICKERS_PER_PAGE, Math.ceil((stickers.length + 1) / STICKERS_PER_PAGE) * STICKERS_PER_PAGE);
  return Array.from({ length: total }, (_, i) => stickers[i] ?? null);
}

/** A picture for a unit banner: its first picture item, else a star. */
export function unitEmoji(unit: Unit): string {
  for (const i of unit.items) {
    const p = pictureOf(i);
    if (p) return p;
  }
  return '🌟';
}

// ---------------------------------------------------------------------------------------------
// Parent report

export type ProfileReport = {
  week: { day: string; seconds: number }[]; // Monday first
  weekSeconds: number;
  words: number;
  letters: number;
  unitsDone: number;
  unitsTotal: number;
  levelsDone: number;
  levelsTotal: number;
  stickers: number;
  sessions: number;
};

export function profileReport(p: ProfileProgress, course: Course, units: Unit[], now: Date): ProfileReport {
  const week = weekDays(now).map((day) => ({ day, seconds: p.secondsByDay[day] ?? 0 }));
  const list = courseUnits(units, course);
  let unitsDone = 0;
  let levelsDone = 0;
  let levelsTotal = 0;
  for (const u of list) {
    const up = p.units[u.unit];
    const count = levelCount(u);
    levelsTotal += count;
    if (up?.completed) unitsDone++;
    levelsDone += up?.completed ? count : Math.min(count, up?.levelsDone ?? 0);
  }
  return {
    week,
    weekSeconds: week.reduce((n, d) => n + d.seconds, 0),
    words: wordsLearned(p),
    letters: lettersLearned(p),
    unitsDone,
    unitsTotal: list.length,
    levelsDone,
    levelsTotal,
    stickers: p.stickers.length,
    sessions: p.sessions,
  };
}

export function kidProfiles(profiles: Profile[]): Profile[] {
  return profiles.filter((p) => p.kind === 'kid');
}

// ---------------------------------------------------------------------------------------------
// Parent gate

export type GateQuestion = { a: number; b: number; answer: number };

const between = (lo: number, hi: number, random: () => number) => lo + Math.floor(random() * (hi - lo + 1));

/**
 * A times-table question beyond a young child (e.g. 7 × 8). `hard` (for a forgotten PIN):
 * two-digit by two-digit (e.g. 23 × 14). Never repeats `avoid`.
 */
export function gateQuestion(random: () => number = Math.random, hard = false, avoid?: GateQuestion): GateQuestion {
  for (let tries = 0; ; tries++) {
    let a = hard ? between(13, 29, random) : between(6, 9, random);
    let b = hard ? between(12, 19, random) : between(4, 9, random);
    if (random() < 0.5) [a, b] = [b, a];
    const q = { a, b, answer: a * b };
    if (!avoid || q.a !== avoid.a || q.b !== avoid.b || tries > 20) return q;
  }
}

/** The typed answer, as digits only, capped in length. */
export function appendDigit(value: string, digit: string, maxLen: number): string {
  if (!/^\d$/.test(digit) || value.length >= maxLen) return value;
  return value + digit;
}
