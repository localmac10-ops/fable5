/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import pack from '../../content/pack.json' with { type: 'json' };
import type { Pack } from '../types.ts';
import { buildCheckpoint, buildLevel } from './build.ts';
import { checkAnswer } from './check.ts';
import { type Exercise, isGraded } from './exercise.ts';
import { PASS_RATIO } from './result.ts';
import {
  advance,
  currentIndex,
  grade,
  isFinished,
  markSeen,
  MAX_RETRIES,
  outcomes,
  progress,
  sessionResult,
  startSession,
  type SessionState,
} from './session.ts';
import { sectionUnits } from '../plan.ts';

const units = (pack as Pack).units;
const unit = units.find((u) => u.unit === 'akshara-u01')!;
const exercises = buildLevel(unit, 0, 'en', false);

/** Plays a whole session; `answer(ex, attempt)` says whether the learner is right. */
function play(list: Exercise[], answer: (ex: Exercise, attempt: number) => boolean): SessionState {
  let s = startSession(list);
  const attempts = new Map<number, number>();
  let last = -1;
  while (!isFinished(s)) {
    const i = currentIndex(s)!;
    const p = progress(s);
    assert.ok(p >= last, 'progress never moves backwards');
    last = p;
    if (!isGraded(list[i])) s = markSeen(s, i);
    else {
      const n = attempts.get(i) ?? 0;
      attempts.set(i, n + 1);
      s = grade(s, i, answer(list[i], n));
    }
    s = advance(s);
  }
  assert.equal(progress(s), 1);
  return s;
}

test('a perfect run: every graded exercise is first-try correct; intros give no outcome', () => {
  const s = play(exercises, () => true);
  const out = outcomes(s, exercises);
  assert.equal(out.length, exercises.filter(isGraded).length);
  assert.ok(out.every((o) => o.correct && o.firstTry));
  assert.ok(exercises.some((e) => e.kind === 'letter_intro'));
});

test('a missed exercise comes back once at the end; then it counts as correct, not first-try', () => {
  const missFirst = exercises.findIndex(isGraded);
  const s = play(exercises, (ex, attempt) => !(ex === exercises[missFirst] && attempt === 0));
  assert.equal(s.queue.length, exercises.length + 1);
  assert.equal(s.queue.at(-1), missFirst);
  const o = outcomes(s, exercises).find((x) => x.itemId === exercises[missFirst].itemId && !x.firstTry);
  assert.ok(o && o.correct && !o.firstTry);
});

test('missed twice: recorded wrong, and the session still ends (no hearts, never stuck)', () => {
  const target = exercises.findIndex(isGraded);
  const s = play(exercises, (ex) => ex !== exercises[target]);
  assert.equal(s.misses[target], MAX_RETRIES + 1);
  const o = outcomes(s, exercises).find((x) => x.itemId === exercises[target].itemId && !x.correct);
  assert.ok(o && !o.firstTry);
});

test('match pairs: completed with slips is correct but not first-try, reported on the missed pair', () => {
  let s = startSession(exercises);
  const m = exercises.findIndex((e) => e.kind === 'match_pairs');
  assert.ok(m >= 0);
  s = grade(s, m, true, { missedBefore: true, itemId: 'akshara-u01-004' });
  const o = outcomes(s, exercises)[0];
  assert.deepEqual([o.itemId, o.correct, o.firstTry], ['akshara-u01-004', true, false]);
  assert.deepEqual(o.kcs, exercises[m].kcs);
});

test('session result: checkpoint passes at the first-try ratio, levels always pass', () => {
  const section = sectionUnits(units, 'adult', 1);
  const list = buildCheckpoint(section, 'en');
  const graded = list.filter(isGraded).length;
  const allowedMisses = graded - Math.ceil(graded * PASS_RATIO - 1e-9);
  const missSet = (k: number) => new Set(list.filter(isGraded).slice(0, k).map((e) => e.id));

  const pass = missSet(allowedMisses);
  const sPass = play(list, (ex, n) => !(pass.has(ex.id) && n === 0));
  const rPass = sessionResult({ kind: 'checkpoint', course: 'adult', section: 1 }, sPass, list, 1000, 2000);
  assert.equal(rPass.passed, true);
  assert.equal(rPass.section, 1);
  assert.equal(rPass.unit, undefined);
  assert.deepEqual([rPass.startedAt, rPass.finishedAt], [1000, 2000]);

  const fail = missSet(allowedMisses + 1);
  const sFail = play(list, (ex, n) => !(fail.has(ex.id) && n === 0));
  assert.equal(sessionResult({ kind: 'checkpoint', course: 'adult', section: 1 }, sFail, list, 0, 1).passed, false);
  assert.equal(sessionResult({ kind: 'testout', course: 'adult', unit: 'adult-u01' }, sFail, list, 0, 1).passed, false);

  const level = sessionResult({ kind: 'level', course: 'adult', unit: 'x', level: 0 }, sFail, list, 0, 1);
  assert.equal(level.passed, true);
  assert.equal(level.level, 0);
});

test('a full level played with checkAnswer and right answers reports all first-try', () => {
  const adult = units.find((u) => u.unit === 'adult-u03')!;
  const list = buildLevel(adult, 0, 'hi', false);
  const s = play(list, (ex) => {
    switch (ex.kind) {
      case 'fill_ending':
        return checkAnswer(ex, { type: 'choice', value: ex.word.w }, 'hi').verdict === 'correct';
      case 'type_lang':
        return checkAnswer(ex, { type: 'text', value: ex.item.hi[0] }, 'hi').verdict === 'correct';
      default:
        return true;
    }
  });
  assert.ok(outcomes(s, list).every((o) => o.firstTry));
});

test('check: feedback carries the right answer, romanization and "also correct"', () => {
  const adult = units.find((u) => u.unit === 'adult-u03')!;
  const item = adult.items.find((i) => i.id === 'adult-u03-007')!;
  if (item.type !== 'translate') throw new Error('fixture');
  const ex: Exercise = { id: 't', itemId: item.id, kcs: [], kind: 'type_sanskrit', item, answer: item.sa, free: true };
  const right = checkAnswer(ex, { type: 'text', value: 'phalaM khAdati bAlakaH' }, 'en');
  assert.equal(right.verdict, 'correct');
  assert.equal(right.alsoCorrect, item.sa);
  assert.equal(right.alsoCorrectRoman, item.sa_iast);
  const wrong = checkAnswer(ex, { type: 'text', value: 'bAlakaH phalena khAdati' }, 'en');
  assert.equal(wrong.verdict, 'wrong');
  assert.equal(wrong.answer, item.sa);
  const typeLang: Exercise = { id: 'l', itemId: item.id, kcs: [], kind: 'type_lang', item };
  const typo = checkAnswer(typeLang, { type: 'text', value: 'The boy eats a friut' }, 'en'); // one transposition
  assert.equal(typo.verdict, 'typo');
  assert.equal(typo.answer, item.en[0]);
});
