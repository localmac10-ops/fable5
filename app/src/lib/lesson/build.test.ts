/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import pack from '../../content/pack.json' with { type: 'json' };
import { saNormalize, tokens } from '../answer.ts';
import { kcsForItem } from '../kc.ts';
import { levelCount, levelItems, levelStart, sectionUnits } from '../plan.ts';
import { LANGS } from '../langs.ts';
import { inAll } from '../progress/testkit.ts';
import type { Item, Lang, Pack, SentenceItem, Unit } from '../types.ts';
import { buildChallenge, buildCheckpoint, buildLevel, buildReview, buildStory, buildTestOut, langTileWords } from './build.ts';
import { checkAnswer } from './check.ts';
import { canType } from './keyboard.ts';
import { type Answer, type Exercise, isTyping } from './exercise.ts';

const units = (pack as Pack).units;
const PRODUCTION = new Set(['to_sanskrit', 'type_lang', 'type_sanskrit', 'fill_ending', 'split', 'join', 'syllable_build']);

/** The answer a perfect learner would give. */
function rightAnswer(ex: Exercise, lang: Lang): Answer | null {
  switch (ex.kind) {
    case 'tip':
    case 'teach':
    case 'story':
    case 'verse':
    case 'letter_intro':
      return null;
    case 'question':
      return { type: 'choice', value: ex.correct };
    case 'letter_pick':
      return { type: 'choice', value: ex.item.letter };
    case 'contrast':
      return ex.target ? { type: 'choice', value: ex.target.letter } : null;
    case 'syllable_build':
      return ex.mode === 'join' ? { type: 'tiles', value: ex.item.parts } : { type: 'choice', value: ex.item.sa };
    case 'picture_pick':
      return { type: 'choice', value: ex.item.id };
    case 'to_lang':
      return { type: 'tiles', value: langTileWords(ex.item[lang][0]) };
    case 'to_sanskrit':
      return { type: 'tiles', value: tokens(ex.item.sa) };
    case 'type_lang':
      return { type: 'text', value: ex.item[lang][0] };
    case 'type_sanskrit':
      return { type: 'text', value: ex.answer };
    case 'fill_ending':
      return { type: 'choice', value: ex.word.w };
    case 'split':
      return { type: 'tiles', value: tokens(ex.item.sa) };
    case 'join':
      return { type: 'choice', value: ex.pair.right };
    case 'match_pairs':
      return { type: 'match', missed: false };
  }
}

/** Structural checks every exercise must pass. */
function assertValid(ex: Exercise, lang: Lang, where: string) {
  const at = `${where} ${ex.id}`;
  assert.ok(ex.id && ex.itemId && Array.isArray(ex.kcs), at);
  const a = rightAnswer(ex, lang);
  if (a) assert.notEqual(checkAnswer(ex, a, lang).verdict, 'wrong', `${at}: right answer rejected`);
  switch (ex.kind) {
    case 'letter_pick':
      assert.ok(ex.options.includes(ex.item.letter), at);
      assert.equal(new Set(ex.options).size, ex.options.length, at);
      assert.ok(ex.options.length >= 2 && ex.options.length <= 4, at);
      assert.equal(checkAnswer(ex, { type: 'choice', value: ex.options.find((o) => o !== ex.item.letter)! }, lang).verdict, 'wrong');
      break;
    case 'picture_pick':
      assert.ok(ex.options.some((o) => o.id === ex.item.id), at);
      assert.equal(new Set(ex.options.map((o) => o.picture)).size, ex.options.length, at);
      break;
    case 'to_lang':
      assert.ok(langTileWords(ex.item[lang][0]).every((t) => ex.tiles.includes(t)), at);
      break;
    case 'to_sanskrit':
      assert.ok(tokens(ex.item.sa).every((t) => ex.tiles.includes(t)), at);
      assert.equal(new Set(ex.tiles.map(saNormalize)).size, ex.tiles.length, `${at}: duplicate tiles`);
      break;
    case 'fill_ending': {
      assert.equal(ex.options.length, 4, at);
      assert.ok(ex.options.includes(ex.word.w), at);
      assert.equal(new Set(ex.options.map(saNormalize)).size, 4, at);
      for (const o of ex.options) if (o !== ex.word.w) {
        assert.ok(ex.word.distractors?.includes(o), at);
        assert.equal(checkAnswer(ex, { type: 'choice', value: o }, lang).verdict, 'wrong', at);
      }
      assert.ok(ex.token >= 0 && ex.token < tokens(ex.item.sa).length, at);
      break;
    }
    case 'split':
      assert.ok(tokens(ex.item.sa).every((t) => ex.tiles.includes(t)), at);
      assert.equal(new Set(ex.tiles.map(saNormalize)).size, ex.tiles.length, `${at}: duplicate tiles`);
      assert.equal(checkAnswer(ex, { type: 'tiles', value: tokens(ex.item.joined!) }, lang).verdict, 'wrong', `${at}: copying the joined line is not an answer`);
      break;
    case 'join':
      assert.ok(ex.options.length >= 3 && ex.options.length <= 4 && ex.options.includes(ex.pair.right), at);
      assert.equal(new Set(ex.options).size, ex.options.length, at);
      // Only the outer ends may differ: the words before and after can change them again.
      assert.ok(ex.item.joined!.includes(ex.pair.right.slice(1, -2)), `${at}: the pair is in the line`);
      break;
    case 'match_pairs':
      assert.ok(ex.pairs.length >= 4 && ex.pairs.length <= 5, at);
      assert.equal(new Set(ex.pairs.map((p) => saNormalize(p.sa))).size, ex.pairs.length, at);
      assert.equal(new Set(ex.pairs.map((p) => p.right.toLowerCase())).size, ex.pairs.length, at);
      assert.deepEqual([...ex.order].sort(), ex.pairs.map((_, i) => i), at);
      break;
  }
}

function assertSession(list: Exercise[], lang: Lang, where: string, kid: boolean) {
  assert.equal(new Set(list.map((e) => e.id)).size, list.length, `${where}: ids unique`);
  for (const ex of list) {
    assertValid(ex, lang, where);
    if (kid) {
      assert.ok(!isTyping(ex), `${where}: kids never type (${ex.id})`);
      assert.ok(!['fill_ending', 'to_sanskrit', 'split', 'join'].includes(ex.kind), `${where}: kids ${ex.id}`);
    }
  }
}

test('every level of every unit builds, deterministically, with valid exercises', () => {
  for (const unit of units) {
    for (let level = 0; level < levelCount(unit); level++) {
      for (const lang of LANGS) {
        for (const kid of [false, true]) {
          const where = `${unit.unit} L${level} ${lang}${kid ? ' kid' : ''}`;
          const list = buildLevel(unit, level, lang, kid);
          assert.deepEqual(buildLevel(unit, level, lang, kid), list, `${where}: deterministic`);
          const asked = list.filter((e) => e.kind !== 'tip' && e.kind !== 'teach').length;
          assert.ok(asked >= 5 && asked <= 20, `${where}: ${asked} exercises`);
          assert.ok(list.length <= 26, `${where}: ${list.length} screens`);
          assertSession(list, lang, where, kid || unit.course === 'kids');
          // Every new item of the level is practised.
          const ids = new Set(list.flatMap((e) => (e.kind === 'match_pairs' ? e.pairs.map((p) => p.itemId) : [e.itemId])));
          for (const item of levelItems(unit, level)) assert.ok(ids.has(item.id), `${where}: ${item.id} missing`);
        }
      }
    }
  }
});

test('levels recycle 2–3 earlier items, and recognition comes before production', () => {
  for (const unit of units) {
    for (let level = 0; level < levelCount(unit); level++) {
      const list = buildLevel(unit, level, 'en', false);
      const fresh = new Set(levelItems(unit, level).map((i) => i.id));
      const recycled = new Set(list.filter((e) => e.kind !== 'match_pairs' && !fresh.has(e.itemId)).map((e) => e.itemId));
      if (level === 0) assert.equal(recycled.size, 0);
      else assert.ok(recycled.size >= 2 && recycled.size <= 3, `${unit.unit} L${level}: ${recycled.size} recycled`);
      for (const id of fresh) {
        const first = list.findIndex((e) => e.itemId === id);
        if (first >= 0) assert.ok(!PRODUCTION.has(list[first].kind) || list[first].kind === 'syllable_build', `${id}: ${list[first].kind} first`);
      }
    }
  }
});

test('adult levels mix in production: build Sanskrit, fill the ending, type', () => {
  const list = buildLevel(units.find((u) => u.unit === 'adult-u03')!, 0, 'en', false);
  const kinds = new Set(list.map((e) => e.kind));
  for (const k of ['to_lang', 'match_pairs', 'to_sanskrit', 'fill_ending', 'type_lang']) assert.ok(kinds.has(k as never), k);
  const later = buildLevel(units.find((u) => u.unit === 'adult-u01')!, 1, 'en', false);
  assert.ok(later.some((e) => e.kind === 'type_sanskrit' || e.kind === 'type_lang'));
});

test('kids levels: pictures and matching with pictures, no romanized pairs', () => {
  const kids = units.find((u) => u.course === 'kids')!;
  const list = buildLevel(kids, 0, 'hi', true);
  assert.ok(list.some((e) => e.kind === 'picture_pick'));
  const match = list.find((e) => e.kind === 'match_pairs');
  assert.ok(match && match.kind === 'match_pairs' && match.right === 'picture');
});

test('fill_ending blanks a word that has distractors; to_sanskrit offers wrong forms of the same words', () => {
  for (const unit of units.filter((u) => u.course === 'adult')) {
    for (const ex of buildChallenge(unit, 'en')) {
      if (ex.kind !== 'fill_ending') continue;
      assert.ok((ex.word.distractors?.length ?? 0) >= 3);
    }
  }
  const unit = units.find((u) => u.unit === 'adult-u03')!;
  const ex = buildLevel(unit, 0, 'en', false).find((e) => e.kind === 'to_sanskrit');
  assert.ok(ex && ex.kind === 'to_sanskrit');
  const forms = new Set(ex.item.words.flatMap((w) => w.distractors ?? []));
  assert.ok(ex.tiles.some((t) => forms.has(t)), 'at least one wrong form of a sentence word');
});

test('typing the stored IAST of every sentence is accepted (content ↔ transliteration agree)', () => {
  for (const item of units.flatMap((u) => u.items)) {
    if (item.type !== 'translate' && item.type !== 'picture_choice') continue;
    const ex: Exercise = { id: 'x', itemId: item.id, kcs: [], kind: 'type_sanskrit', item, answer: item.sa, free: item.word_order === 'free' };
    assert.equal(checkAnswer(ex, { type: 'text', value: item.sa_iast }, 'en').verdict, 'correct', `${item.id}: ${item.sa_iast}`);
  }
});

test('review: mistakes first, then due knowledge components, capped, top-up when little is due', () => {
  const adult = units.filter((u) => u.course === 'adult');
  const list = buildReview(adult, ['form:खादति', 'lex:bAlaka'], ['adult-u01-005', 'nope'], 'en', false, 8);
  assert.equal(list.length, 8);
  const ids = list.map((e) => e.itemId);
  assert.ok(ids.includes('adult-u01-005'));
  const kcs = new Set(list.flatMap((e) => e.kcs));
  assert.ok(kcs.has('form:खादति') && kcs.has('lex:bAlaka'));
  assertSession(list, 'en', 'review', false);
  assert.deepEqual(buildReview(adult, ['form:खादति'], [], 'en', false, 8), buildReview(adult, ['form:खादति'], [], 'en', false, 8));

  const small = buildReview(adult, [], ['adult-u03-002'], 'en', false, 3);
  assert.equal(small.length, 3);
  assert.equal(buildReview([], [], [], 'en', false).length, 0);

  const kid = buildReview(units.filter((u) => u.course === 'kids'), [], [], 'hi', true);
  assertSession(kid, 'hi', 'kid review', true);
});

test('checkpoint: ~15, every unit of the section represented, production-heavy', () => {
  const section = sectionUnits(units, 'adult', 1);
  const list = buildCheckpoint(section, 'en');
  assert.equal(list.length, 15);
  assertSession(list, 'en', 'checkpoint', false);
  const unitOf = (id: string) => section.find((u) => u.items.some((i) => i.id === id))!.unit;
  assert.equal(new Set(list.map((e) => unitOf(e.itemId))).size, section.length);
  assert.ok(list.filter((e) => PRODUCTION.has(e.kind)).length / list.length >= 0.6);

  const kids = buildCheckpoint(sectionUnits(units, 'kids', 1), 'hi');
  assert.ok(kids.length >= 10);
  assertSession(kids, 'hi', 'kids checkpoint', true);
});

test('test-out ~10 and challenge ~12, production-heavy; challenge is typing and fill-the-ending', () => {
  for (const unit of units) {
    const kid = unit.course === 'kids';
    for (const lang of LANGS) {
      const out = buildTestOut(unit, lang);
      assert.ok(out.length >= 8 && out.length <= 11, `${unit.unit} testout ${out.length}`);
      assertSession(out, lang, `${unit.unit} testout`, kid);
      const ch = buildChallenge(unit, lang);
      assert.ok(ch.length >= 10 && ch.length <= 13, `${unit.unit} challenge ${ch.length}`);
      assertSession(ch, lang, `${unit.unit} challenge`, kid);
      if (!kid) {
        // Sentence units: mostly production. Letter units: letters are typed in a good share.
        const share = unit.course === 'adult' ? 0.6 : 0.3;
        assert.ok(out.filter((e) => PRODUCTION.has(e.kind)).length / out.length >= share, `${unit.unit} testout production`);
        if (unit.course === 'adult') assert.ok(ch.every((e) => isTyping(e) || ['fill_ending', 'join', 'split'].includes(e.kind)), `${unit.unit} challenge kinds`);
        else assert.ok(ch.filter(isTyping).length >= ch.length / 2, `${unit.unit} challenge typing`);
      }
    }
  }
});

// ------------------------------------------------------------ synthetic content (syllables, contrasts)

const common = { source: 'test', status: 'draft' as const };
const syllables: Item[] = [
  { ...common, id: 's-1', type: 'letter', letter: 'क', iast: 'ka', ...inAll('k') },
  { ...common, id: 's-2', type: 'letter', letter: 'ख', iast: 'kha', ...inAll('kh') },
  { ...common, id: 's-3', type: 'sound_contrast', pair: ['क', 'ख'], ...inAll('k vs kh') },
  { ...common, id: 's-4', type: 'syllable', parts: ['क', 'ा'], sa: 'का', iast: 'kā' },
  { ...common, id: 's-5', type: 'syllable', parts: ['क', 'ि'], sa: 'कि', iast: 'ki' },
  { ...common, id: 's-6', type: 'syllable', parts: ['ख', 'ु'], sa: 'खु', iast: 'khu' },
  { ...common, id: 's-7', type: 'syllable', parts: ['क', '्', 'ष'], sa: 'क्ष', iast: 'kṣa' },
];
const synth: Unit = {
  unit: 'akshara-test', course: 'akshara', section: 9, order: 1,
  title: inAll('t'), goal: inAll('g'), tip: inAll('t'), items: syllables,
};

test('syllables: pick then join; contrasts are graded when both sounds are known', () => {
  const list = buildLevel(synth, 0, 'en', false);
  assertSession(list, 'en', 'synth', false);
  const picks = list.filter((e) => e.kind === 'syllable_build' && e.mode === 'pick');
  const joins = list.filter((e) => e.kind === 'syllable_build' && e.mode === 'join');
  assert.ok(picks.length >= 1 && joins.length >= 1);
  for (const j of joins) if (j.kind === 'syllable_build' && j.mode === 'join') {
    assert.ok(j.item.parts.every((p) => j.tiles.includes(p)));
    assert.equal(checkAnswer(j, { type: 'tiles', value: [...j.item.parts].reverse() }, 'en').verdict, 'wrong');
  }
  const c = list.find((e) => e.kind === 'contrast');
  assert.ok(c && c.kind === 'contrast' && c.target && ['क', 'ख'].includes(c.target.letter));
  // Kids: contrasts are shown, not graded (no romanized prompt); letters are found by shape.
  const kid = buildLevel(synth, 0, 'en', true);
  const kc = kid.find((e) => e.kind === 'contrast');
  assert.ok(kc && kc.kind === 'contrast' && kc.target === null);
  assert.ok(kid.filter((e) => e.kind === 'letter_pick').every((e) => e.kind === 'letter_pick' && e.mode === 'shape'));
  // Challenge types letters and syllables.
  const ch = buildChallenge(synth, 'en');
  assert.ok(ch.some((e) => e.kind === 'type_sanskrit' && e.item.type === 'syllable'));
  for (const e of ch) if (e.kind === 'type_sanskrit') {
    assert.equal(checkAnswer(e, { type: 'text', value: e.item.type === 'letter' || e.item.type === 'syllable' ? e.item.iast : '' }, 'en').verdict, 'correct', e.id);
  }
});

test('exercise knowledge components come from kc.ts', () => {
  const unit = units.find((u) => u.unit === 'adult-u03')!;
  for (const ex of buildLevel(unit, 0, 'en', false)) {
    if (ex.kind === 'match_pairs' || ex.kind === 'tip' || ex.kind === 'teach') continue;
    const item = unit.items.find((i) => i.id === ex.itemId) as SentenceItem;
    assert.deepEqual(ex.kcs, kcsForItem(item));
  }
});

test('builders attach equally-right Sanskrit (same prompt) from the whole pack', () => {
  const u01 = units.find((u) => u.unit === 'adult-u01')!;
  const item = u01.items.find((i) => i.id === 'adult-u01-004') as SentenceItem; // भवतः नाम किम्?
  for (const lang of LANGS) {
    const list = [...buildChallenge(u01, lang, units), ...buildCheckpoint(sectionUnits(units, 'adult', 1), lang, units), ...buildLevel(u01, 0, lang, false, units)];
    const exs = list.filter((e) => (e.kind === 'type_sanskrit' || e.kind === 'to_sanskrit') && e.itemId === item.id);
    for (const ex of exs) {
      if (ex.kind !== 'type_sanskrit' && ex.kind !== 'to_sanskrit') continue;
      assert.deepEqual(ex.alternates?.map((a) => a.sa), ['भवत्याः नाम किम्?']);
    }
    const typed: Exercise = { id: 'x', itemId: item.id, kcs: [], kind: 'type_sanskrit', item, answer: item.sa, free: true,
      alternates: buildLevel(u01, 0, lang, false, units).flatMap((e) => (e.kind === 'to_sanskrit' && e.itemId === item.id ? e.alternates ?? [] : [])) };
    const f = checkAnswer(typed, { type: 'text', value: 'bhavatyAH nAma kim' }, lang);
    if (typed.kind === 'type_sanskrit' && typed.alternates?.length) {
      assert.equal(f.verdict, 'correct');
      assert.equal(f.alsoCorrect, item.sa);
    }
  }
  // Without the pack, a level only knows its own unit (here the variant is in the same unit).
  const level = buildLevel(u01, 0, 'en', false);
  const own = level.find((e) => e.kind === 'to_sanskrit' && e.itemId === 'adult-u01-001');
  assert.ok(own && own.kind === 'to_sanskrit' && own.alternates?.some((a) => a.sa === 'नमस्ते।')); // "Hello." = नमः / नमस्ते
});

test('every letter or syllable to type can be typed on the on-screen keyboard (numerals too)', () => {
  // Letters and syllables are typed on the on-screen keyboard only (no Roman input for them).
  const all = units.flatMap((u) => [
    ...Array.from({ length: levelCount(u) }, (_, l) => buildLevel(u, l, 'en', false, units)).flat(),
    ...buildTestOut(u, 'en', units),
    ...buildChallenge(u, 'en', units),
  ]);
  const singles = all.filter((e) => e.kind === 'type_sanskrit' && (e.item.type === 'letter' || e.item.type === 'syllable'));
  assert.ok(singles.some((e) => e.kind === 'type_sanskrit' && /[०-९]/.test(e.answer)), 'numerals are asked for');
  for (const e of singles) if (e.kind === 'type_sanskrit') assert.ok(canType(e.answer), `${e.id}: ${e.answer}`);
  assert.ok(!canType('३', false) && canType('३') && canType('कोऽपि') && canType('संगीत'));
});

test('match pairs in a level use only items introduced by the end of that level', () => {
  for (const unit of units.filter((u) => u.course !== 'kids')) {
    for (let level = 0; level < levelCount(unit); level++) {
      const known = new Set(unit.items.slice(0, levelStart(unit, level + 1)).map((i) => i.id));
      for (const ex of buildLevel(unit, level, 'en', false, units)) {
        if (ex.kind !== 'match_pairs') continue;
        for (const p of ex.pairs) assert.ok(known.has(p.itemId), `${unit.unit} L${level}: ${p.itemId} is from a later level`);
      }
    }
  }
  // Letter levels match letters with their sounds; syllable levels match syllables.
  const vowels = buildLevel(units.find((u) => u.unit === 'akshara-u01')!, 0, 'en', false, units).find((e) => e.kind === 'match_pairs');
  assert.ok(vowels && vowels.kind === 'match_pairs' && vowels.right === 'roman');
  const matras = buildLevel(units.find((u) => u.unit === 'akshara-u08')!, 0, 'en', false, units).find((e) => e.kind === 'match_pairs');
  assert.ok(matras && matras.kind === 'match_pairs' && matras.right === 'roman' && matras.pairs.every((p) => p.iast !== ''));
});

test('adult levels after the first include typing Sanskrit', () => {
  for (const unit of units.filter((u) => u.course === 'adult')) {
    assert.ok(!buildLevel(unit, 0, 'en', false, units).some((e) => e.kind === 'type_sanskrit'), `${unit.unit} L0 builds from tiles`);
    for (let level = 1; level < levelCount(unit); level++) {
      assert.ok(buildLevel(unit, level, 'en', false, units).some((e) => e.kind === 'type_sanskrit'), `${unit.unit} L${level}`);
    }
  }
});

const pathOrder = (a: Unit, b: Unit) => a.section - b.section || a.order - b.order;

test('every word is taught, in this level or an earlier one, before it is asked', () => {
  for (const unit of units) {
    const known = new Set(
      units
        .filter((u) => u.course === unit.course && pathOrder(u, unit) < 0)
        .flatMap((u) => u.items.flatMap((i) => ('words' in i ? i.words.map((w) => saNormalize(w.w)) : []))),
    );
    for (let level = 0; level < levelCount(unit); level++) {
      const list = buildLevel(unit, level, 'en', unit.course === 'kids', units);
      assert.equal(list[0].kind === 'tip', level === 0 && unit.course !== 'kids', `${unit.unit} L${level}: tip`);
      for (const ex of list) {
        if (ex.kind === 'teach') {
          assert.ok(ex.cards.length >= 1 && ex.cards.length <= 5, `${ex.id}: ${ex.cards.length} cards`);
          for (const c of ex.cards) known.add(saNormalize(c.word.w));
        } else if ('item' in ex && 'words' in ex.item) {
          for (const w of ex.item.words) assert.ok(known.has(saNormalize(w.w)), `${unit.unit} L${level} ${ex.id}: ${w.w} not taught yet`);
        }
      }
    }
  }
});

test('story: the conversation, its questions, then the verse; only words taught by then, and names', () => {
  const withStory = units.filter((u) => u.story);
  assert.ok(withStory.length > 0);
  for (const unit of withStory) {
    const list = buildStory(unit, 'hi');
    assert.deepEqual(list.map((e) => e.kind), ['story', ...unit.story!.questions.map(() => 'question'), ...(unit.verse ? ['verse'] : [])]);
    assertSession(list, 'hi', `${unit.unit} story`, true);
    const soFar = units.filter((u) => u.course === unit.course && pathOrder(u, unit) <= 0);
    const taught = new Set(soFar.flatMap((u) => u.items).flatMap((i) => ('words' in i ? i.words.map((w) => w.w) : [])));
    for (const w of unit.story!.lines.flatMap((l) => l.words)) {
      assert.ok(taught.has(w.w) || w.hint?.en.includes('a name'), `${unit.unit} story: ${w.w}`);
    }
  }
  assert.deepEqual(buildStory({ ...withStory[0], story: undefined }, 'en'), []);
});

const ADULT = units.filter((u) => u.course === 'adult');
test('matching asks for words, not for names that read the same on both sides', () => {
  let matches = 0;
  for (const unit of ADULT) {
    for (let level = 0; level < levelCount(unit); level++) {
      for (const e of buildLevel(unit, level, 'en', false, ADULT)) {
        if (e.kind !== 'match_pairs') continue;
        matches++;
        const names = e.pairs.filter((p) => p.right.endsWith('(a name)'));
        assert.ok(names.length === 0 || e.pairs.length === 4, `${unit.unit} level ${level}: ${names.map((p) => p.sa)}`);
      }
    }
  }
  assert.ok(matches > 0);
});
