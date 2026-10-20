/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import pack from '../content/pack.json' with { type: 'json' };
import { checkSanskrit, checkTranslation, tokens } from './answer.ts';
import { buildLesson } from './exercises.ts';
import { grammar } from './explain.ts';
import type { Pack, SentenceItem } from './types.ts';

const units = (pack as Pack).units;
const sentence = (id: string) =>
  units.flatMap((u) => u.items).find((i) => i.id === id) as SentenceItem;

test('free word order accepts any permutation', () => {
  const item = sentence('adult-u03-007'); // बालकः फलं खादति
  assert.ok(checkSanskrit(['बालकः', 'फलं', 'खादति'], item));
  assert.ok(checkSanskrit(['फलं', 'खादति', 'बालकः'], item));
});

test('wrong ending is wrong, not a typo', () => {
  const item = sentence('adult-u03-007');
  assert.ok(!checkSanskrit(['बालकम्', 'फलं', 'खादति'], item));
  assert.ok(!checkSanskrit(['बालकः', 'खादति'], item));
});

test('fixed word order requires the exact order', () => {
  const item = { ...sentence('adult-u03-007'), word_order: 'fixed' as const };
  assert.ok(!checkSanskrit(['फलं', 'खादति', 'बालकः'], item));
});

test('translations: any accepted answer, punctuation and case ignored', () => {
  const item = sentence('adult-u03-001');
  assert.ok(checkTranslation(['the', 'boy', 'is', 'reading'], item.en));
  assert.ok(checkTranslation(['लड़का', 'पढ़ता', 'है'], item.hi));
  assert.ok(!checkTranslation(['the', 'girl', 'reads'], item.en));
});

test('every lesson is buildable and each answer can be built from its tiles', () => {
  for (const unit of units) {
    for (const lang of ['en', 'hi'] as const) {
      const lesson = buildLesson(unit, lang);
      assert.ok(lesson.length >= unit.items.length, unit.unit);
      for (const ex of lesson) {
        if (ex.kind === 'to_lang') assert.ok(tokens(ex.item[lang][0]).every((t) => ex.tiles.includes(t)), ex.item.id);
        if (ex.kind === 'to_sanskrit') assert.ok(tokens(ex.item.sa).every((t) => ex.tiles.includes(t)), ex.item.id);
        if (ex.kind === 'letter_pick') assert.ok(ex.options.includes(ex.item.letter));
        if (ex.kind === 'picture_pick') assert.ok(ex.options.includes(ex.item));
      }
    }
  }
});

test('explanations name case and number', () => {
  const [, phalam] = sentence('adult-u03-007').words;
  assert.equal(grammar(phalam, 'en'), 'neuter, accusative (object), singular');
  assert.equal(grammar(phalam, 'hi'), 'नपुंसकलिंग, द्वितीया (कर्म), एकवचन');
});
