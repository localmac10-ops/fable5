/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addReport, newAppState, newProfileProgress, REPORTS_CAP } from './engine.ts';
import {
  activeProfile,
  activeProgress,
  addProfile,
  deleteProfile,
  makeProfile,
  newProfileId,
  setParentPin,
  switchProfile,
  updateActiveProfile,
  updateActiveProgress,
  updateProfileById,
} from './profiles.ts';

test('makeProfile: kid defaults (no romanization, Kids course)', () => {
  const k = makeProfile({ name: ' Mira ', kind: 'kid', lang: 'hi' }, 'k1', 7);
  assert.deepEqual(k, {
    id: 'k1',
    name: 'Mira',
    kind: 'kid',
    avatar: '🐘',
    lang: 'hi',
    romanize: false,
    helpScript: 'iast',
    readsDevanagari: false,
    course: 'kids',
    dailyGoalXp: 10,
    createdAt: 7,
  });
  assert.equal(makeProfile({ name: 'M', kind: 'kid', lang: 'en', course: 'adult' }, 'k2', 0).course, 'kids');
  assert.equal(makeProfile({ name: 'M', kind: 'kid', lang: 'en', romanize: true }, 'k3', 0).romanize, true, 'explicit wins');
  assert.equal(makeProfile({ name: 'M', kind: 'kid', lang: 'pa' }, 'k4', 0).helpScript, 'gurmukhi', 'a Punjabi reader gets reading help in Gurmukhi');
});

test('makeProfile: adult defaults follow "reads Devanagari"', () => {
  const a = makeProfile({ name: 'A', kind: 'adult', lang: 'en', readsDevanagari: false }, 'a', 0);
  assert.equal(a.course, 'akshara');
  assert.equal(a.romanize, true);
  assert.equal(a.dailyGoalXp, 20);
  assert.equal(makeProfile({ name: 'A', kind: 'adult', lang: 'en', readsDevanagari: true }, 'b', 0).course, 'adult');
  assert.equal(makeProfile({ name: 'A', kind: 'adult', lang: 'en', course: 'adult', dailyGoalXp: 50 }, 'c', 0).dailyGoalXp, 50);
});

test('profiles: add makes active with fresh progress; switch; delete', () => {
  const a = makeProfile({ name: 'A', kind: 'adult', lang: 'en' }, 'a', 0);
  const k = makeProfile({ name: 'K', kind: 'kid', lang: 'en' }, 'k', 0);
  let s = addProfile(newAppState(), a);
  assert.equal(s.activeId, 'a');
  assert.deepEqual(s.progress.a, newProfileProgress());
  s = addProfile(s, k);
  assert.equal(activeProfile(s)?.id, 'k');
  s = switchProfile(s, 'a');
  assert.equal(s.activeId, 'a');
  assert.equal(switchProfile(s, 'ghost'), s);
  s = deleteProfile(s, 'a');
  assert.equal(s.activeId, 'k');
  assert.equal(s.progress.a, undefined);
  s = deleteProfile(s, 'k');
  assert.equal(s.activeId, null);
  assert.equal(activeProgress(s), null);
});

test('updateActiveProfile: patches the active profile, never its id; kids stay on Kids', () => {
  let s = addProfile(newAppState(), makeProfile({ name: 'K', kind: 'kid', lang: 'en' }, 'k', 0));
  s = updateActiveProfile(s, { name: 'Kavi', id: 'other', createdAt: 99, course: 'adult', dailyGoalXp: 20 });
  const p = activeProfile(s)!;
  assert.equal(p.id, 'k');
  assert.equal(p.createdAt, 0);
  assert.equal(p.name, 'Kavi');
  assert.equal(p.course, 'kids');
  assert.equal(p.dailyGoalXp, 20);
});

test('parent PIN: 4 digits or null', () => {
  let s = setParentPin(newAppState(), '0420');
  assert.equal(s.parentPin, '0420');
  assert.equal(setParentPin(s, '12a4'), s);
  assert.equal(setParentPin(s, '12345'), s);
  s = setParentPin(s, null);
  assert.equal(s.parentPin, null);
});

test('updateActiveProgress: only the active profile; no-op without one', () => {
  const empty = newAppState();
  assert.equal(updateActiveProgress(empty, (p) => ({ ...p, xp: 5 })), empty);
  let s = addProfile(newAppState(), makeProfile({ name: 'A', kind: 'adult', lang: 'en' }, 'a', 0));
  s = addProfile(s, makeProfile({ name: 'B', kind: 'adult', lang: 'en' }, 'b', 0));
  s = updateActiveProgress(s, (p) => ({ ...p, xp: 5 }));
  assert.equal(s.progress.b.xp, 5);
  assert.equal(s.progress.a.xp, 0);
});

test('reports are kept per profile, capped', () => {
  let p = newProfileProgress();
  for (let i = 0; i < REPORTS_CAP + 5; i++) p = addReport(p, { itemId: `i${i}`, reason: 'other', at: i });
  assert.equal(p.reports.length, REPORTS_CAP);
  assert.equal(p.reports[0].itemId, 'i5');
});

test('newProfileId: unique-ish and stable format', () => {
  const ids = new Set(Array.from({ length: 50 }, () => newProfileId(1_700_000_000_000)));
  assert.ok(ids.size > 45);
  assert.match(newProfileId(1, () => 0.5), /^p-1-[0-9a-z]+$/);
});

test('addProfile can keep the active profile; updateProfileById edits any profile', () => {
  let s = addProfile(newAppState(), makeProfile({ name: 'Asha', kind: 'adult', lang: 'en' }, 'a', 1));
  s = addProfile(s, makeProfile({ name: 'Ravi', kind: 'kid', lang: 'hi' }, 'k', 2), false);
  assert.equal(s.activeId, 'a');
  assert.ok(s.progress.k);
  s = updateProfileById(s, 'k', { romanize: true, course: 'adult' });
  assert.equal(s.activeId, 'a');
  const kid = s.profiles.find((p) => p.id === 'k')!;
  assert.equal(kid.romanize, true);
  assert.equal(kid.course, 'kids'); // kids stay on the Kids course
});
