// Navigation helpers shared by the learner screens.

import { router } from 'expo-router';

import type { SessionKind } from '@/lib/lesson';
import type { Course } from '@/lib/types';

export type SessionParams = { kind: SessionKind; unit?: string; level?: number; course?: Course; section?: number };

/** Opens /session, the one route where every session runs (see src/app/session.tsx). */
export function openSession(p: SessionParams) {
  const params: Record<string, string> = { kind: p.kind };
  if (p.unit) params.unit = p.unit;
  if (p.level !== undefined) params.level = String(p.level);
  if (p.course) params.course = p.course;
  if (p.section !== undefined) params.section = String(p.section);
  router.push({ pathname: '/session', params });
}

/** Back to the previous screen, or to `fallback` when there is none (e.g. after a web reload). */
export function goBack(fallback: string) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
