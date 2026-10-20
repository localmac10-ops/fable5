// App-wide learner state: profiles and their progress, persisted on the device.
// Loads from storage on mount (`ready` turns true), saves on change (debounced, and flushed
// when the app goes to the background). Every action is a pure function from engine.ts /
// profiles.ts applied to the current state. Render a splash until `ready`: actions taken
// before the stored state has loaded are replaced by it.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as RNAppState } from 'react-native';

import pack from '../../content/pack.json';
import type { SessionResult } from '../lesson/result.ts';
import { loadState, saveState } from '../storage.ts';
import type { Pack, Unit } from '../types.ts';
import { addReport, applySession, buyFreeze as buyFreezeIn, newAppState, newProfileProgress, type SessionSummary } from './engine.ts';
import type { AppState, Profile, ProfileProgress, Report } from './model.ts';
import {
  activeProfile,
  activeProgress,
  addProfile,
  deleteProfile as deleteProfileIn,
  makeProfile,
  newProfileId,
  setParentPin as setParentPinIn,
  switchProfile as switchProfileIn,
  updateActiveProfile,
  updateActiveProgress,
  updateProfileById as updateProfileByIdIn,
  type NewProfile,
} from './profiles.ts';

export type { NewProfile } from './profiles.ts';
export type { SessionSummary } from './engine.ts';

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
};

const SAVE_DELAY_MS = 400;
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
    loadState()
      .catch(() => newAppState()) // loadState never rejects; belt and braces so `ready` always turns true
      .then((loaded) => {
        if (!alive) return;
        savedRef.current = loaded;
        stateRef.current = loaded;
        readyRef.current = true;
        setState(loaded);
        setReady(true);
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

  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (s) => {
      if (s !== 'active') flush();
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

  const resetProgress = useCallback(() => commit(updateActiveProgress(stateRef.current, () => newProfileProgress())), [commit]);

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
    }),
    [ready, state, createProfile, switchProfile, updateProfile, updateProfileById, deleteProfile, setParentPin, recordSession, buyFreeze, report, resetProgress],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppApi {
  const api = useContext(Ctx);
  if (!api) throw new Error('useApp must be used inside <AppProvider>');
  return api;
}
