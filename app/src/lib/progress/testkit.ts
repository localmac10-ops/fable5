// Shared fixtures for the progress engine tests (not a test file itself).

import pack from '../../content/pack.json' with { type: 'json' };
import type { Outcome, SessionResult } from '../lesson/result.ts';
import { LANGS } from '../langs.ts';
import type { Item, Localized, Pack, Unit } from '../types.ts';
import type { Profile } from './model.ts';

export const packUnits = (pack as Pack).units;

/** Local time on a given calendar date. */
export const at = (y: number, m: number, d: number, h = 10, min = 0) => new Date(y, m - 1, d, h, min);

export const adult: Profile = {
  id: 'p-adult',
  name: 'Asha',
  kind: 'adult',
  avatar: '🦜',
  lang: 'en',
  romanize: true,
  helpScript: 'iast',
  readsDevanagari: true,
  course: 'adult',
  dailyGoalXp: 20,
  createdAt: 0,
};

export const kid: Profile = { ...adult, id: 'p-kid', name: 'Ravi', kind: 'kid', romanize: false, course: 'kids', dailyGoalXp: 10 };

export const ok = (itemId: string, kcs: string[] = [`lex:${itemId}`]): Outcome => ({ itemId, kcs, correct: true, firstTry: true });
export const hard = (itemId: string, kcs: string[] = [`lex:${itemId}`]): Outcome => ({ itemId, kcs, correct: true, firstTry: false });
export const wrong = (itemId: string, kcs: string[] = [`lex:${itemId}`]): Outcome => ({ itemId, kcs, correct: false, firstTry: false });

export function session(partial: Partial<SessionResult> & Pick<SessionResult, 'kind'>, now = at(2026, 10, 20)): SessionResult {
  return {
    course: 'adult',
    outcomes: [ok('a'), ok('b')],
    startedAt: now.getTime() - 120_000,
    finishedAt: now.getTime(),
    passed: true,
    ...partial,
  };
}

/** The same text in every language. */
export const inAll = (s: string) => Object.fromEntries(LANGS.map((l) => [l, s])) as Localized;

function letter(id: string): Item {
  return { id, type: 'letter', letter: id, iast: id, ...inAll(id), source: 't', status: 'approved' };
}

/** A synthetic unit with `n` letter items (ITEMS_PER_LEVEL = 8 → ceil(n/8) levels). */
export function unit(id: string, course: Unit['course'], section: number, order: number, n = 16): Unit {
  const t = inAll(id);
  return {
    unit: id,
    course,
    section,
    order,
    title: t,
    goal: t,
    tip: t,
    items: Array.from({ length: n }, (_, i) => letter(`${id}-${i}`)),
  };
}

/** Synthetic adult course: section 1 = u1..u3, section 2 = u4, u5; plus akshara a1, a2. */
export const synthetic: Unit[] = [
  unit('u2', 'adult', 1, 2),
  unit('u1', 'adult', 1, 1),
  unit('u3', 'adult', 1, 3, 8),
  unit('u4', 'adult', 2, 1),
  unit('u5', 'adult', 2, 2),
  unit('a1', 'akshara', 1, 1, 8),
  unit('a2', 'akshara', 1, 2, 8),
  unit('adult-u08', 'adult', 3, 1, 8),
];
