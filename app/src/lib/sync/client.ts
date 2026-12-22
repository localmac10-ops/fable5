// Talks to the sync server (three Postgres functions behind Supabase's REST API) and runs one
// sync round: pull the cloud copy, merge it with this device's state, push the result.

import type { AppState } from '../progress/model.ts';
import { normalizeState } from '../progress/persist.ts';
import { mergeStates } from './merge.ts';

export type Fetch = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;

export type SyncServer = { url: string; key: string; fetch: Fetch };

export type SyncErrorKind = 'network' | 'server' | 'not_found' | 'conflict';

export class SyncError extends Error {
  kind: SyncErrorKind;
  constructor(kind: SyncErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

async function rpc(server: SyncServer, fn: string, args: Record<string, unknown>): Promise<unknown> {
  let res;
  try {
    res = await server.fetch(`${server.url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: server.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
  } catch (e) {
    throw new SyncError('network', String(e));
  }
  if (!res.ok) throw new SyncError('server', `${fn}: HTTP ${res.status}`);
  return res.json();
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** The cloud copy, or null when no vault has this code. */
export async function pull(server: SyncServer, code: string): Promise<{ rev: number; state: AppState | null } | null> {
  const r = await rpc(server, 'sync_pull', { p_code: code });
  if (!isObj(r) || typeof r.rev !== 'number') return null;
  return { rev: r.rev, state: normalizeState(r.data) };
}

export async function push(server: SyncServer, code: string, state: AppState, baseRev: number): Promise<{ ok: boolean; rev: number }> {
  const r = await rpc(server, 'sync_push', { p_code: code, p_data: state, p_base_rev: baseRev });
  if (!isObj(r) || typeof r.ok !== 'boolean' || typeof r.rev !== 'number') throw new SyncError('server', 'sync_push: bad reply');
  return { ok: r.ok, rev: r.rev };
}

export async function forget(server: SyncServer, code: string): Promise<boolean> {
  return (await rpc(server, 'sync_forget', { p_code: code })) === true;
}

/**
 * One sync round. `create`: make the vault if it does not exist (a new code); otherwise a
 * missing vault is an error (a mistyped code, or deleted from another device).
 * Returns the merged state, to be adopted locally, and the vault's new revision.
 */
export async function syncOnce(
  server: SyncServer,
  code: string,
  local: AppState,
  opts: { create?: boolean } = {},
): Promise<{ state: AppState; rev: number }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const remote = await pull(server, code);
    if (!remote && !opts.create) throw new SyncError('not_found', 'no cloud copy has this code');
    // An unreadable cloud copy (e.g. written by a newer app version) is left alone.
    if (remote && !remote.state) throw new SyncError('server', 'cloud copy is from a newer version of Shuka');
    const merged = remote?.state ? mergeStates(local, remote.state) : local;
    const out = await push(server, code, merged, remote?.rev ?? 0);
    if (out.ok) return { state: merged, rev: out.rev };
  }
  throw new SyncError('conflict', 'another device kept syncing at the same time; try again');
}
