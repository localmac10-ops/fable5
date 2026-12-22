/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, daysBetween, localDay } from './dates.ts';
import { applySession, newProfileProgress } from './engine.ts';
import type { Streak } from './model.ts';
import { advanceStreak, buyFreeze, daysLearned, displayStreak, MAX_FREEZES, recentDays } from './streak.ts';
import { adult, at, session, synthetic } from './testkit.ts';

const s = (current: number, lastDay: string | null, freezes = 0, longest = current): Streak => ({ current, longest, lastDay, freezes });

test('dates: local day keys and calendar arithmetic', () => {
  assert.equal(localDay(at(2026, 1, 5, 0, 1)), '2026-01-05');
  assert.equal(localDay(at(2026, 1, 5, 23, 59)), '2026-01-05');
  assert.equal(daysBetween('2026-02-28', '2026-03-01'), 1);
  assert.equal(daysBetween('2028-02-28', '2028-03-01'), 2); // leap year
  assert.equal(daysBetween('2026-12-31', '2027-01-01'), 1);
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.ok(Number.isNaN(daysBetween('garbage', '2026-01-01')));
});

test('streak: first session ever starts at 1', () => {
  const u = advanceStreak(s(0, null), '2026-10-20');
  assert.deepEqual(u.streak, s(1, '2026-10-20'));
  assert.equal(u.extended, true);
});

test('streak: a second session on the same day changes nothing', () => {
  const before = s(4, '2026-10-20');
  const u = advanceStreak(before, '2026-10-20');
  assert.equal(u.streak, before);
  assert.equal(u.extended, false);
});

test('streak: next day increments', () => {
  const u = advanceStreak(s(4, '2026-10-19'), '2026-10-20');
  assert.equal(u.streak.current, 5);
  assert.equal(u.streak.lastDay, '2026-10-20');
  assert.equal(u.extended, true);
  assert.equal(u.freezeUsed, false);
});

test('streak: one missed day with a freeze consumes it and continues', () => {
  const u = advanceStreak(s(4, '2026-10-18', 1), '2026-10-20');
  assert.equal(u.streak.current, 5);
  assert.equal(u.streak.freezes, 0);
  assert.equal(u.freezeUsed, true);
});

test('streak: one missed day without a freeze resets to 1', () => {
  const u = advanceStreak(s(4, '2026-10-18', 0), '2026-10-20');
  assert.equal(u.streak.current, 1);
  assert.equal(u.streak.longest, 4);
  assert.equal(u.extended, true);
});

test('streak: two missed days reset to 1 and keep the freezes', () => {
  const u = advanceStreak(s(9, '2026-10-17', 2), '2026-10-20');
  assert.equal(u.streak.current, 1);
  assert.equal(u.streak.freezes, 2);
  assert.equal(u.freezeUsed, false);
});

test('streak: clock moved backwards changes nothing', () => {
  const before = s(3, '2026-10-20');
  assert.equal(advanceStreak(before, '2026-10-19').streak, before);
});

test('streak: a freeze is earned at every 7-day multiple, max 2', () => {
  let st = s(0, null);
  const earnedAt: number[] = [];
  let day = '2026-01-01';
  for (let i = 1; i <= 28; i++) {
    const u = advanceStreak(st, day);
    st = u.streak;
    if (u.freezeEarned) earnedAt.push(st.current);
    day = addDays(day, 1);
  }
  assert.deepEqual(earnedAt, [7, 14]);
  assert.equal(st.freezes, MAX_FREEZES);
  assert.equal(st.current, 28);
  assert.equal(st.longest, 28);
});

test('streak: a freeze used then re-earned at the next multiple', () => {
  const u = advanceStreak(s(6, '2026-10-18', 1), '2026-10-20'); // freeze covers 10-19, streak → 7
  assert.equal(u.streak.current, 7);
  assert.equal(u.freezeUsed, true);
  assert.equal(u.freezeEarned, true);
  assert.equal(u.streak.freezes, 1);
});

test('streak: local-day boundary at midnight', () => {
  let p = newProfileProgress();
  p = applySession(p, adult, session({ kind: 'review' }, at(2026, 10, 20, 23, 50)), synthetic, at(2026, 10, 20, 23, 50)).progress;
  const r = applySession(p, adult, session({ kind: 'review' }, at(2026, 10, 21, 0, 10)), synthetic, at(2026, 10, 21, 0, 10));
  assert.equal(r.summary.streak, 2);
  assert.equal(r.summary.streakExtended, true);
});

test('streak: consecutive local days across DST changes (US and EU dates)', () => {
  for (const [y, m, d] of [[2026, 3, 7], [2026, 3, 28], [2026, 10, 24], [2026, 10, 31]] as const) {
    let p = newProfileProgress();
    for (let i = 0; i < 3; i++) {
      const now = new Date(y, m - 1, d + i, 0, 30); // just after local midnight
      p = applySession(p, adult, session({ kind: 'review' }, now), synthetic, now).progress;
    }
    assert.equal(p.streak.current, 3, `${y}-${m}-${d}`);
  }
});

test('calendar helpers: recent days and days learned', () => {
  let p = newProfileProgress();
  for (const d of [17, 18, 20]) p = applySession(p, adult, session({ kind: 'review' }, at(2026, 10, d)), synthetic, at(2026, 10, d)).progress;
  assert.deepEqual(daysLearned(p), ['2026-10-17', '2026-10-18', '2026-10-20']);
  const week = recentDays(p, at(2026, 10, 20), 4);
  assert.deepEqual(week.map((x) => x.day), ['2026-10-17', '2026-10-18', '2026-10-19', '2026-10-20']);
  assert.deepEqual(week.map((x) => x.xp > 0), [true, true, false, true]);
});

test('streak via applySession: summary reports the streak and freeze use', () => {
  let p = newProfileProgress();
  p = { ...p, streak: s(3, '2026-10-18', 1) };
  const { progress, summary } = applySession(p, adult, session({ kind: 'review' }), synthetic, at(2026, 10, 20));
  assert.equal(summary.streak, 4);
  assert.equal(summary.streakExtended, true);
  assert.equal(summary.freezeUsed, true);
  assert.equal(progress.streak.freezes, 0);
  const again = applySession(progress, adult, session({ kind: 'review' }), synthetic, at(2026, 10, 20, 18));
  assert.equal(again.summary.streakExtended, false);
  assert.equal(again.summary.streak, 4);
});

test('displayStreak: alive today/yesterday, covered by a freeze, else 0', () => {
  const p = (st: Streak) => ({ ...newProfileProgress(), streak: st });
  const now = at(2026, 10, 20);
  assert.equal(displayStreak(p(s(5, '2026-10-20')), now), 5);
  assert.equal(displayStreak(p(s(5, '2026-10-19')), now), 5);
  assert.equal(displayStreak(p(s(5, '2026-10-18', 1)), now), 5);
  assert.equal(displayStreak(p(s(5, '2026-10-18', 0)), now), 0);
  assert.equal(displayStreak(p(s(5, '2026-10-10', 2)), now), 0);
  assert.equal(displayStreak(p(s(0, null)), now), 0);
});

test('buyFreeze: 50 gems for one freeze, max 2', () => {
  const p = { ...newProfileProgress(), gems: 120 };
  const a = buyFreeze(p);
  assert.ok(a.ok);
  assert.equal(a.progress.gems, 70);
  assert.equal(a.progress.streak.freezes, 1);
  const b = buyFreeze(a.progress);
  assert.ok(b.ok);
  assert.equal(b.progress.gems, 20);
  const c = buyFreeze({ ...b.progress, gems: 500 });
  assert.equal(c.ok, false); // already 2
  const d = buyFreeze({ ...newProfileProgress(), gems: 49 });
  assert.equal(d.ok, false);
  assert.equal(d.progress.gems, 49);
});
