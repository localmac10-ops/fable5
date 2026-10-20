/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { applySession, newAppState, newProfileProgress } from './engine.ts';
import type { AppState } from './model.ts';
import { createPersistence, deserialize, parseState, serialize, STORAGE_KEY, type KeyValueBackend } from './persist.ts';
import { addProfile, makeProfile } from './profiles.ts';
import { adult, at, kid, ok, session, synthetic, wrong } from './testkit.ts';

function sampleState(): AppState {
  let s = addProfile(newAppState(), adult);
  s = addProfile(s, kid);
  let p = s.progress[adult.id];
  p = applySession(p, adult, session({ kind: 'level', unit: 'u1', level: 0, outcomes: [ok('a'), wrong('b')] }), synthetic, at(2026, 10, 20)).progress;
  p = applySession(p, adult, session({ kind: 'review', outcomes: [ok('b')] }), synthetic, at(2026, 10, 21)).progress;
  p = { ...p, reports: [{ itemId: 'a', reason: 'translation', note: 'typo', at: 5 }] };
  return { ...s, activeId: adult.id, progress: { ...s.progress, [adult.id]: p }, parentPin: '1234' };
}

test('persist: serialize → deserialize round-trips', () => {
  const s = sampleState();
  assert.deepEqual(deserialize(serialize(s)), s);
  assert.equal(s.progress[adult.id].cards['lex:a'].reps, 1, 'sample has FSRS cards');
});

test('persist: missing data starts fresh', () => {
  assert.deepEqual(deserialize(null), newAppState());
  assert.deepEqual(deserialize(undefined), newAppState());
  assert.deepEqual(deserialize(''), newAppState());
});

test('persist: corrupt or unknown data starts fresh', () => {
  for (const raw of ['{not json', 'null', '42', '[]', '"x"', JSON.stringify({ version: 2, profiles: [] }), JSON.stringify({ profiles: [] })]) {
    assert.equal(parseState(raw), null, raw);
    assert.deepEqual(deserialize(raw), newAppState(), raw);
  }
});

test('persist: malformed fields fall back to defaults, keeping the rest', () => {
  const good = sampleState();
  const raw = JSON.parse(serialize(good));
  raw.activeId = 'ghost';
  raw.parentPin = '12';
  raw.profiles.push({ name: 'no id' }, { ...raw.profiles[0] }); // invalid + duplicate
  raw.profiles[1].course = 'adult'; // a kid on the adult course
  const p = raw.progress[adult.id];
  p.xp = 'lots';
  p.gems = -4;
  p.cards['lex:bad'] = { due: 'tomorrow' };
  p.xpByDay['not-a-day'] = 5;
  p.streak.freezes = 9;
  p.streak.lastDay = 'yesterday';
  p.mistakes = [...Array.from({ length: 150 }, (_, i) => `m${i}`), 7];
  p.units.u9 = 'done';
  p.quests.list.push({ nope: true });
  delete p.reports;
  delete raw.progress[kid.id];

  const s = deserialize(JSON.stringify(raw));
  assert.deepEqual(s.profiles.map((x) => x.id), [adult.id, kid.id]);
  assert.equal(s.profiles[1].course, 'kids');
  assert.equal(s.activeId, adult.id, 'unknown active id → first profile');
  assert.equal(s.parentPin, null);
  const q = s.progress[adult.id];
  const g = good.progress[adult.id];
  assert.equal(q.xp, 0);
  assert.equal(q.gems, 0);
  assert.deepEqual(q.cards, g.cards, 'bad card dropped, good ones kept');
  assert.deepEqual(q.xpByDay, g.xpByDay);
  assert.equal(q.streak.freezes, 2);
  assert.equal(q.streak.lastDay, null);
  assert.equal(q.streak.current, g.streak.current);
  assert.equal(q.mistakes.length, 100);
  assert.equal(q.mistakes.at(-1), 'm149');
  assert.deepEqual(q.units, g.units);
  assert.deepEqual(q.quests.list, g.quests.list);
  assert.deepEqual(q.reports, []);
  assert.deepEqual(s.progress[kid.id], newProfileProgress(), 'missing progress → fresh');
});

function memoryBackend(init: Record<string, string> = {}) {
  const data = { ...init };
  const backend: KeyValueBackend = {
    async getItem(k) {
      return data[k] ?? null;
    },
    async setItem(k, v) {
      data[k] = v;
    },
    async removeItem(k) {
      delete data[k];
    },
  };
  return { data, backend };
}

const failing: KeyValueBackend = {
  async getItem() {
    throw new Error('disk on fire');
  },
  async setItem() {
    throw new Error('quota');
  },
  async removeItem() {
    throw new Error('nope');
  },
};

test('storage: save then load through a backend, under shuka:v1', async () => {
  const { data, backend } = memoryBackend();
  const store = createPersistence(backend);
  assert.equal(STORAGE_KEY, 'shuka:v1');
  assert.deepEqual(await store.load(), newAppState());
  const s = sampleState();
  assert.equal(await store.save(s), true);
  assert.ok(data[STORAGE_KEY]);
  assert.deepEqual(await createPersistence(backend).load(), s);
  await store.clear();
  assert.equal(data[STORAGE_KEY], undefined);
});

test('storage: corrupt stored data starts fresh and keeps a copy', async () => {
  const { data, backend } = memoryBackend({ [STORAGE_KEY]: '{"version":1,"profiles":[' });
  const s = await createPersistence(backend).load();
  assert.deepEqual(s, newAppState());
  assert.equal(data[`${STORAGE_KEY}:corrupt`], '{"version":1,"profiles":[');
});

test('storage: backend errors never throw; state is kept in memory', async () => {
  const store = createPersistence(failing);
  assert.deepEqual(await store.load(), newAppState());
  const s = sampleState();
  assert.equal(await store.save(s), false);
  assert.deepEqual(await store.load(), s, 'falls back to the in-memory copy');
  await store.clear();
  const none = createPersistence(null);
  assert.equal(await none.save(s), false);
  assert.deepEqual(await none.load(), s);
});

test('profiles survive a round-trip with their defaults', () => {
  const p = makeProfile({ name: ' Mira ', kind: 'kid', lang: 'hi' }, 'k1', 7);
  const s = addProfile(newAppState(), p);
  assert.deepEqual(deserialize(serialize(s)), s);
});

test('storage: when reading fails, saves never overwrite the unread stored state', async () => {
  const { data, backend } = memoryBackend({ [STORAGE_KEY]: serialize(sampleState()) });
  const original = data[STORAGE_KEY];
  let fail = true;
  const flaky: KeyValueBackend = {
    getItem: async (k) => {
      if (fail) throw new Error('busy');
      return backend.getItem(k);
    },
    setItem: (k, v) => backend.setItem(k, v),
  };
  const store = createPersistence(flaky);
  assert.deepEqual(await store.load(), newAppState(), 'starts fresh in memory');
  const fresh = addProfile(newAppState(), makeProfile({ name: 'New', kind: 'adult', lang: 'en' }, 'p-new', 1));
  assert.equal(await store.save(fresh), false, 'not written to the main key');
  assert.equal(data[STORAGE_KEY], original, 'the real history is kept');
  assert.equal(data[`${STORAGE_KEY}:unsaved`], serialize(fresh), 'this session is kept aside');
  // Once a read succeeds, saving works normally again.
  fail = false;
  assert.deepEqual(await store.load(), sampleState());
  assert.equal(await store.save(fresh), true);
  assert.equal(data[STORAGE_KEY], serialize(fresh));
});

test('persist: cards with an unknown FSRS state or negative counts are dropped', () => {
  const s = sampleState();
  const p = s.progress[adult.id];
  const [kc, card] = Object.entries(p.cards)[0];
  const raw = JSON.parse(serialize(s));
  raw.progress[adult.id].cards = {
    [kc]: card,
    'lex:bad-state': { ...card, state: 9 },
    'lex:neg-reps': { ...card, reps: -1 },
    'lex:neg-lapses': { ...card, lapses: -2 },
  };
  const back = parseState(JSON.stringify(raw))!;
  assert.deepEqual(Object.keys(back.progress[adult.id].cards), [kc]);
});
