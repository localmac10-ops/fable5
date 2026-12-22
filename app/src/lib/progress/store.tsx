// App-wide learner state: profiles and their progress, persisted on the device.
// Loads from storage on mount (`ready` turns true), saves on change (debounced, and flushed
// when the app goes to the background). With cloud sync on (a sync code on this device), it
// also syncs on start, a little after each change, and when the app goes to the background. Every action is a pure function from engine.ts /
// profiles.ts applied to the current state. Render a splash until `ready`: actions taken
// before the stored state has loaded are replaced by it.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as RNAppState } from 'react-native';

import pack from '../../content/pack.json';
import type { SessionResult } from '../lesson/result.ts';
import { loadState, saveState } from '../storage.ts';
import { forget, syncOnce, SyncError, type SyncErrorKind } from '../sync/client.ts';
import { parseSyncCode } from '../sync/code.ts';
import { loadDeviceSync, makeSyncCode, saveDeviceSync, server, type DeviceSync } from '../sync/device.ts';
import { mergeStates } from '../sync/merge.ts';
import type { Pack, Unit } from '../types.ts';
import { addReport, applySession, buyFreeze as buyFreezeIn, newAppState, type SessionSummary } from './engine.ts';
import type { AppState, Profile, ProfileProgress, Report } from './model.ts';
import { serialize } from './persist.ts';
import {
  activeProfile,
  activeProgress,
  addProfile,
  deleteProfile as deleteProfileIn,
  makeProfile,
  newProfileId,
  resetProfile,
  setParentPin as setParentPinIn,
  switchProfile as switchProfileIn,
  updateActiveProfile,
  updateActiveProgress,
  updateProfileById as updateProfileByIdIn,
  type NewProfile,
} from './profiles.ts';

export type { NewProfile } from './profiles.ts';
export type { SessionSummary } from './engine.ts';

export type SyncStatus = {
  code: string | null; // null: sync is off on this device
  busy: boolean;
  lastAt: number | null; // last successful sync
  error: SyncErrorKind | null; // last attempt's error
};

export type AppApi = {
  ready: boolean; // storage loaded
  state: AppState;
  profile: Profile | null; // active profile
  progress: ProfileProgress | null; // active profile's progress
  /** Returns the new id and makes it active (unless `activate: false` and another profile is active).
   * Accepts a full Profile minus id/createdAt; kid defaults: romanize off, Kids course. */
  createProfile(p: NewProfile, opts?: { activate?: boolean }): string;
  switchProfile(id: string): void;
  updateProfile(patch: Partial<Profile>): void; // active profile
  updateProfileById(id: string, patch: Partial<Profile>): void; // any profile; active one unchanged
  deleteProfile(id: string): void;
  setParentPin(pin: string | null): void; // 4 digits, or null to clear
  recordSession(result: SessionResult): SessionSummary;
  buyFreeze(): boolean; // 50 gems → 1 freeze (max 2)
  report(itemId: string, reason: Report['reason'], note?: string): void;
  resetProgress(): void; // active profile only
  sync: SyncStatus;
  startSync(): Promise<boolean>; // new cloud copy under a new code
  joinSync(code: string): Promise<boolean>; // use the cloud copy of another device's code
  syncNow(): Promise<boolean>;
  stopSync(deleteCloud: boolean): Promise<boolean>; // false: the cloud copy could not be deleted
};

const SAVE_DELAY_MS = 400;
const SYNC_DELAY_MS = 15_000;
const DEFAULT_UNITS = (pack as Pack).units;
const EMPTY_SUMMARY: SessionSummary = {
  xp: 0,
  gems: 0,
  streak: 0,
  streakExtended: false,
  goalReached: false,
  questsDone: [],
  badgesEarned: [],
};

const Ctx = createContext<AppApi | null>(null);

export function AppProvider({ children, units = DEFAULT_UNITS }: { children: ReactNode; units?: Unit[] }) {
  const [state, setState] = useState<AppState>(newAppState);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state); // always the latest state, so actions are synchronous
  const savedRef = useRef<AppState | null>(null); // last state loaded or handed to storage
  const readyRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unitsRef = useRef(units);
  unitsRef.current = units;
  const [sync, setSync] = useState<SyncStatus>({ code: null, busy: false, lastAt: null, error: null });
  const deviceRef = useRef<DeviceSync>({ code: null, lastAt: null });
  const syncedRef = useRef<AppState | null>(null); // last state known to match the cloud copy
  const syncQueue = useRef<Promise<unknown>>(Promise.resolve()); // sync operations run one at a time
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commit = useCallback((next: AppState) => {
    if (next === stateRef.current) return;
    stateRef.current = next;
    setState(next);
  }, []);

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    // Never write before the stored state has loaded: that would overwrite it with a blank one.
    if (!readyRef.current || stateRef.current === savedRef.current) return;
    savedRef.current = stateRef.current;
    void saveState(stateRef.current);
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([loadState().catch(() => newAppState()), loadDeviceSync()]) // neither rejects; belt and braces
      .then(([loaded, device]) => {
        if (!alive) return;
        savedRef.current = loaded;
        stateRef.current = loaded;
        readyRef.current = true;
        deviceRef.current = device;
        setState(loaded);
        setReady(true);
        setSync((s) => ({ ...s, code: device.code, lastAt: device.lastAt }));
        if (device.code) void runSync(device.code);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || state === savedRef.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  }, [state, ready, flush]);

  /** Queue one sync round; resolves true on success. Never rejects. `auto`: only while `code`
   * is still this device's code; `create`: a new code (makes the cloud copy); `join`: a code typed in. */
  const runSync = useCallback(
    (code: string, mode: 'auto' | 'create' | 'join' = 'auto'): Promise<boolean> => {
      const run = async () => {
        if (!readyRef.current) return false;
        if (mode === 'auto' && deviceRef.current.code !== code) return false; // stopped while queued
        setSync((s) => ({ ...s, busy: true }));
        const before = stateRef.current;
        try {
          const out = await syncOnce(server, code, before, { create: mode === 'create' });
          const now = stateRef.current;
          let next: AppState;
          if (now !== before) next = mergeStates(now, out.state); // changed meanwhile: pushed next round
          else next = serialize(out.state) === serialize(before) ? before : out.state;
          commit(next);
          if (now === before) syncedRef.current = next;
          deviceRef.current = { code, lastAt: Date.now() };
          void saveDeviceSync(deviceRef.current);
          setSync({ code, busy: false, lastAt: deviceRef.current.lastAt, error: null });
          return true;
        } catch (e) {
          setSync((s) => ({ ...s, busy: false, error: e instanceof SyncError ? e.kind : 'server' }));
          return false;
        }
      };
      const p = syncQueue.current.then(run);
      syncQueue.current = p.catch(() => undefined);
      return p.catch(() => false);
    },
    [commit],
  );

  // Sync a little after local changes (not after adopting a synced state).
  useEffect(() => {
    const code = sync.code;
    if (!ready || !code || state === syncedRef.current) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => void runSync(code), SYNC_DELAY_MS);
    return () => {
      if (syncTimer.current) clearTimeout(syncTimer.current);
    };
  }, [state, ready, sync.code, runSync]);

  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (s) => {
      if (s !== 'active') {
        flush();
        if (deviceRef.current.code && stateRef.current !== syncedRef.current) void runSync(deviceRef.current.code);
      }
    });
    return () => {
      sub.remove();
      flush();
    };
  }, [flush]);

  const createProfile = useCallback(
    (input: NewProfile, opts?: { activate?: boolean }) => {
      const now = Date.now();
      const profile = makeProfile(input, newProfileId(now), now);
      commit(addProfile(stateRef.current, profile, opts?.activate ?? true));
      return profile.id;
    },
    [commit],
  );

  const switchProfile = useCallback((id: string) => commit(switchProfileIn(stateRef.current, id)), [commit]);
  const updateProfile = useCallback((patch: Partial<Profile>) => commit(updateActiveProfile(stateRef.current, patch)), [commit]);
  const updateProfileById = useCallback(
    (id: string, patch: Partial<Profile>) => commit(updateProfileByIdIn(stateRef.current, id, patch)),
    [commit],
  );
  const deleteProfile = useCallback((id: string) => commit(deleteProfileIn(stateRef.current, id)), [commit]);
  const setParentPin = useCallback((pin: string | null) => commit(setParentPinIn(stateRef.current, pin)), [commit]);

  const recordSession = useCallback(
    (result: SessionResult) => {
      let summary: SessionSummary | null = null;
      commit(
        updateActiveProgress(stateRef.current, (p, profile) => {
          const out = applySession(p, profile, result, unitsRef.current, new Date());
          summary = out.summary;
          return out.progress;
        }),
      );
      if (!summary) console.warn('recordSession: no active profile');
      return summary ?? EMPTY_SUMMARY;
    },
    [commit],
  );

  const buyFreeze = useCallback(() => {
    let ok = false;
    commit(
      updateActiveProgress(stateRef.current, (p) => {
        const out = buyFreezeIn(p);
        ok = out.ok;
        return out.progress;
      }),
    );
    return ok;
  }, [commit]);

  const report = useCallback(
    (itemId: string, reason: Report['reason'], note?: string) =>
      commit(
        updateActiveProgress(stateRef.current, (p) =>
          addReport(p, note ? { itemId, reason, note, at: Date.now() } : { itemId, reason, at: Date.now() }),
        ),
      ),
    [commit],
  );

  const resetProgress = useCallback(() => {
    const s = stateRef.current;
    if (s.activeId) commit(resetProfile(s, s.activeId, newProfileId(Date.now())));
  }, [commit]);

  const startSync = useCallback(() => runSync(makeSyncCode(), 'create'), [runSync]);
  const joinSync = useCallback(
    (input: string) => {
      const code = parseSyncCode(input);
      if (!code) {
        setSync((s) => ({ ...s, error: 'not_found' }));
        return Promise.resolve(false);
      }
      return runSync(code, 'join');
    },
    [runSync],
  );
  const syncNow = useCallback(
    () => (deviceRef.current.code ? runSync(deviceRef.current.code) : Promise.resolve(false)),
    [runSync],
  );
  const stopSync = useCallback((deleteCloud: boolean) => {
    const run = async () => {
      const code = deviceRef.current.code;
      if (code && deleteCloud) {
        setSync((s) => ({ ...s, busy: true }));
        try {
          await forget(server, code);
        } catch (e) {
          setSync((s) => ({ ...s, busy: false, error: e instanceof SyncError ? e.kind : 'server' }));
          return false;
        }
      }
      deviceRef.current = { code: null, lastAt: null };
      syncedRef.current = null;
      void saveDeviceSync(deviceRef.current);
      setSync({ code: null, busy: false, lastAt: null, error: null });
      return true;
    };
    const p = syncQueue.current.then(run);
    syncQueue.current = p.catch(() => undefined);
    return p.catch(() => false);
  }, []);

  const value = useMemo<AppApi>(
    () => ({
      ready,
      state,
      profile: activeProfile(state),
      progress: activeProgress(state),
      createProfile,
      switchProfile,
      updateProfile,
      updateProfileById,
      deleteProfile,
      setParentPin,
      recordSession,
      buyFreeze,
      report,
      resetProgress,
      sync,
      startSync,
      joinSync,
      syncNow,
      stopSync,
    }),
    [
      ready,
      state,
      createProfile,
      switchProfile,
      updateProfile,
      updateProfileById,
      deleteProfile,
      setParentPin,
      recordSession,
      buyFreeze,
      report,
      resetProgress,
      sync,
      startSync,
      joinSync,
      syncNow,
      stopSync,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppApi {
  const api = useContext(Ctx);
  if (!api) throw new Error('useApp must be used inside <AppProvider>');
  return api;
}
