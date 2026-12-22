/// <reference types="node" />
import assert from 'node:assert/strict';

import { levelCount, levelItems } from '../plan.ts';
import { test } from 'node:test';

import type { SessionResult } from '../lesson/result.ts';
import {
  applySession,
  BADGES,
  badgesFor,
  checkpointUnlocked,
  EXTRA_STICKERS,
  GEMS_PER_SESSION,
  isUnitUnlocked,
  levelState,
  MISTAKES_CAP,
  newAppState,
  newProfileProgress,
  pathTarget,
  sessionXp,
  taughtUnit,
  todayXp,
  updateMistakes,
} from './engine.ts';
import type { Profile, ProfileProgress } from './model.ts';
import { generateQuests, todayQuests } from './quests.ts';
import { questTitle } from './strings.ts';
import { adult, at, hard, kid, ok, packUnits, session, synthetic, wrong } from './testkit.ts';

const NOW = at(2026, 10, 20);
const run = (p: ProfileProgress, r: SessionResult, profile: Profile = adult, now = NOW, units = synthetic) =>
  applySession(p, profile, r, units, now);

// ---------------------------------------------------------------------------------------------
// Factories

test('factories: empty progress and app state', () => {
  const p = newProfileProgress();
  assert.equal(p.xp, 0);
  assert.deepEqual(p.streak, { current: 0, longest: 0, lastDay: null, freezes: 0 });
  assert.notEqual(newProfileProgress().units, p.units, 'fresh objects each call');
  assert.deepEqual(newAppState(), { version: 1, profiles: [], activeId: null, progress: {}, parentPin: null, deletedIds: [] });
});

// ---------------------------------------------------------------------------------------------
// XP

test('XP: level = 10 + 1 per first-try correct + 5 if perfect', () => {
  assert.equal(sessionXp(session({ kind: 'level', outcomes: [ok('a'), ok('b'), ok('c')] })), 10 + 3 + 5);
  assert.equal(sessionXp(session({ kind: 'level', outcomes: [ok('a'), hard('b'), wrong('c')] })), 10 + 1);
  assert.equal(sessionXp(session({ kind: 'level', outcomes: [] })), 10, 'no exercises: not perfect');
});

test('XP: review = 5 + 1 per correct (also after a miss)', () => {
  assert.equal(sessionXp(session({ kind: 'review', outcomes: [ok('a'), hard('b'), wrong('c')] })), 5 + 2);
});

test('XP: checkpoint 30, test-out 20, challenge 15; failed attempts still earn a little', () => {
  assert.equal(sessionXp(session({ kind: 'checkpoint', section: 1 })), 30);
  assert.equal(sessionXp(session({ kind: 'testout', unit: 'u2' })), 20);
  assert.equal(sessionXp(session({ kind: 'challenge', unit: 'u1' })), 15);
  const failed = [ok('a'), ok('b'), wrong('c'), wrong('d')];
  assert.equal(sessionXp(session({ kind: 'checkpoint', section: 1, passed: false, outcomes: failed })), 5 + 2);
  assert.equal(sessionXp(session({ kind: 'testout', unit: 'u2', passed: false, outcomes: failed })), 5 + 2);
});

test('XP and time are added to the totals and to today', () => {
  const { progress, summary } = run(newProfileProgress(), session({ kind: 'level', unit: 'u1', level: 0 }));
  assert.equal(summary.xp, 17);
  assert.equal(progress.xp, 17);
  assert.equal(todayXp(progress, NOW), 17);
  assert.deepEqual(progress.xpByDay, { '2026-10-20': 17 });
  assert.deepEqual(progress.secondsByDay, { '2026-10-20': 120 });
  assert.equal(progress.sessions, 1);
  assert.equal(progress.perfectSessions, 1);
});

test('daily goal: reported once, in the session that crosses it', () => {
  const r = session({ kind: 'level', unit: 'u1', level: 0 }); // 17 XP, goal 20
  const a = run(newProfileProgress(), r);
  assert.equal(a.summary.goalReached, false);
  const b = run(a.progress, r);
  assert.equal(b.summary.goalReached, true);
  const c = run(b.progress, r);
  assert.equal(c.summary.goalReached, false);
});

// ---------------------------------------------------------------------------------------------
// Gems and quests

test('gems: +5 per session, plus quest rewards when quests complete', () => {
  const quests = generateQuests(adult, '2026-10-20');
  const a = run(newProfileProgress(), session({ kind: 'level', unit: 'u1', level: 0 })); // 17 XP
  const perfectQ = quests.find((q) => q.kind === 'perfect');
  const expectA = GEMS_PER_SESSION + (perfectQ ? perfectQ.reward : 0);
  assert.equal(a.summary.gems, expectA);
  assert.equal(a.progress.gems, expectA);
  // Second level: XP quest (34 ≥ 20) and the 2-levels quest complete.
  const b = run(a.progress, session({ kind: 'level', unit: 'u1', level: 1, outcomes: [hard('x')] }));
  const xpQ = quests.find((q) => q.kind === 'xp')!;
  const lvQ = quests.find((q) => q.kind === 'levels')!;
  assert.deepEqual(b.summary.questsDone.map((q) => q.kind).sort(), ['levels', 'xp']);
  assert.equal(b.summary.gems, GEMS_PER_SESSION + xpQ.reward + lvQ.reward);
  assert.equal(b.progress.gems, expectA + b.summary.gems);
  // A completed quest pays only once.
  const c = run(b.progress, session({ kind: 'level', unit: 'u1', level: 1 }));
  assert.ok(!c.summary.questsDone.some((q) => q.kind === 'xp' || q.kind === 'levels'));
});

test('quests: 3 per day, deterministic per profile and date, rewards 10–20', () => {
  const thirds = new Set<string>();
  for (let d = 1; d <= 28; d++) {
    const day = `2026-02-${String(d).padStart(2, '0')}`;
    const q = generateQuests(adult, day);
    assert.deepEqual(q, generateQuests(adult, day));
    assert.equal(q.length, 3);
    assert.equal(q[0].kind, 'xp');
    assert.equal(q[0].target, adult.dailyGoalXp);
    assert.equal(q[1].kind, 'levels');
    assert.equal(q[1].target, 2);
    assert.ok(q[2].kind === 'perfect' || q[2].kind === 'review');
    thirds.add(q[2].kind);
    for (const x of q) {
      assert.ok(x.reward >= 10 && x.reward <= 20);
      assert.equal(x.progress, 0);
      assert.equal(x.done, false);
      assert.ok(x.id.startsWith(day));
    }
  }
  assert.deepEqual([...thirds].sort(), ['perfect', 'review'], 'both third-quest kinds occur');
});

test('quests: kept through the day, regenerated on a new local day', () => {
  const { progress } = run(newProfileProgress(), session({ kind: 'level', unit: 'u1', level: 0 }));
  const today = todayQuests(progress, adult, at(2026, 10, 20, 22));
  assert.equal(today, progress.quests.list);
  assert.equal(today.find((q) => q.kind === 'levels')!.progress, 1);
  assert.equal(today.find((q) => q.kind === 'xp')!.progress, 17);
  const tomorrow = todayQuests(progress, adult, at(2026, 10, 21, 8));
  assert.deepEqual(tomorrow, generateQuests(adult, '2026-10-21'));
  assert.ok(tomorrow.every((q) => q.progress === 0));
});

test('quests: a review session completes the review quest; a perfect one the perfect quest', () => {
  // Find a day for each third-quest kind.
  const dayWith = (kind: string) => {
    for (let d = 1; d <= 28; d++) {
      const day = at(2026, 2, d);
      if (generateQuests(adult, `2026-02-${String(d).padStart(2, '0')}`)[2].kind === kind) return day;
    }
    throw new Error(kind);
  };
  const rd = dayWith('review');
  const r = run(newProfileProgress(), session({ kind: 'review', outcomes: [ok('a'), wrong('b')] }, rd), adult, rd);
  assert.ok(r.summary.questsDone.some((q) => q.kind === 'review'));
  const pd = dayWith('perfect');
  const imperfect = run(newProfileProgress(), session({ kind: 'review', outcomes: [ok('a'), hard('b')] }, pd), adult, pd);
  assert.ok(!imperfect.summary.questsDone.some((q) => q.kind === 'perfect'));
  const perfect = run(imperfect.progress, session({ kind: 'review', outcomes: [ok('a')] }, pd), adult, pd);
  assert.ok(perfect.summary.questsDone.some((q) => q.kind === 'perfect'));
});

test('quest titles in English and Hindi', () => {
  assert.equal(questTitle({ kind: 'xp', target: 20 }, 'en'), 'Earn 20 XP');
  assert.equal(questTitle({ kind: 'levels', target: 2 }, 'hi'), '2 स्तर पूरे करें');
});

// ---------------------------------------------------------------------------------------------
// Units, levels, locking

test('unit progress: levelsDone = max(levelsDone, k + 1); completed at levelCount', () => {
  let p = newProfileProgress();
  let r = run(p, session({ kind: 'level', unit: 'u1', level: 0 }));
  p = r.progress;
  assert.deepEqual(p.units.u1, { levelsDone: 1, completed: false });
  assert.equal(r.summary.unitCompleted, undefined);
  r = run(p, session({ kind: 'level', unit: 'u1', level: 1 }));
  p = r.progress;
  assert.deepEqual(p.units.u1, { levelsDone: 2, completed: true });
  assert.equal(r.summary.unitCompleted, 'u1');
  // Replaying an earlier level keeps progress and does not re-report completion.
  r = run(p, session({ kind: 'level', unit: 'u1', level: 0 }));
  assert.deepEqual(r.progress.units.u1, { levelsDone: 2, completed: true });
  assert.equal(r.summary.unitCompleted, undefined);
});

test('unit progress with the real pack: adult-u03 completes after its last level', () => {
  const n = levelCount(packUnits.find((u) => u.unit === 'adult-u03')!);
  let p = newProfileProgress();
  for (let level = 0; level < n; level++) {
    const { progress, summary } = run(p, session({ kind: 'level', unit: 'adult-u03', level }), adult, NOW, packUnits);
    p = progress;
    assert.equal(summary.unitCompleted, level === n - 1 ? 'adult-u03' : undefined);
  }
  assert.deepEqual(p.units['adult-u03'], { levelsDone: n, completed: true });
});

test('levelState: done / current / locked', () => {
  const unit = synthetic.find((u) => u.unit === 'u1')!;
  const p0 = newProfileProgress();
  assert.equal(levelState(p0, unit, 0), 'current');
  assert.equal(levelState(p0, unit, 1), 'locked');
  const p1 = run(p0, session({ kind: 'level', unit: 'u1', level: 0 })).progress;
  assert.equal(levelState(p1, unit, 0), 'done');
  assert.equal(levelState(p1, unit, 1), 'current');
});

test('isUnitUnlocked: first unit of each course, then after the previous unit', () => {
  const p0 = newProfileProgress();
  assert.ok(isUnitUnlocked(p0, synthetic, 'u1'));
  assert.ok(isUnitUnlocked(p0, synthetic, 'a1'));
  assert.ok(!isUnitUnlocked(p0, synthetic, 'u2'));
  assert.ok(!isUnitUnlocked(p0, synthetic, 'a2'));
  assert.ok(!isUnitUnlocked(p0, synthetic, 'nope'));
  let p = run(p0, session({ kind: 'level', unit: 'u1', level: 0 })).progress;
  assert.ok(!isUnitUnlocked(p, synthetic, 'u2'), 'u1 started but not completed');
  p = run(p, session({ kind: 'level', unit: 'u1', level: 1 })).progress;
  assert.ok(isUnitUnlocked(p, synthetic, 'u2'));
  assert.ok(!isUnitUnlocked(p, synthetic, 'u3'));
  // Real pack: adult-u01 then adult-u03.
  assert.ok(isUnitUnlocked(p0, packUnits, 'adult-u01'));
  assert.ok(!isUnitUnlocked(p0, packUnits, 'adult-u03'));
  assert.ok(isUnitUnlocked(p0, packUnits, 'kids-u01'));
});

test('test-out: passing marks the unit and all earlier units tested out and completed', () => {
  let p = run(newProfileProgress(), session({ kind: 'level', unit: 'u1', level: 0 })).progress;
  p = run(p, session({ kind: 'level', unit: 'u1', level: 1 })).progress; // u1 completed normally
  const { progress, summary } = run(p, session({ kind: 'testout', unit: 'u3' }));
  assert.deepEqual(progress.units.u1, { levelsDone: 2, completed: true }, 'already completed: untouched');
  assert.deepEqual(progress.units.u2, { levelsDone: 2, completed: true, testedOut: true });
  assert.deepEqual(progress.units.u3, { levelsDone: 1, completed: true, testedOut: true });
  assert.equal(progress.units.u4, undefined);
  assert.equal(progress.units.a1, undefined, 'other courses untouched');
  assert.equal(summary.unitCompleted, 'u3');
  assert.equal(summary.xp, 20);
  assert.ok(isUnitUnlocked(progress, synthetic, 'u4'));
  assert.equal(levelState(progress, synthetic.find((u) => u.unit === 'u2')!, 0), 'done');
  assert.ok(checkpointUnlocked(progress, synthetic, 'adult', 1));
});

test('test-out: failing changes no unit', () => {
  const { progress, summary } = run(newProfileProgress(), session({ kind: 'testout', unit: 'u3', passed: false, outcomes: [wrong('a')] }));
  assert.deepEqual(progress.units, {});
  assert.equal(summary.unitCompleted, undefined);
  assert.equal(summary.xp, 5);
});

test('test-out: a failed one schedules no cards and lists no mistakes (the unit is not taught yet)', () => {
  const failed = run(newProfileProgress(), session({ kind: 'testout', unit: 'u3', passed: false, outcomes: [wrong('a'), ok('b')] })).progress;
  assert.deepEqual(failed.cards, {});
  assert.deepEqual(failed.mistakes, []);
  assert.equal(failed.sessions, 1, 'still counts as a session (XP, streak)');
  const passed = run(newProfileProgress(), session({ kind: 'testout', unit: 'u3', outcomes: [ok('a'), ok('b')] })).progress;
  assert.ok(passed.cards['lex:a'] && passed.cards['lex:b']);
});

test('quests: the open XP quest follows a daily goal changed mid-day', () => {
  const p = run(newProfileProgress(), session({ kind: 'level', unit: 'u1', level: 0, outcomes: [ok('a')] })).progress; // 16 XP of 20
  const xpQ = (prof: Profile) => todayQuests(p, prof, NOW).find((q) => q.kind === 'xp')!;
  assert.deepEqual([xpQ(adult).target, xpQ(adult).progress], [20, 16]);
  assert.deepEqual([xpQ({ ...adult, dailyGoalXp: 50 }).target, xpQ({ ...adult, dailyGoalXp: 50 }).progress], [50, 16]);
  assert.deepEqual([xpQ({ ...adult, dailyGoalXp: 10 }).target, xpQ({ ...adult, dailyGoalXp: 10 }).progress], [10, 10]);
  // Lowered below today's XP: the next session completes it and pays the reward.
  const next = run(p, session({ kind: 'review', outcomes: [ok('a')] }), { ...adult, dailyGoalXp: 10 });
  assert.ok(next.summary.questsDone.some((q) => q.kind === 'xp'));
});

test('checkpoint: unlocked when all section units are completed; passing records it', () => {
  let p = newProfileProgress();
  assert.ok(!checkpointUnlocked(p, synthetic, 'adult', 1));
  assert.ok(!checkpointUnlocked(p, synthetic, 'adult', 9), 'empty section');
  for (const [u, l] of [['u1', 0], ['u1', 1], ['u2', 0], ['u2', 1]] as const) p = run(p, session({ kind: 'level', unit: u, level: l })).progress;
  assert.ok(!checkpointUnlocked(p, synthetic, 'adult', 1), 'u3 missing');
  p = run(p, session({ kind: 'level', unit: 'u3', level: 0 })).progress;
  assert.ok(checkpointUnlocked(p, synthetic, 'adult', 1));
  const failed = run(p, session({ kind: 'checkpoint', section: 1, passed: false }));
  assert.equal(failed.progress.checkpoints['adult:1'], undefined);
  assert.equal(failed.summary.sectionPassed, undefined);
  const passed = run(p, session({ kind: 'checkpoint', section: 1 }));
  assert.equal(passed.progress.checkpoints['adult:1'], true);
  assert.equal(passed.summary.sectionPassed, 1);
  assert.equal(passed.summary.xp, 30);
  assert.ok(passed.summary.badgesEarned.includes('checkpoint-adult-1'));
});

test('path: a finished section points at its checkpoint, but never sends a learner back to it', () => {
  // Synthetic adult course: section 1 = u1..u3, section 2 = u4, u5, section 3 = adult-u08.
  const after = (...ids: string[]) => {
    const p = newProfileProgress();
    for (const id of ids) p.units[id] = { ...p.units[id], completed: true, levelsDone: 2 };
    return p;
  };
  const target = (p: ProfileProgress) => pathTarget(p, synthetic, 'adult');
  assert.equal(target(after()), 'u1');
  const first = after('u1', 'u2', 'u3');
  assert.equal(target(first), 'cp:1');
  assert.ok(isUnitUnlocked(first, synthetic, 'u4'), 'the checkpoint does not lock the next section');
  assert.equal(target({ ...first, checkpoints: { 'adult:1': true } }), 'u4');
  assert.equal(target(after('u1', 'u2', 'u3', 'u4')), 'u5', 'went on without it');
  assert.equal(target(after('u1', 'u2', 'u3', 'u4', 'u5', 'adult-u08')), 'cp:3');
  assert.equal(target({ ...after('u1', 'u2', 'u3', 'u4', 'u5', 'adult-u08'), checkpoints: { 'adult:3': true } }), 'cp:1', 'units run out: earlier checkpoints');
});

test('challenge: marks the unit challengeDone', () => {
  const { progress, summary } = run(newProfileProgress(), session({ kind: 'challenge', unit: 'u1' }));
  assert.equal(progress.units.u1.challengeDone, true);
  assert.equal(summary.xp, 15);
  assert.ok(summary.badgesEarned.includes('challenge-1'));
});

// ---------------------------------------------------------------------------------------------
// Mistakes

test('mistakes: missed items appended (deduplicated, most recent last), removed when right first try', () => {
  let m = updateMistakes([], [ok('a'), wrong('b'), hard('c')]);
  assert.deepEqual(m, ['b', 'c']);
  m = updateMistakes(m, [wrong('b'), wrong('d')]);
  assert.deepEqual(m, ['c', 'b', 'd'], 'b moves to the end, no duplicate');
  m = updateMistakes(m, [ok('c'), ok('x')]);
  assert.deepEqual(m, ['b', 'd']);
  m = updateMistakes(m, [wrong('d'), ok('d')]);
  assert.deepEqual(m, ['b', 'd'], 'missed in the same session: stays');
});

test('mistakes: capped at 100, oldest dropped', () => {
  const start = Array.from({ length: MISTAKES_CAP }, (_, i) => `i${i}`);
  const m = updateMistakes(start, [wrong('new1'), wrong('new2')]);
  assert.equal(m.length, MISTAKES_CAP);
  assert.equal(m[0], 'i2');
  assert.deepEqual(m.slice(-2), ['new1', 'new2']);
});

test('mistakes via applySession: a correct review clears the item', () => {
  let p = run(newProfileProgress(), session({ kind: 'level', unit: 'u1', level: 0, outcomes: [ok('a'), wrong('b')] })).progress;
  assert.deepEqual(p.mistakes, ['b']);
  p = run(p, session({ kind: 'review', outcomes: [ok('b')] })).progress;
  assert.deepEqual(p.mistakes, []);
});

// ---------------------------------------------------------------------------------------------
// Badges

test('BADGES: 8–14 badges, unique ids, emoji icon, English and Hindi', () => {
  assert.ok(BADGES.length >= 8 && BADGES.length <= 14);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
  for (const b of BADGES) {
    assert.ok(b.icon.length > 0);
    for (const l of ['en', 'hi'] as const) assert.ok(b.name[l] && b.desc[l], `${b.id} ${l}`);
  }
  assert.ok(BADGES.some((b) => b.id === 'dvivacana'));
  assert.ok(!badgesFor('kid').some((b) => b.id.startsWith('streak')), 'no streak badges for kids');
  assert.ok(!badgesFor('adult').some((b) => b.id.startsWith('stickers')));
});

test('badges: awarded once, with the time they were earned', () => {
  const a = run(newProfileProgress(), session({ kind: 'review' }));
  assert.ok(a.summary.badgesEarned.includes('first-session'));
  assert.ok(a.summary.badgesEarned.includes('perfect-1'));
  assert.equal(a.progress.badges['first-session'], NOW.getTime());
  const b = run(a.progress, session({ kind: 'review' }), adult, at(2026, 10, 20, 12));
  assert.ok(!b.summary.badgesEarned.includes('first-session'));
  assert.equal(b.progress.badges['first-session'], NOW.getTime());
});

test('badges: streak 3 for adults, not for kids', () => {
  let pa = newProfileProgress();
  let pk = newProfileProgress();
  const earned: string[] = [];
  const earnedKid: string[] = [];
  for (let d = 18; d <= 20; d++) {
    const now = at(2026, 10, d);
    const ra = run(pa, session({ kind: 'review' }, now), adult, now);
    const rk = run(pk, session({ kind: 'review', course: 'kids' }, now), kid, now);
    pa = ra.progress;
    pk = rk.progress;
    earned.push(...ra.summary.badgesEarned);
    earnedKid.push(...rk.summary.badgesEarned);
  }
  assert.ok(earned.includes('streak-3'));
  assert.ok(!earnedKid.includes('streak-3'));
  assert.equal(pk.streak.current, 3, 'streak is still tracked for kids (days-learned calendar)');
});

test('badges: Dvivacana for finishing adult-u08; Akṣara course; words learned', () => {
  const dv = run(newProfileProgress(), session({ kind: 'level', unit: 'adult-u08', level: 0 }));
  assert.ok(dv.summary.badgesEarned.includes('dvivacana'));
  let p = run(newProfileProgress(), session({ kind: 'level', unit: 'a1', level: 0, course: 'akshara' })).progress;
  assert.equal(p.badges['akshara-complete'], undefined);
  const r = run(p, session({ kind: 'level', unit: 'a2', level: 0, course: 'akshara' }));
  assert.ok(r.summary.badgesEarned.includes('akshara-complete'));
  const outcomes = Array.from({ length: 50 }, (_, i) => ok(`w${i}`));
  p = run(newProfileProgress(), session({ kind: 'review', outcomes })).progress;
  assert.ok(p.badges['words-50']);
  assert.equal(p.badges['words-200'], undefined);
});

// ---------------------------------------------------------------------------------------------
// Kids stickers

test('kids: each finished kids level earns a new sticker from its pictures', () => {
  const unit = packUnits.find((u) => u.unit === 'kids-u01')!;
  const kidLevel = (level: number) => session({ kind: 'level', course: 'kids', unit: unit.unit, level });
  let r = run(newProfileProgress(), kidLevel(0), kid, NOW, packUnits);
  assert.equal(r.summary.sticker, '🐘'); // first picture of level 0
  assert.deepEqual(r.progress.stickers, ['🐘']);
  r = run(r.progress, kidLevel(0), kid, NOW, packUnits);
  assert.equal(r.summary.sticker, '🦁', 'a replay earns the next picture, never a duplicate');
  assert.deepEqual(r.progress.stickers, ['🐘', '🦁']);
  // Exhaust everything: stickers stay unique, falling back to extra stickers.
  let p = r.progress;
  const total = new Set([...unit.items.flatMap((i) => ('picture' in i && i.picture ? [i.picture] : [])), ...EXTRA_STICKERS]).size;
  for (let i = 0; i < total + 3; i++) p = run(p, kidLevel(i % 2), kid, NOW, packUnits).progress;
  assert.equal(p.stickers.length, total);
  assert.equal(new Set(p.stickers).size, total);
  assert.ok(p.badges['stickers-5'] && p.badges['stickers-20']);
});

test('kids: no sticker for adult-course levels or other session kinds', () => {
  const a = run(newProfileProgress(), session({ kind: 'level', unit: 'adult-u01', level: 0 }), adult, NOW, packUnits);
  assert.equal(a.summary.sticker, undefined);
  const k = run(newProfileProgress(), session({ kind: 'review', course: 'kids' }), kid, NOW, packUnits);
  assert.equal(k.summary.sticker, undefined);
  assert.deepEqual(k.progress.stickers, []);
});

test('applySession does not mutate its input', () => {
  const p = newProfileProgress();
  const snapshot = JSON.stringify(p);
  run(p, session({ kind: 'level', unit: 'u1', level: 1, outcomes: [wrong('z')] }));
  run(p, session({ kind: 'testout', unit: 'u3' }));
  assert.equal(JSON.stringify(p), snapshot);
});

test('taughtUnit: review covers only the items of the levels done (all once completed)', () => {
  const u = packUnits.find((x) => x.unit === 'adult-u01')!;
  let p = newProfileProgress();
  assert.equal(taughtUnit(p, u).items.length, 0);
  p = run(p, session({ kind: 'level', unit: u.unit, level: 0 }), adult, NOW, packUnits).progress;
  assert.deepEqual(taughtUnit(p, u).items.map((i) => i.id), levelItems(u, 0).map((i) => i.id));
  p = run(p, session({ kind: 'level', unit: u.unit, level: 1 }), adult, NOW, packUnits).progress;
  assert.equal(taughtUnit(p, u).items.length, levelItems(u, 0).length + levelItems(u, 1).length);
  const done = { ...p, units: { ...p.units, [u.unit]: { levelsDone: levelCount(u), completed: true } } };
  assert.equal(taughtUnit(done, u), u);
  const tested = { ...p, units: { ...p.units, [u.unit]: { levelsDone: levelCount(u), completed: true, testedOut: true } } };
  assert.equal(taughtUnit(tested, u).items.length, u.items.length);
});
