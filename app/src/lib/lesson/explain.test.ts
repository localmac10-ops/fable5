/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import pack from '../../content/pack.json' with { type: 'json' };
import { explainSentence, findWord, grammar, role, sentenceWords, whyForm } from '../explain.ts';
import type { Pack, SentenceItem } from '../types.ts';

const items = (pack as Pack).units.flatMap((u) => u.items);
const sentence = (id: string) => items.find((i) => i.id === id) as SentenceItem;

test('explanations name case and number', () => {
  const [, phalam] = sentence('adult-u03-007').words;
  assert.equal(grammar(phalam, 'en'), 'neuter, accusative (object), singular');
  assert.equal(grammar(phalam, 'hi'), 'नपुंसकलिंग, द्वितीया (कर्म), एकवचन');
});

test('I/you pronouns (अस्मद्, युष्मद्) are explained without a gender', () => {
  const mama = sentence('adult-u01-005').words.find((w) => w.w === 'मम')!;
  assert.equal(mama.stem, 'asmad');
  assert.equal(grammar(mama, 'en'), 'genitive (of), singular');
  assert.equal(grammar(mama, 'hi'), 'षष्ठी (सम्बन्ध), एकवचन');
  const tvam = items.flatMap((i) => ('words' in i ? i.words : [])).find((w) => w.stem === 'yuzmad' && w.case === 1)!;
  assert.ok(!/masculine|feminine|neuter/.test(grammar(tvam, 'en')));
});

test('"why" walks from the role to the form', () => {
  const [, phalam, khadati] = sentence('adult-u03-007').words;
  assert.equal(whyForm(phalam, 'en'), 'the object of the verb → neuter, accusative (object), singular → फलम्');
  assert.equal(role(khadati, 'en'), 'the verb agrees with its doer');
  assert.ok(whyForm(khadati, 'hi').startsWith('क्रिया'));
  assert.equal(explainSentence(sentence('adult-u03-007'), 'en').length, 3);
});

test('tap-a-word: sentence words line up with their analysis even when spelled ं vs म्', () => {
  const words = sentenceWords(sentence('adult-u01-009')); // अहं छात्रः अस्मि। (analysed as अहम्)
  assert.deepEqual(words.map((w) => w.text), ['अहं', 'छात्रः', 'अस्मि']);
  assert.equal(words[0].word?.w, 'अहम्');
  assert.equal(findWord('अहं', [sentence('adult-u01-009')])?.w, 'अहम्');
});

test('sentence words keep the punctuation that follows them', () => {
  const at = (sa: string) => sentenceWords({ sa, words: [] }).map((w) => [w.text, w.after]);
  assert.deepEqual(at('नमस्ते। भवतः नाम किम्?'), [['नमस्ते', '।'], ['भवतः', ''], ['नाम', ''], ['किम्', '?']]);
  assert.deepEqual(at('आम्, अहं छात्रः अस्मि।'), [['आम्', ','], ['अहं', ''], ['छात्रः', ''], ['अस्मि', '।']]);
});
