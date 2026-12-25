// Pure AppState transitions for profiles, the parent PIN and per-profile progress.
// store.tsx wraps these; they are unit-tested without React.

import { helpFor } from '../translit.ts';
import { newProfileProgress } from './engine.ts';
import type { AppState, Profile, ProfileProgress } from './model.ts';

/** What onboarding must provide; the rest has defaults (kids: romanize off, Kids course). */
export type NewProfile = Pick<Profile, 'name' | 'kind' | 'lang'> &
  Partial<Pick<Profile, 'avatar' | 'romanize' | 'helpScript' | 'readsDevanagari' | 'course' | 'dailyGoalXp'>>;

export const DAILY_GOALS = [10, 20, 30, 50] as const;

export function makeProfile(input: NewProfile, id: string, createdAt: number): Profile {
  const kid = input.kind === 'kid';
  const readsDevanagari = input.readsDevanagari ?? false;
  return {
    id,
    name: input.name.trim(),
    kind: input.kind,
    avatar: input.avatar ?? (kid ? '🐘' : '🦜'),
    lang: input.lang,
    romanize: input.romanize ?? !kid,
    helpScript: input.helpScript ?? helpFor(input.lang),
    readsDevanagari,
    // Kid profiles are Kids World only.
    course: kid ? 'kids' : (input.course ?? (readsDevanagari ? 'adult' : 'akshara')),
    dailyGoalXp: input.dailyGoalXp ?? (kid ? 10 : 20),
    createdAt,
  };
}

export function newProfileId(now: number, random: () => number = Math.random): string {
  return `p-${now.toString(36)}-${Math.floor(random() * 36 ** 6).toString(36)}`;
}

/** Add a profile with fresh progress and make it active. */
export function addProfile(s: AppState, profile: Profile, activate = true): AppState {
  return {
    ...s,
    profiles: [...s.profiles.filter((p) => p.id !== profile.id), profile],
    activeId: activate || !s.activeId ? profile.id : s.activeId,
    progress: { ...s.progress, [profile.id]: newProfileProgress() },
  };
}

export function switchProfile(s: AppState, id: string): AppState {
  return s.profiles.some((p) => p.id === id) && s.activeId !== id ? { ...s, activeId: id } : s;
}

/** Patch the active profile (id and createdAt cannot change; kid profiles stay on the Kids course). */
export function updateActiveProfile(s: AppState, patch: Partial<Profile>): AppState {
  return s.activeId ? updateProfileById(s, s.activeId, patch) : s;
}

/** Patch any profile; the active profile does not change. */
export function updateProfileById(s: AppState, id: string, patch: Partial<Profile>): AppState {
  const { id: _id, createdAt: _c, ...rest } = patch;
  return {
    ...s,
    profiles: s.profiles.map((p) => {
      if (p.id !== id) return p;
      const next = { ...p, ...rest };
      if (next.kind === 'kid') next.course = 'kids';
      return next;
    }),
  };
}

export function deleteProfile(s: AppState, id: string): AppState {
  if (!s.profiles.some((p) => p.id === id)) return s;
  const profiles = s.profiles.filter((p) => p.id !== id);
  const { [id]: _gone, ...progress } = s.progress;
  const activeId = s.activeId === id ? (profiles[0]?.id ?? null) : s.activeId;
  return { ...s, profiles, progress, activeId, deletedIds: [...s.deletedIds, id] };
}

/**
 * Start a profile over: same settings, fresh progress, under a new id. The old id is recorded
 * as deleted, so cloud sync drops its old progress instead of merging it back.
 */
export function resetProfile(s: AppState, id: string, newId: string): AppState {
  const old = s.profiles.find((p) => p.id === id);
  if (!old) return s;
  const { [id]: _gone, ...progress } = s.progress;
  return {
    ...s,
    profiles: s.profiles.map((p) => (p.id === id ? { ...p, id: newId } : p)),
    progress: { ...progress, [newId]: newProfileProgress() },
    activeId: s.activeId === id ? newId : s.activeId,
    deletedIds: [...s.deletedIds, id],
  };
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/** Set (4 digits) or clear (null) the parent PIN. An invalid PIN leaves the state unchanged. */
export function setParentPin(s: AppState, pin: string | null): AppState {
  if (pin !== null && !isValidPin(pin)) return s;
  return { ...s, parentPin: pin };
}

export function activeProfile(s: AppState): Profile | null {
  return s.profiles.find((p) => p.id === s.activeId) ?? null;
}

export function activeProgress(s: AppState): ProfileProgress | null {
  if (!s.activeId || !activeProfile(s)) return null;
  return s.progress[s.activeId] ?? newProfileProgress();
}

/** Replace the active profile's progress via `fn`. No-op without an active profile. */
export function updateActiveProgress(s: AppState, fn: (p: ProfileProgress, profile: Profile) => ProfileProgress): AppState {
  const profile = activeProfile(s);
  if (!profile) return s;
  const prev = s.progress[profile.id] ?? newProfileProgress();
  const next = fn(prev, profile);
  return next === prev ? s : { ...s, progress: { ...s.progress, [profile.id]: next } };
}
