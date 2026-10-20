// Turns a unit's content items into a lesson: a list of exercises.

import { tokens } from './answer.ts';
import type { ContrastItem, Lang, LetterItem, SentenceItem, Unit } from './types.ts';

export type Exercise =
  | { kind: 'letter_intro'; item: LetterItem }
  | { kind: 'letter_pick'; item: LetterItem; options: string[] }
  | { kind: 'contrast'; item: ContrastItem }
  | { kind: 'picture_pick'; item: SentenceItem; options: SentenceItem[] }
  | { kind: 'to_lang'; item: SentenceItem; tiles: string[] } // read Sanskrit, build En/Hi
  | { kind: 'to_sanskrit'; item: SentenceItem; tiles: string[] }; // read En/Hi, build Sanskrit

/** Deterministic shuffle so a lesson is reproducible (and testable). */
export function shuffle<T>(xs: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1597334677) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const DISTRACTORS = 3;

function tilesFor(answer: string[], pool: string[], seed: string): string[] {
  const extra = shuffle([...new Set(pool)].filter((t) => !answer.includes(t)), seed).slice(0, DISTRACTORS);
  return shuffle([...answer, ...extra], seed + '#');
}

export function buildLesson(unit: Unit, lang: Lang): Exercise[] {
  const sentences = unit.items.filter((i): i is SentenceItem => i.type === 'translate' || i.type === 'picture_choice');
  const letters = unit.items.filter((i): i is LetterItem => i.type === 'letter');
  const langPool = sentences.flatMap((s) => tokens(s[lang][0]));
  const saPool = sentences.flatMap((s) => tokens(s.sa));
  const pictures = sentences.filter((s) => s.picture);

  return unit.items.flatMap((item, n): Exercise[] => {
    switch (item.type) {
      case 'letter': {
        const others = shuffle(letters.filter((l) => l.id !== item.id), item.id).slice(0, 3);
        return [
          { kind: 'letter_intro', item },
          { kind: 'letter_pick', item, options: shuffle([item, ...others].map((l) => l.letter), item.id + 'o') },
        ];
      }
      case 'sound_contrast':
        return [{ kind: 'contrast', item }];
      case 'syllable':
        return [];
      case 'picture_choice': {
        const others = shuffle(pictures.filter((p) => p.id !== item.id), item.id).slice(0, 3);
        return [{ kind: 'picture_pick', item, options: shuffle([item, ...others], item.id + 'o') }];
      }
      case 'translate':
        // Alternate direction: comprehension first, then production.
        return n % 2 === 0
          ? [{ kind: 'to_lang', item, tiles: tilesFor(tokens(item[lang][0]), langPool, item.id) }]
          : [{ kind: 'to_sanskrit', item, tiles: tilesFor(tokens(item.sa), saPool, item.id) }];
    }
  });
}
