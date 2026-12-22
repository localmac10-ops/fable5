// Content-pack helpers for the learner screens: units, started units, the learned-words list,
// and labels for report history. Pure functions over the pack and a profile's progress.

import pack from '@/content/pack.json';
import { meaning } from '@/lib/explain';
import { lexeme } from '@/lib/kc';
import type { ProfileProgress } from '@/lib/progress/model';
import type { Course, Item, Lang, Pack, Unit, Word } from '@/lib/types';

export const content = pack as Pack;
export const UNITS: Unit[] = content.units;

/** Courses an adult can pick on the Learn tab (the kids course belongs to kid profiles). */
export const ADULT_COURSES: Course[] = ['adult', 'akshara'];

export function findUnit(id: string | undefined): Unit | undefined {
  return id ? UNITS.find((u) => u.unit === id) : undefined;
}

/** 1-based position of a unit in its course (for "Unit 3"). */
export function unitNumber(unit: Unit): number {
  const list = UNITS.filter((u) => u.course === unit.course).sort((a, b) => a.section - b.section || a.order - b.order);
  return list.findIndex((u) => u.unit === unit.unit) + 1;
}

/** Units the learner has started (a level done, completed or tested out), for review sessions. */
export function startedUnits(p: ProfileProgress, kid: boolean, course?: Course): Unit[] {
  return UNITS.filter((u) => {
    if (kid ? u.course !== 'kids' : u.course === 'kids') return false;
    if (course && u.course !== course) return false;
    const up = p.units[u.unit];
    return !!up && (up.levelsDone > 0 || up.completed || !!up.testedOut);
  });
}

/** 23:59:59.999 local time today: cards due at any time today count as due. */
export function endOfToday(now: Date = new Date()): Date {
  const d = new Date(now);
  d.setHours(23, 59, 59, 999);
  return d;
}

// ---------------------------------------------------------------------------------------------
// Words list

type Entry = { word: Word; score: number; unit: string };
let lexIndex: Map<string, Entry> | null = null;

/** How good a word is as the dictionary form of its lexeme (nominative singular, 3rd person present…). */
function citationScore(w: Word): number {
  if (w.case === 1 && w.num === 1) return 3;
  if (w.dhatu && w.lakara === 'lat' && w.person === 3 && w.num === 1) return 3;
  if (w.ind || (!w.case && !w.dhatu)) return 2;
  return 1;
}

function index(): Map<string, Entry> {
  if (lexIndex) return lexIndex;
  const map = new Map<string, Entry>();
  for (const u of UNITS) {
    for (const item of u.items) {
      if (item.type !== 'translate' && item.type !== 'picture_choice') continue;
      for (const word of item.words) {
        const id = lexeme(word);
        const score = citationScore(word);
        const prev = map.get(id);
        if (!prev || score > prev.score) map.set(id, { word, score, unit: u.unit });
      }
    }
  }
  lexIndex = map;
  return map;
}

export type Strength = 1 | 2 | 3 | 4;
export type LearnedWord = { kc: string; w: string; iast: string; meaning: string; due: number; strength: Strength };

/** Strength from the card's next due date: due now → 1, within 3 days → 2, within 10 → 3, later → 4. */
export function strengthOf(due: number, now: number): Strength {
  const daysLeft = (due - now) / 86_400_000;
  if (daysLeft <= 0) return 1;
  if (daysLeft < 3) return 2;
  if (daysLeft < 10) return 3;
  return 4;
}

/** Lexemes learned (lex: cards with reps ≥ 1) that appear in the pack, weakest first. */
export function learnedWords(p: ProfileProgress, lang: Lang, now: Date = new Date()): LearnedWord[] {
  const idx = index();
  const t = now.getTime();
  const out: LearnedWord[] = [];
  for (const [kc, card] of Object.entries(p.cards)) {
    if (!kc.startsWith('lex:') || card.reps < 1) continue;
    const e = idx.get(kc);
    if (!e) continue;
    out.push({ kc, w: e.word.w, iast: e.word.iast, meaning: meaning(e.word, lang), due: card.due, strength: strengthOf(card.due, t) });
  }
  return out.sort((a, b) => a.due - b.due || a.iast.localeCompare(b.iast));
}

// ---------------------------------------------------------------------------------------------
// Report history

const itemText = (i: Item): string => {
  switch (i.type) {
    case 'letter':
      return i.letter;
    case 'sound_contrast':
      return i.pair.join(' / ');
    case 'syllable':
      return i.sa;
    default:
      return i.sa;
  }
};

/** What a reported item shows ("एषः बालकः") and its unit title, or the raw id when unknown. */
export function reportedItem(itemId: string, lang: Lang): { text: string; unit?: string } {
  for (const u of UNITS) {
    const item = u.items.find((i) => i.id === itemId);
    if (item) return { text: itemText(item), unit: u.title[lang] };
  }
  return { text: itemId };
}
