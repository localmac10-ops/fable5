// Lesson builders: content items → exercise lists. Pure and deterministic (seeded by ids), so
// the same inputs always give the same session.
//
// New words are shown (teach) just before they are first asked.
//
// Mix: introductions and recognition first, then a match-pairs round, then production
// (build/typing/fill-the-ending) interleaved with a few recycled items. A sentence with joined
// words is split and joined instead of built and filled. Kids get no typing
// and no fill-the-ending: pictures, letters, matching and simple tile translations.

import { alignWords, equivalentSanskrit, sameSanskrit, saNormalize, sentenceTarget, tokens } from '../answer.ts';
import { kcsForItem, kcsForWord } from '../kc.ts';
import { levelItems, levelStart } from '../plan.ts';
import { type HelpScript, readingOf } from '../translit.ts';
import type { ContrastItem, Item, Lang, LetterItem, SentenceItem, SyllableItem, Unit, Word } from '../types.ts';
import { type Exercise, type ExerciseKind, type MatchPair, shuffle, type TeachCard } from './exercise.ts';

export const LEVEL_TARGET = 15; // exercises in a level (PRD §6.2: ~12–15)
export const KID_LEVEL_TARGET = 10;
export const RECYCLED = 3; // earlier items mixed into a level
export const REVIEW_MAX = 12;
export const CHECKPOINT_SIZE = 15;
export const TESTOUT_SIZE = 10;
export const CHALLENGE_SIZE = 12;
const OPTIONS = 4; // choices in a pick exercise
const TILE_DISTRACTORS = 3;
const TEACH_WORDS = 4; // new words on one teaching card
const TEACH_ITEMS = 3; // items asked after it

/**
 * lang/kid: who plays. pool: items for options and tiles (usually the unit). all: every item
 * known (the content pack when the caller passes it), for equally-right Sanskrit answers.
 */
type Ctx = { lang: Lang; kid: boolean; pool: Item[]; seed: string; all: Item[] };

const itemsOf = (units: Unit[]) => units.flatMap((u) => u.items);

/** Other sentences with the same prompt in this language (gender/politeness variants). */
function alternates(item: SentenceItem, ctx: Ctx) {
  const alts = equivalentSanskrit(item, ctx.all, ctx.lang).map(sentenceTarget);
  return alts.length ? { alternates: alts } : {};
}

const isSentence = (i: Item): i is SentenceItem => i.type === 'translate' || i.type === 'picture_choice';
const isKidsUnits = (units: Unit[]) => units.length > 0 && units.every((u) => u.course === 'kids');

// ---------------------------------------------------------------- single exercises

function letterIntro(item: LetterItem): Exercise {
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'letter_intro', item };
}

function letterPick(item: LetterItem, ctx: Ctx): Exercise | null {
  // Neighbours in the unit's order make the best options: already seen, and easy to confuse (अ/आ).
  const letters = ctx.pool.filter((i): i is LetterItem => i.type === 'letter');
  const at = letters.findIndex((l) => l.id === item.id);
  const others = [...new Set(
    shuffle(letters, ctx.seed + item.id)
      .map((l) => ({ l: l.letter, d: at < 0 ? 0 : Math.abs(letters.indexOf(l) - at) }))
      .sort((a, b) => a.d - b.d)
      .map((x) => x.l),
  )].filter((l) => l !== item.letter);
  if (others.length === 0) return null;
  const options = shuffle([item.letter, ...others.slice(0, OPTIONS - 1)], item.id + ':o');
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'letter_pick', item, mode: ctx.kid ? 'shape' : 'sound', options };
}

function contrast(item: ContrastItem, ctx: Ctx): Exercise {
  const iasts: Record<string, string> = {};
  for (const i of ctx.pool) if (i.type === 'letter') iasts[i.letter] = i.iast;
  const known = item.pair.filter((l) => iasts[l]);
  const pick = shuffle(item.pair, ctx.seed + item.id)[0];
  const target = !ctx.kid && known.length === 2 ? { letter: pick, iast: iasts[pick] } : null;
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'contrast', item, target, iasts };
}

function syllable(item: SyllableItem, mode: 'join' | 'pick', ctx: Ctx): Exercise | null {
  const others = ctx.pool.filter((i): i is SyllableItem => i.type === 'syllable' && i.sa !== item.sa);
  const base = { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'syllable_build' as const, item };
  if (mode === 'join') {
    const extra = shuffle([...new Set(others.flatMap((o) => o.parts))].filter((p) => !item.parts.includes(p)), ctx.seed + item.id);
    return { ...base, mode, tiles: shuffle([...item.parts, ...extra.slice(0, 2)], item.id + ':t') };
  }
  const opts = shuffle([...new Set(others.map((o) => o.sa))], ctx.seed + item.id).slice(0, OPTIONS - 1);
  if (opts.length === 0) return null;
  return { ...base, mode, options: shuffle([item.sa, ...opts], item.id + ':o') };
}

function picturePick(item: SentenceItem, ctx: Ctx): Exercise | null {
  if (!item.picture) return null;
  const others = ctx.pool.filter(
    (i): i is SentenceItem => isSentence(i) && !!i.picture && i.picture !== item.picture && !sameSanskrit(i.sa, item.sa),
  );
  if (others.length === 0) return null;
  const opts = [item, ...shuffle(others, ctx.seed + item.id).slice(0, OPTIONS - 1)].map((o) => ({
    id: o.id,
    picture: o.picture!,
    label: o[ctx.lang][0] ?? o.sa,
  }));
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'picture_pick', item, options: shuffle(opts, item.id + ':o') };
}

const EDGE_PUNCT = /^[?!.,;:"“”‘’'()…।॥\-–—]+|[?!.,;:"“”‘’'()…।॥\-–—]+$/g;

/** Words of a translation as tiles: original spelling and case, edge punctuation removed. */
export function langTileWords(s: string): string[] {
  return s.split(/\s+/).map((t) => t.replace(EDGE_PUNCT, '')).filter(Boolean);
}

function toLang(item: SentenceItem, ctx: Ctx): Exercise | null {
  const answer = langTileWords(item[ctx.lang][0] ?? '');
  if (answer.length === 0) return null;
  const seen = new Set(answer.map((t) => t.toLowerCase()));
  const pool = ctx.pool.filter(isSentence).filter((s) => s.id !== item.id).flatMap((s) => langTileWords(s[ctx.lang][0] ?? ''));
  const extra: string[] = [];
  for (const t of shuffle(pool, ctx.seed + item.id)) {
    if (extra.length >= TILE_DISTRACTORS) break;
    if (seen.has(t.toLowerCase())) continue;
    seen.add(t.toLowerCase());
    extra.push(t);
  }
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'to_lang', item, tiles: shuffle([...answer, ...extra], item.id + ':t') };
}

function toSanskrit(item: SentenceItem, ctx: Ctx): Exercise {
  const answer = tokens(item.sa);
  const seen = new Set(answer.map(saNormalize));
  const extra: string[] = [];
  const add = (t: string) => {
    const n = saNormalize(t);
    if (extra.length >= TILE_DISTRACTORS || !n || seen.has(n)) return;
    seen.add(n);
    extra.push(t);
  };
  // Wrong forms of the sentence's own words first: the learner must choose the right ending.
  for (const w of shuffle(item.words, ctx.seed + item.id + ':w').slice(0, 2)) {
    const d = shuffle(w.distractors ?? [], ctx.seed + w.w)[0];
    if (d) add(d);
  }
  for (const t of shuffle(ctx.pool.filter(isSentence).filter((s) => s.id !== item.id).flatMap((s) => tokens(s.sa)), ctx.seed + item.id)) add(t);
  const tiles = shuffle([...answer, ...extra], item.id + ':t');
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'to_sanskrit', item, tiles, ...alternates(item, ctx) };
}

function typeLang(item: SentenceItem): Exercise {
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'type_lang', item };
}

function typeSanskrit(item: SentenceItem | LetterItem | SyllableItem, ctx: Ctx): Exercise {
  const base = { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'type_sanskrit' as const };
  if (item.type === 'letter') return { ...base, item, answer: item.letter, free: false };
  if (item.type === 'syllable') return { ...base, item, answer: item.sa, free: false };
  return { ...base, item, answer: item.sa, free: item.word_order === 'free', ...alternates(item, ctx) };
}

/** Final consonants that differ only by sandhi voicing (बालकात् / बालकाद्) count as one option. */
const optionKey = (s: string) => saNormalize(s).replace(/द्$/, 'त्').replace(/ग्$/, 'क्').replace(/ड्$/, 'ट्').replace(/ब्$/, 'प्');

function fillEnding(item: SentenceItem, ctx: Ctx): Exercise | null {
  const words = alignWords(item);
  const candidates = words
    .map((word, token) => {
      if (!word) return null;
      const seen = new Set([optionKey(word.w)]);
      const forms: string[] = [];
      for (const d of word.distractors ?? []) {
        const k = optionKey(d);
        if (seen.has(k)) continue;
        seen.add(k);
        forms.push(d);
      }
      return forms.length >= 2 ? { word, token, forms } : null;
    })
    .filter((c) => c !== null);
  if (candidates.length === 0) return null;
  // Prefer words whose form carries the grammar: objects, instruments… and verbs.
  const interesting = candidates.filter((c) => (c.word.case ?? 1) !== 1 || c.word.dhatu);
  const pickFrom = interesting.length ? interesting : candidates;
  const c = shuffle(pickFrom, ctx.seed + item.id + ':blank')[0];
  const options = shuffle([c.word.w, ...shuffle(c.forms, ctx.seed + c.word.w).slice(0, OPTIONS - 1)], item.id + ':o');
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'fill_ending', item, token: c.token, word: c.word, options };
}

/** The joined sentence → its words. Wrong tiles: the joined forms themselves, then other forms of the words. */
function split(item: SentenceItem, ctx: Ctx): Exercise | null {
  if (!item.joined || !item.pairs?.length) return null;
  const answer = tokens(item.sa);
  const seen = new Set(answer.map(saNormalize));
  const extra: string[] = [];
  const traps = shuffle(tokens(item.joined), ctx.seed + item.id);
  const forms = shuffle(item.words, ctx.seed + item.id + ':w').flatMap((w) => shuffle(w.distractors ?? [], ctx.seed + w.w).slice(0, 1));
  for (const t of [...traps.slice(0, TILE_DISTRACTORS - 1), ...forms, ...traps]) {
    const n = saNormalize(t);
    if (extra.length >= TILE_DISTRACTORS || seen.has(n)) continue;
    seen.add(n);
    extra.push(t);
  }
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'split', item, tiles: shuffle([...answer, ...extra], item.id + ':t') };
}

/** Two words of the sentence → how they are written together. */
function join(item: SentenceItem, ctx: Ctx): Exercise | null {
  const pair = shuffle((item.pairs ?? []).filter((p) => p.wrong.length >= 2), ctx.seed + item.id + ':pair')[0];
  if (!pair) return null;
  const options = shuffle([pair.right, ...pair.wrong], item.id + ':o');
  return { id: '', itemId: item.id, kcs: kcsForItem(item), kind: 'join', item, pair, options };
}

/** For a sentence with joined words, practise the joining: these kinds replace the usual ones. */
const JOINED_KIND: Partial<Record<ExerciseKind, ExerciseKind>> = { to_sanskrit: 'split', fill_ending: 'join' };

/**
 * 4–5 pairs from the given items (in order: put the items to practise first). `shape` (default
 * `items`) decides the kind of pairs: word ↔ meaning when it has sentences, else letter or
 * syllable ↔ romanization. Null when fewer than 4 pairs are possible.
 */
function matchPairs(items: Item[], ctx: Ctx, shape: Item[] = items): Exercise | null {
  const pairs: MatchPair[] = [];
  let right: 'meaning' | 'picture' | 'roman' = 'meaning';
  const seenLeft = new Set<string>();
  const seenRight = new Set<string>();
  const add = (p: MatchPair) => {
    const l = saNormalize(p.sa);
    const r = p.right.toLowerCase();
    if (pairs.length >= 5 || seenLeft.has(l) || seenRight.has(r)) return;
    seenLeft.add(l);
    seenRight.add(r);
    pairs.push(p);
  };
  const sentences = items.filter(isSentence);
  const isSymbol = (i: Item): i is LetterItem | SyllableItem => i.type === 'letter' || i.type === 'syllable';
  if (ctx.kid) {
    right = 'picture';
    for (const s of sentences) {
      if (s.picture && s.words.length === 1) add({ itemId: s.id, kcs: kcsForItem(s), sa: s.sa, iast: s.sa_iast, right: s.picture });
    }
  } else if (shape.some(isSentence)) {
    // "गीता = Gītā (a name)" teaches nothing: names only make up the numbers.
    const words = sentences.flatMap((s) => s.words.map((w) => ({ s, w })));
    const isName = (w: Word) => !!w.hint?.en.endsWith('(a name)');
    const addWord = ({ s, w }: { s: SentenceItem; w: Word }) => {
      const hint = w.hint?.[ctx.lang];
      if (hint) add({ itemId: s.id, kcs: kcsForWord(w), sa: w.w, iast: w.iast, right: hint });
    };
    words.filter(({ w }) => !isName(w)).forEach(addWord);
    for (const x of words) if (pairs.length < 4 && isName(x.w)) addWord(x);
  } else if (shape.some(isSymbol)) {
    right = 'roman';
    for (const l of items.filter(isSymbol)) {
      add({ itemId: l.id, kcs: kcsForItem(l), sa: l.type === 'letter' ? l.letter : l.sa, iast: l.iast, right: l.iast });
    }
  }
  if (pairs.length < 4) return null;
  const chosen = shuffle(pairs, ctx.seed + ':match');
  return {
    id: '',
    itemId: chosen[0].itemId,
    kcs: [...new Set(chosen.flatMap((p) => p.kcs))],
    kind: 'match_pairs',
    pairs: chosen,
    right,
    order: shuffle(chosen.map((_, i) => i), ctx.seed + ':order'),
  };
}

/** One exercise of the requested kind, falling back to something the item supports. */
function make(item: Item, kind: ExerciseKind, ctx: Ctx): Exercise | null {
  const typing = kind === 'type_lang' || kind === 'type_sanskrit';
  if (isSentence(item) && item.pairs?.length) kind = JOINED_KIND[kind] ?? kind;
  if (ctx.kid && (typing || kind === 'fill_ending' || kind === 'to_sanskrit' || kind === 'split' || kind === 'join')) {
    kind = item.type === 'picture_choice' ? 'picture_pick' : 'to_lang';
  }
  switch (item.type) {
    case 'letter':
      if (kind === 'letter_intro') return letterIntro(item);
      if (kind === 'type_sanskrit') return typeSanskrit(item, ctx);
      return letterPick(item, ctx);
    case 'sound_contrast':
      return contrast(item, ctx);
    case 'syllable':
      if (kind === 'type_sanskrit') return typeSanskrit(item, ctx);
      return syllable(item, kind === 'syllable_build' ? 'pick' : 'join', ctx) ?? syllable(item, 'join', ctx);
    case 'picture_choice':
    case 'translate':
      switch (kind) {
        case 'picture_pick':
          return picturePick(item, ctx) ?? (ctx.kid ? toLang(item, ctx) : toSanskrit(item, ctx));
        case 'to_lang':
          return toLang(item, ctx);
        case 'type_lang':
          return typeLang(item);
        case 'type_sanskrit':
          return typeSanskrit(item, ctx);
        case 'fill_ending':
          return fillEnding(item, ctx) ?? toSanskrit(item, ctx);
        case 'split':
          return split(item, ctx) ?? toSanskrit(item, ctx);
        case 'join':
          return join(item, ctx) ?? split(item, ctx) ?? toSanskrit(item, ctx);
        default:
          return toSanskrit(item, ctx);
      }
  }
}

// ---------------------------------------------------------------- session shapes

/** First contact with an item: introductions and recognition. */
function recognise(item: Item, ctx: Ctx): Exercise[] {
  switch (item.type) {
    case 'letter':
      return [letterIntro(item), letterPick(item, ctx)].filter((e) => e !== null);
    case 'sound_contrast':
      return [contrast(item, ctx)];
    case 'syllable':
      return [syllable(item, 'pick', ctx) ?? syllable(item, 'join', ctx)].filter((e) => e !== null);
    case 'picture_choice':
      return [picturePick(item, ctx) ?? toLang(item, ctx)].filter((e) => e !== null);
    case 'translate':
      return [toLang(item, ctx)].filter((e) => e !== null);
  }
}

/**
 * The level's new items in small groups: first the words the learner has not met (in these exact
 * forms), then the group's introductions and recognition. `known` holds the forms met so far.
 */
function introduce(fresh: Item[], known: Set<string>, ctx: Ctx): Exercise[] {
  const out: Exercise[] = [];
  let group: Item[] = [];
  let cards: TeachCard[] = [];
  const flush = () => {
    if (cards.length) out.push({ id: '', itemId: group[0].id, kcs: [], kind: 'teach', cards });
    out.push(...group.flatMap((i) => recognise(i, ctx)));
    group = [];
    cards = [];
  };
  for (const item of fresh) {
    const add: TeachCard[] = [];
    for (const word of isSentence(item) ? item.words : []) {
      const form = saNormalize(word.w);
      if (known.has(form)) continue;
      known.add(form);
      add.push({ word, ...(isSentence(item) && item.picture && item.words.length === 1 ? { picture: item.picture } : {}) });
    }
    if (group.length >= TEACH_ITEMS || (cards.length && cards.length + add.length > TEACH_WORDS)) flush();
    group.push(item);
    cards.push(...add);
  }
  flush();
  return out;
}

/** Word forms met before this level: earlier levels, and earlier units of the course. */
function knownForms(unit: Unit, earlier: Item[], pack: Unit[]): Set<string> {
  const before = pack.filter((u) => u.course === unit.course && (u.section < unit.section || (u.section === unit.section && u.order < unit.order)));
  return new Set([...itemsOf(before), ...earlier].filter(isSentence).flatMap((i) => i.words.map((w) => saNormalize(w.w))));
}

// type_sanskrit comes early: a level's production budget can be just three exercises, and adults
// should type Sanskrit from level 2 on (level 1 builds it from tiles instead). Recycled items
// already bring a type_lang (RECYCLE_ROTATION).
const LEVEL_ROTATION: ExerciseKind[] = ['to_sanskrit', 'fill_ending', 'type_sanskrit', 'type_lang', 'to_sanskrit', 'fill_ending'];
const RECYCLE_ROTATION: ExerciseKind[] = ['type_lang', 'to_sanskrit', 'fill_ending'];
const TEST_ROTATION: ExerciseKind[] = ['to_sanskrit', 'type_lang', 'fill_ending', 'type_sanskrit', 'to_lang'];
const CHALLENGE_ROTATION: ExerciseKind[] = ['type_sanskrit', 'fill_ending', 'type_lang'];

/** Production practice for an item (null for items that only have recognition). */
function produce(item: Item, n: number, rotation: ExerciseKind[], ctx: Ctx): Exercise | null {
  switch (item.type) {
    case 'letter':
    case 'sound_contrast':
      return null;
    case 'syllable':
      return syllable(item, 'join', ctx);
    default:
      if (ctx.kid) return null;
      return make(item, rotation[n % rotation.length], ctx);
  }
}

/** A recycled or tested item: one exercise, production when the item has it. */
function practise(item: Item, n: number, rotation: ExerciseKind[], ctx: Ctx): Exercise | null {
  const want = rotation[n % rotation.length];
  // Letters and syllables are "typed" whenever the rotation asks for typing (adults only).
  const typed = !ctx.kid && (want === 'type_sanskrit' || want === 'type_lang');
  switch (item.type) {
    case 'letter':
      return make(item, typed ? 'type_sanskrit' : 'letter_pick', ctx);
    case 'sound_contrast':
      return contrast(item, ctx);
    case 'syllable':
      return typed ? typeSanskrit(item, ctx) : syllable(item, 'join', ctx);
    case 'picture_choice':
      if (ctx.kid) return picturePick(item, ctx) ?? toLang(item, ctx);
      return make(item, want, ctx);
    case 'translate':
      return make(item, ctx.kid ? 'to_lang' : want, ctx);
  }
}

/** Spreads `extra` evenly through `main`. */
function interleave<T>(main: T[], extra: T[]): T[] {
  if (extra.length === 0) return main;
  const out: T[] = [];
  const step = Math.max(1, Math.floor((main.length + 1) / (extra.length + 1)));
  let e = 0;
  main.forEach((m, i) => {
    out.push(m);
    if ((i + 1) % step === 0 && e < extra.length) out.push(extra[e++]);
  });
  return [...out, ...extra.slice(e)];
}

/** Evenly spaced picks: `k` of `xs`, keeping their order. */
function spread<T>(xs: T[], k: number): T[] {
  if (k >= xs.length) return xs;
  if (k <= 0) return [];
  return Array.from({ length: k }, (_, i) => xs[Math.floor((i * xs.length) / k)]);
}

/** Gives every exercise a unique id (kind:item, with a suffix for repeats). */
function finalize(list: (Exercise | null)[]): Exercise[] {
  const seen = new Map<string, number>();
  return list
    .filter((e) => e !== null)
    .map((e) => {
      const base = e.kind === 'match_pairs' ? `match_pairs:${e.pairs.map((p) => p.itemId).join('+')}` : `${e.kind}:${e.itemId}`;
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      return { ...e, id: n ? `${base}#${n}` : base };
    });
}

// ---------------------------------------------------------------- builders (contract)

/**
 * A level: its new items (plan.ts) plus up to 3 recycled items from earlier levels.
 * `pack` (optional, all builders): the whole content pack, so a Sanskrit answer that fits the
 * prompt equally well but belongs to another unit is accepted too. Defaults to the given units.
 */
export function buildLevel(unit: Unit, level: number, lang: Lang, kid: boolean, pack?: Unit[]): Exercise[] {
  const k = kid || unit.course === 'kids';
  const seed = `${unit.unit}:${level}`;
  const ctx: Ctx = { lang, kid: k, pool: unit.items, seed, all: itemsOf(pack ?? [unit]) };
  const fresh = levelItems(unit, level);
  if (fresh.length === 0) return [];
  const earlier = unit.items.slice(0, levelStart(unit, level));
  const recycled = shuffle(earlier, seed + ':recycle').slice(0, Math.min(RECYCLED, earlier.length));

  const intro = introduce(fresh, knownForms(unit, earlier, pack ?? []), ctx);
  const recognition = intro.filter((e) => e.kind !== 'teach').length;
  const tip: Exercise | null =
    level === 0 && !k ? { id: '', itemId: fresh[0].id, kcs: [], kind: 'tip', title: unit.title[lang], goal: unit.goal[lang], body: unit.tip[lang] } : null;
  // Only items introduced by the end of this level: never words from later levels.
  const match = matchPairs([...fresh, ...earlier], ctx, fresh);
  const review = recycled.map((i, n) => practise(i, n, RECYCLE_ROTATION, ctx)).filter((e) => e !== null);

  const target = k ? KID_LEVEL_TARGET : LEVEL_TARGET;
  const budget = Math.max(2, target - recognition - (match ? 1 : 0) - review.length);
  const producible = fresh.filter((i) => i.type === 'syllable' || (!k && isSentence(i)));
  const rotation = level === 0 ? LEVEL_ROTATION.map((x) => (x === 'type_sanskrit' ? 'to_sanskrit' : x)) : LEVEL_ROTATION;
  const production = spread(producible, budget).map((i, n) => produce(i, n, rotation, ctx));

  return finalize([tip, ...intro, match, ...interleave(production.filter((e) => e !== null), review)]);
}

/** Practice hub: past mistakes, then items covering due knowledge components, then a top-up. */
export function buildReview(
  units: Unit[],
  dueKcIds: string[],
  mistakeIds: string[],
  lang: Lang,
  kid: boolean,
  max: number = REVIEW_MAX,
  pack?: Unit[],
): Exercise[] {
  const seed = `review:${dueKcIds.join(',')}|${mistakeIds.join(',')}`;
  const owner = new Map<string, Unit>();
  for (const u of units) for (const i of u.items) owner.set(i.id, u);
  const all = itemsOf(units);
  const known = pack ? itemsOf(pack) : all;
  const chosen: Item[] = [];
  const has = (i: Item) => chosen.includes(i);

  for (const id of [...mistakeIds].reverse()) {
    const item = all.find((i) => i.id === id);
    if (item && !has(item) && chosen.length < max) chosen.push(item);
  }
  const covered = new Set(chosen.flatMap(kcsForItem));
  for (const kc of dueKcIds) {
    if (chosen.length >= max) break;
    if (covered.has(kc)) continue;
    const options = all.filter((i) => !has(i) && kcsForItem(i).includes(kc));
    const item = shuffle(options, seed + kc)[0];
    if (!item) continue;
    chosen.push(item);
    for (const c of kcsForItem(item)) covered.add(c);
  }
  for (const item of shuffle(all, seed + ':topup')) {
    if (chosen.length >= max) break;
    if (!has(item) && item.type !== 'sound_contrast') chosen.push(item);
  }

  return finalize(
    shuffle(chosen, seed).map((item, n) => {
      const u = owner.get(item.id);
      const ctx: Ctx = { lang, kid: kid || u?.course === 'kids', pool: u?.items ?? all, seed, all: known };
      return practise(item, n, RECYCLE_ROTATION, ctx);
    }),
  );
}

/** Takes up to `size` exercises from items, cycling kinds when there are fewer items than slots. */
function sample(items: Item[], size: number, rotation: ExerciseKind[], ctxFor: (i: Item) => Ctx, seed: string): Exercise[] {
  const out: (Exercise | null)[] = [];
  const used = new Set<string>();
  const order = shuffle(items, seed);
  for (let round = 0; round < rotation.length && out.length < size; round++) {
    order.forEach((item, n) => {
      if (out.length >= size) return;
      const ex = practise(item, n + round, rotation, ctxFor(item));
      if (!ex) return;
      const key = `${ex.kind}:${ex.itemId}`;
      if (used.has(key)) return;
      used.add(key);
      out.push(ex);
    });
  }
  return finalize(out);
}

/** End-of-section test: ~15 exercises sampled evenly across the section's units, production-heavy. */
export function buildCheckpoint(units: Unit[], lang: Lang, pack?: Unit[]): Exercise[] {
  const kid = isKidsUnits(units);
  const seed = `checkpoint:${units.map((u) => u.unit).join(',')}`;
  const owner = new Map<string, Unit>();
  for (const u of units) for (const i of u.items) owner.set(i.id, u);
  // Round-robin across units so every unit is represented.
  const queues = units.map((u) => shuffle(u.items, seed + u.unit));
  const items: Item[] = [];
  for (let r = 0; items.length < CHECKPOINT_SIZE && queues.some((q) => q.length > r); r++) {
    for (const q of queues) if (q[r] && items.length < CHECKPOINT_SIZE) items.push(q[r]);
  }
  const known = itemsOf(pack ?? units);
  const ctxFor = (i: Item): Ctx => ({ lang, kid, pool: owner.get(i.id)?.items ?? items, seed, all: known });
  const out = sample(items, CHECKPOINT_SIZE, TEST_ROTATION, ctxFor, seed);
  return kid ? withMatch(out, items, { lang, kid, pool: items, seed, all: known }) : out;
}

/** Jump ahead: ~10 production-heavy exercises from one unit. */
export function buildTestOut(unit: Unit, lang: Lang, pack?: Unit[]): Exercise[] {
  const kid = unit.course === 'kids';
  const seed = `testout:${unit.unit}`;
  const ctx: Ctx = { lang, kid, pool: unit.items, seed, all: itemsOf(pack ?? [unit]) };
  const items = shuffle(unit.items, seed).slice(0, TESTOUT_SIZE);
  const out = sample(items, TESTOUT_SIZE, TEST_ROTATION, () => ctx, seed);
  return kid ? withMatch(out, unit.items, ctx) : out;
}

/** Optional harder replay: ~12 typing and fill-the-ending exercises (kids: tiles and pictures). */
export function buildChallenge(unit: Unit, lang: Lang, pack?: Unit[]): Exercise[] {
  const kid = unit.course === 'kids';
  const seed = `challenge:${unit.unit}`;
  const ctx: Ctx = { lang, kid, pool: unit.items, seed, all: itemsOf(pack ?? [unit]) };
  const out = sample(unit.items.filter((i) => i.type !== 'sound_contrast'), CHALLENGE_SIZE, CHALLENGE_ROTATION, () => ctx, seed);
  return kid ? withMatch(out, unit.items, ctx) : out;
}

/** A finished unit's story, questions about it, and its verse. Empty when the unit has no story. */
export function buildStory(unit: Unit, lang: Lang): Exercise[] {
  const { story, verse } = unit;
  if (!story) return [];
  const base = { id: '', itemId: `${unit.unit}-story`, kcs: [] };
  return finalize([
    { ...base, kind: 'story', story },
    ...story.questions.map((q, i): Exercise => {
      const options = q.options.map((o) => o[lang]);
      const pictures = Object.fromEntries(q.options.flatMap((o) => (o.picture ? [[o[lang], o.picture]] : [])));
      return { ...base, kind: 'question', question: q.q[lang], options: shuffle(options, `${unit.unit}:q${i}`), correct: options[q.answer], pictures };
    }),
    verse ? { ...base, kind: 'verse', verse } : null,
  ]);
}

/** Kids sessions end with a picture-matching round when there are enough pictures. */
function withMatch(list: Exercise[], items: Item[], ctx: Ctx): Exercise[] {
  const m = matchPairs(items, ctx);
  return m ? finalize([...list, m]) : list;
}

/** The reading help for a Devanagari form (distractors carry no stored romanization). */
export function romanOf(form: string, help: HelpScript, item?: SentenceItem): string {
  const w = item?.words.find((x) => sameSanskrit(x.w, form));
  return readingOf(form, help, w?.iast);
}
