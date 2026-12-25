// Run: node --test --experimental-strip-types src/components/kids/logic.test.ts

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { LANGS } from '../../lib/langs.ts';
import { newProfileProgress } from '../../lib/progress/engine.ts';
import type { ProfileProgress } from '../../lib/progress/model.ts';
import type { Pack } from '../../lib/types.ts';
import {
  appendDigit,
  fmtMinutes,
  gateQuestion,
  itemIndex,
  learnedThisWeek,
  nextStep,
  profileReport,
  recentMistakes,
  stickerSlots,
  stickerUniverse,
  stickerWord,
  unitEmoji,
  weekDays,
} from './logic.ts';
import { kidsStrings } from './strings.ts';

const pack = JSON.parse(readFileSync(new URL('../../content/pack.json', import.meta.url), 'utf8')) as Pack;
const units = pack.units;

const progress = (patch: Partial<ProfileProgress> = {}): ProfileProgress => ({ ...newProfileProgress(), ...patch });

test('weekDays: Monday first, seven consecutive days containing today', () => {
  const wed = new Date(2026, 9, 21, 10); // Wed 21 Oct 2026
  assert.deepEqual(weekDays(wed), ['2026-10-19', '2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23', '2026-10-24', '2026-10-25']);
  const sun = new Date(2026, 9, 25, 23, 30);
  assert.equal(weekDays(sun)[0], '2026-10-19');
  assert.equal(weekDays(sun)[6], '2026-10-25');
  const mon = new Date(2026, 9, 26, 0, 5);
  assert.equal(weekDays(mon)[0], '2026-10-26');
});

test('learnedThisWeek: ✓ for days with XP, flags today and future days', () => {
  const p = progress({ xpByDay: { '2026-10-19': 12, '2026-10-21': 5, '2026-10-12': 30, '2026-10-20': 0 } });
  const week = learnedThisWeek(p, new Date(2026, 9, 21, 9));
  assert.deepEqual(
    week.map((d) => d.learned),
    [true, false, true, false, false, false, false],
  );
  assert.equal(week.find((d) => d.today)?.day, '2026-10-21');
  assert.deepEqual(
    week.map((d) => d.future),
    [false, false, false, true, true, true, true],
  );
});

test('fmtMinutes', () => {
  assert.equal(fmtMinutes(0), '0');
  assert.equal(fmtMinutes(25), '<1');
  assert.equal(fmtMinutes(90), '2');
  assert.equal(fmtMinutes(600), '10');
});

test('stickers: universe has the kids pictures and extras without duplicates; slots fill pages of 16', () => {
  const all = stickerUniverse(units);
  assert.equal(new Set(all).size, all.length);
  assert.ok(all.includes('🐘'));
  assert.ok(all.includes('🚀'));
  assert.equal(stickerSlots([]).length, 16);
  assert.equal(stickerSlots(Array(15).fill('⭐')).length, 16);
  assert.equal(stickerSlots(Array(16).fill('⭐')).length, 32);
  assert.deepEqual(stickerSlots(['🐘', '🦁']).slice(0, 3), ['🐘', '🦁', null]);
});

test('stickerWord: the Sanskrit word behind a picture sticker, null for extras', () => {
  const w = stickerWord('🐘', units, 'en');
  assert.equal(w?.sa, 'गजः');
  assert.equal(w?.meaning, 'elephant');
  assert.equal(stickerWord('🐘', units, 'hi')?.meaning, 'हाथी');
  assert.equal(stickerWord('🚀', units, 'en'), null);
});

test('unitEmoji: first picture of the unit', () => {
  const u = units.find((x) => x.unit === 'kids-u01')!;
  assert.equal(unitEmoji(u), '🐘');
});

test('nextStep: level by level, then the story of the unit, then the next unit', () => {
  const at = (n: Record<string, object>) => {
    const step = nextStep(progress({ units: n as ProfileProgress['units'] }), units);
    return step && [step.unit.unit, step.level];
  };
  const done = (n: number, storyDone = true) =>
    Object.fromEntries(units.filter((u) => u.course === 'kids' && u.order <= n).map((u) => [u.unit, { levelsDone: 2, completed: true, storyDone }]));
  assert.deepEqual(at({}), ['kids-u01', 0]);
  assert.deepEqual(at({ 'kids-u01': { levelsDone: 1, completed: false } }), ['kids-u01', 1]);
  assert.deepEqual(at(done(12, false)), ['kids-u13', 0]); // units 1–12 have no story
  assert.deepEqual(at(done(13, false)), ['kids-u13', 'story']);
  assert.deepEqual(at({ ...done(13, false), 'kids-u14': { levelsDone: 1, completed: false } }), ['kids-u14', 1]);
  assert.deepEqual(at(done(13)), ['kids-u14', 0]);
  assert.deepEqual(at(done(30, false)), ['kids-u30', 'story']);
  assert.equal(at(done(30)), null);
});

test('profileReport: week time, units and levels for the kids course', () => {
  const p = progress({
    secondsByDay: { '2026-10-19': 300, '2026-10-21': 125, '2026-10-01': 999 },
    units: { 'kids-u01': { levelsDone: 2, completed: true }, 'kids-u02': { levelsDone: 1, completed: false } },
    stickers: ['🐘', '🦁', '🥭'],
    sessions: 3,
  });
  const r = profileReport(p, 'kids', units, new Date(2026, 9, 21, 12));
  assert.equal(r.weekSeconds, 425);
  assert.equal(r.week.length, 7);
  assert.equal(r.unitsDone, 1);
  assert.equal(r.unitsTotal, units.filter((u) => u.course === 'kids').length);
  assert.equal(r.levelsDone, 3);
  assert.ok(r.levelsTotal >= 16);
  assert.equal(r.stickers, 3);
  assert.equal(r.words, 0);
});

test('recentMistakes: most recent first, Devanagari + meaning, unknown ids skipped', () => {
  const index = itemIndex(units);
  const p = progress({ mistakes: ['kids-u01-001', 'nope', 'kids-u01-002'] });
  const m = recentMistakes(p, index, 'en');
  assert.deepEqual(
    m.map((x) => [x.sa, x.meaning]),
    [
      ['सिंहः', 'lion'],
      ['गजः', 'elephant'],
    ],
  );
  assert.equal(recentMistakes(p, index, 'hi')[1].meaning, 'हाथी');
  assert.equal(recentMistakes(p, index, 'en', 1).length, 1);
});

test('gateQuestion: times tables beyond a young child; hard mode is two-digit; never repeats', () => {
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 200; i++) {
    const q = gateQuestion(rand);
    assert.equal(q.answer, q.a * q.b);
    assert.ok(Math.max(q.a, q.b) >= 6 && Math.max(q.a, q.b) <= 9);
    assert.ok(Math.min(q.a, q.b) >= 4);
    const h = gateQuestion(rand, true);
    assert.ok(h.a >= 12 && h.b >= 12);
    const again = gateQuestion(rand, false, q);
    assert.ok(again.a !== q.a || again.b !== q.b);
  }
});

test('appendDigit: digits only, capped', () => {
  assert.equal(appendDigit('12', '3', 4), '123');
  assert.equal(appendDigit('1234', '5', 4), '1234');
  assert.equal(appendDigit('1', 'x', 4), '1');
});

test('strings: every language has every key English has', () => {
  for (const lang of LANGS) {
    for (const key of Object.keys(kidsStrings.en)) assert.ok(key in kidsStrings[lang], `${lang} ${key}`);
    assert.equal(kidsStrings[lang].dayShort.length, 7);
  }
  assert.equal(kidsStrings.en.weekCount(1), 'You learned on 1 day this week!');
});
