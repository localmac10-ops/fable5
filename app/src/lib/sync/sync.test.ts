/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { applySession, newAppState } from '../progress/engine.ts';
import type { AppState } from '../progress/model.ts';
import { addProfile, deleteProfile, makeProfile, resetProfile, updateActiveProfile } from '../progress/profiles.ts';
import { adult, at, kid, ok, session, synthetic } from '../progress/testkit.ts';
import { forget, syncOnce, SyncError, type Fetch, type SyncServer } from './client.ts';
import { formatSyncCode, newSyncCode, parseSyncCode } from './code.ts';
import { mergeStates } from './merge.ts';

const CODE = 'ABCDEFGHJKMNPQRSTVWX';

function played(s: AppState, id: string, unit: string, day: number): AppState {
  const profile = s.profiles.find((p) => p.id === id)!;
  const r = applySession(s.progress[id], profile, session({ kind: 'level', unit, level: 0, outcomes: [ok(`${unit}-x`)] }, at(2026, 10, day)), synthetic, at(2026, 10, day));
  return { ...s, progress: { ...s.progress, [id]: r.progress } };
}

/** In-memory stand-in for the sync_* Postgres functions, with the same replies. */
function fakeServer(): SyncServer & { vaults: Map<string, { rev: number; data: unknown }>; before?: () => void } {
  const vaults = new Map<string, { rev: number; data: unknown }>();
  const server = {
    url: 'https://sync.test',
    key: 'k',
    vaults,
    before: undefined as undefined | (() => void),
    fetch: (async (url, init) => {
      const fn = url.split('/').pop();
      const a = JSON.parse(init.body);
      const v = vaults.get(a.p_code);
      let out: unknown;
      if (fn === 'sync_pull') out = v ? { rev: v.rev, data: JSON.parse(JSON.stringify(v.data)) } : null;
      else if (fn === 'sync_forget') out = vaults.delete(a.p_code);
      else {
        server.before?.();
        const cur = vaults.get(a.p_code);
        if (!cur) {
          if (a.p_base_rev !== 0) out = { ok: false, rev: 0 };
          else (vaults.set(a.p_code, { rev: 1, data: a.p_data }), (out = { ok: true, rev: 1 }));
        } else if (cur.rev !== a.p_base_rev) out = { ok: false, rev: cur.rev };
        else (vaults.set(a.p_code, { rev: cur.rev + 1, data: a.p_data }), (out = { ok: true, rev: cur.rev + 1 }));
      }
      return { ok: true, status: 200, json: async () => out };
    }) as Fetch,
  };
  return server;
}

test('sync code: random bytes → 20 chars; typing is forgiving', () => {
  const code = newSyncCode(new Uint8Array(20).map((_, i) => i * 13));
  assert.match(code, /^[0-9A-HJKMNP-TV-Z]{20}$/);
  assert.equal(parseSyncCode(formatSyncCode(code).toLowerCase()), code);
  assert.equal(parseSyncCode('abcd efgh-jkmn pqrs tvwx'), CODE);
  assert.equal(parseSyncCode('O0IL 0000 0000 0000 0000'), '00110000000000000000');
  assert.equal(parseSyncCode('ABCD'), null);
  assert.equal(parseSyncCode('ABCDEFGHJKMNPQRSTVWU'), null, 'U is not in the alphabet');
  assert.throws(() => newSyncCode(new Uint8Array(5)));
});

test('merge: progress from both devices is kept', () => {
  let base = addProfile(newAppState(), adult);
  base = addProfile(base, kid, false);
  const phone = played(base, adult.id, 'u1', 20);
  const laptop = played(base, adult.id, 'u2', 21);
  const m = mergeStates(phone, laptop);
  const p = m.progress[adult.id];
  assert.equal(p.units.u1.levelsDone, 1);
  assert.equal(p.units.u2.levelsDone, 1);
  assert.ok(p.cards['lex:u1-x'] && p.cards['lex:u2-x']);
  assert.equal(p.streak.lastDay, laptop.progress[adult.id].streak.lastDay, 'the later streak wins');
  assert.equal(Object.keys(p.xpByDay).length, 2);
  assert.deepEqual(mergeStates(m, m), m, 'merging with itself changes nothing');
});

test('merge: profiles are united, deletions stick, local settings win', () => {
  const base = addProfile(newAppState(), adult);
  const phone = updateActiveProfile(addProfile(base, kid, false), { lang: 'hi' });
  const laptop = addProfile(base, makeProfile({ name: 'Mira', kind: 'adult', lang: 'en' }, 'p-mira', 2), false);
  const m = mergeStates(phone, laptop);
  assert.deepEqual(m.profiles.map((p) => p.id), [adult.id, kid.id, 'p-mira']);
  assert.equal(m.profiles[0].lang, 'hi');
  assert.equal(m.activeId, adult.id);

  const laptop2 = deleteProfile(mergeStates(laptop, m), kid.id);
  const m2 = mergeStates(m, laptop2);
  assert.ok(!m2.profiles.some((p) => p.id === kid.id), 'a profile deleted on one device stays deleted');
  assert.ok(!(kid.id in m2.progress));
  assert.deepEqual(m2.deletedIds, [kid.id]);
});

test('merge: a reset profile does not get its old progress back', () => {
  const base = played(addProfile(newAppState(), adult), adult.id, 'u1', 20);
  const reset = resetProfile(base, adult.id, 'p-adult-2');
  assert.equal(reset.activeId, 'p-adult-2');
  assert.equal(reset.profiles[0].name, adult.name);
  const m = mergeStates(reset, base);
  assert.deepEqual(m.profiles.map((p) => p.id), ['p-adult-2']);
  assert.equal(m.progress['p-adult-2'].xp, 0);
  assert.deepEqual(mergeStates(base, reset).profiles.map((p) => p.id), ['p-adult-2'], 'from the other side too');
});

test('syncOnce: create, join from a second device, both end up with the union', async () => {
  const server = fakeServer();
  const phone = played(addProfile(newAppState(), adult), adult.id, 'u1', 20);
  const first = await syncOnce(server, CODE, phone, { create: true });
  assert.equal(first.rev, 1);

  const laptop = played(addProfile(newAppState(), makeProfile({ name: 'Mira', kind: 'adult', lang: 'en' }, 'p-mira', 2)), 'p-mira', 'u2', 21);
  const joined = await syncOnce(server, CODE, laptop);
  assert.equal(joined.rev, 2);
  assert.deepEqual(joined.state.profiles.map((p) => p.id).sort(), [adult.id, 'p-mira'].sort());
  assert.equal(joined.state.activeId, 'p-mira', 'this device keeps its own active profile');

  const back = await syncOnce(server, CODE, first.state);
  assert.equal(back.state.progress['p-mira'].units.u2.levelsDone, 1);
});

test('syncOnce: a wrong code is not found; a push race is retried', async () => {
  const server = fakeServer();
  await assert.rejects(syncOnce(server, CODE, newAppState()), (e) => e instanceof SyncError && e.kind === 'not_found');

  await syncOnce(server, CODE, addProfile(newAppState(), adult), { create: true });
  let raced = false;
  server.before = () => {
    if (raced) return;
    raced = true; // another device pushes between our pull and our push
    const v = server.vaults.get(CODE)!;
    server.vaults.set(CODE, { rev: v.rev + 1, data: addProfile(v.data as AppState, kid, false) });
  };
  const out = await syncOnce(server, CODE, addProfile(newAppState(), adult));
  assert.equal(out.rev, 3);
  assert.ok(out.state.profiles.some((p) => p.id === kid.id), 'the racing change was merged, not overwritten');

  assert.equal(await forget(server, CODE), true);
  assert.equal(server.vaults.size, 0);
});

test('syncOnce: network and server failures are SyncErrors', async () => {
  const down: SyncServer = { url: 'x', key: 'k', fetch: async () => Promise.reject(new Error('offline')) };
  await assert.rejects(syncOnce(down, CODE, newAppState(), { create: true }), (e) => e instanceof SyncError && e.kind === 'network');
  const broken: SyncServer = { url: 'x', key: 'k', fetch: async () => ({ ok: false, status: 500, json: async () => null }) };
  await assert.rejects(syncOnce(broken, CODE, newAppState(), { create: true }), (e) => e instanceof SyncError && e.kind === 'server');
});
