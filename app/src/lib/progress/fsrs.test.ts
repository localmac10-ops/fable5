/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { kcsForItem } from '../kc.ts';
import { levelItems } from '../plan.ts';
import { applySession, newProfileProgress } from './engine.ts';
import {
  dueKcs,
  fromCardState,
  gradeOf,
  lettersLearned,
  newCardState,
  reviewCard,
  reviewOutcomes,
  sessionGrades,
  toCardState,
  wordsLearned,
} from './fsrs.ts';
import { adult, at, hard, ok, packUnits, session, wrong } from './testkit.ts';

const DAY = 86_400_000;

test('grades: first-try correct → good, correct after a miss → hard, wrong → again', () => {
  assert.equal(gradeOf(ok('x')), 'good');
  assert.equal(gradeOf(hard('x')), 'hard');
  assert.equal(gradeOf(wrong('x')), 'again');
  assert.equal(gradeOf({ correct: false, firstTry: true }), 'again');
});

test('a session grades each KC once, with its worst outcome', () => {
  const g = sessionGrades([ok('1', ['lex:a', 'form:a1']), wrong('2', ['lex:a']), hard('3', ['lex:b']), ok('4', ['lex:b'])]);
  assert.equal(g.get('lex:a'), 'again');
  assert.equal(g.get('form:a1'), 'good');
  assert.equal(g.get('lex:b'), 'hard');
});

test('card state round-trips through ts-fsrs Card', () => {
  const now = at(2026, 10, 20);
  const s = reviewCard(undefined, 'good', now);
  assert.deepEqual(toCardState(fromCardState(s)), s);
  const fresh = newCardState(now);
  assert.equal(fresh.reps, 0);
  assert.equal(fresh.last_review, undefined);
  assert.deepEqual(toCardState(fromCardState(fresh)), fresh);
});

test('a reviewed card is due later, not now', () => {
  const now = at(2026, 10, 20);
  const s = reviewCard(undefined, 'good', now);
  assert.ok(s.due > now.getTime());
  assert.equal(s.reps, 1);
  assert.equal(s.last_review, now.getTime());
  const p = { ...newProfileProgress(), cards: { 'lex:a': s } };
  assert.deepEqual(dueKcs(p, now), []);
  assert.deepEqual(dueKcs(p, new Date(s.due)), ['lex:a']);
  assert.deepEqual(dueKcs(p, new Date(now.getTime() + 30 * DAY)), ['lex:a']);
});

test('Again comes back sooner than Hard, Hard sooner than Good', () => {
  const now = at(2026, 10, 20);
  const again = reviewCard(undefined, 'again', now);
  const hardC = reviewCard(undefined, 'hard', now);
  const good = reviewCard(undefined, 'good', now);
  assert.ok(again.due < hardC.due && hardC.due < good.due, `${again.due} < ${hardC.due} < ${good.due}`);
  // And for a card in review: a lapse is sooner than a pass.
  const later = new Date(good.due);
  const lapse = reviewCard(good, 'again', later);
  const pass = reviewCard(good, 'good', later);
  assert.ok(lapse.due < pass.due);
  assert.equal(lapse.lapses, 1);
  assert.ok(pass.due - later.getTime() > good.due - now.getTime(), 'interval grows after a second Good');
});

test('dueKcs: most overdue first', () => {
  const t = at(2026, 10, 20).getTime();
  const card = (due: number) => ({ ...newCardState(new Date(t)), due });
  const p = { ...newProfileProgress(), cards: { 'lex:b': card(t - DAY), 'lex:a': card(t - 3 * DAY), 'lex:c': card(t + DAY), 'gr:x': card(t) } };
  assert.deepEqual(dueKcs(p, new Date(t)), ['lex:a', 'lex:b', 'gr:x']);
});

test('wordsLearned counts lexemes reviewed at least once', () => {
  const now = at(2026, 10, 20);
  const cards = reviewOutcomes({}, [ok('1', ['lex:gaja', 'form:गजः']), ok('2', ['gr:अ']), wrong('3', ['lex:simha'])], now);
  const p = { ...newProfileProgress(), cards: { ...cards, 'lex:unseen': newCardState(now) } };
  assert.equal(wordsLearned(p), 2); // gaja, simha (a wrong answer is still a review)
  assert.equal(lettersLearned(p), 1);
});

test('real pack: a level session schedules its knowledge components', () => {
  const unit = packUnits.find((u) => u.unit === 'adult-u01')!;
  const items = levelItems(unit, 0);
  const outcomes = items.map((i) => ok(i.id, kcsForItem(i)));
  const now = at(2026, 10, 20);
  const { progress } = applySession(newProfileProgress(), adult, session({ kind: 'level', unit: unit.unit, level: 0, outcomes }, now), packUnits, now);
  const kcs = new Set(outcomes.flatMap((o) => o.kcs));
  assert.deepEqual(new Set(Object.keys(progress.cards)), kcs);
  assert.ok(wordsLearned(progress) > 0);
  assert.deepEqual(dueKcs(progress, now), []);
  assert.equal(dueKcs(progress, new Date(now.getTime() + 60 * DAY)).length, kcs.size);
});

test('a review dated before the last review (clock moved back) does not throw', () => {
  const later = reviewCard(undefined, 'good', at(2026, 10, 20));
  const card = reviewCard(later, 'good', at(2026, 10, 25));
  const back = at(2026, 10, 21); // the device clock went back four days
  let next: ReturnType<typeof reviewCard> | undefined;
  assert.doesNotThrow(() => {
    next = reviewCard(card, 'again', back);
  });
  assert.ok(next && next.reps === card.reps + 1);
  const p = { ...newProfileProgress(), cards: { 'lex:a': card } };
  assert.doesNotThrow(() => applySession(p, adult, session({ kind: 'review', outcomes: [wrong('a')] }, back), packUnits, back));
});
