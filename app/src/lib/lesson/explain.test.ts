/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import pack from '../../content/pack.json' with { type: 'json' };
import { explainSentence, findWord, grammar, joinRule, role, sentenceWords, whyForm } from '../explain.ts';
import { lexeme } from '../kc.ts';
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
  assert.equal(words[0].words[0]?.w, 'अहम्');
  assert.equal(findWord('अहं', [sentence('adult-u01-009')])?.w, 'अहम्');
});

test('joined text: one written word shows the words inside it', () => {
  const [ravi, , na] = sentenceWords(
    { sa: 'रविः अस्ति। न अहम्।', words: ['रविः', 'अस्ति', 'न', 'अहम्'].map((w) => ({ w, iast: '' })), joined: 'रविरस्ति। नाहम्।', chunks: [[0, 1], [2, 3]] },
    true,
  );
  assert.deepEqual([ravi.text, ravi.after, ravi.words.map((w) => w.w)], ['रविरस्ति', '।', ['रविः', 'अस्ति']]);
  assert.equal(na, undefined);
});

test('every joining rule used in the course is explained in both languages', () => {
  const pairs = items.flatMap((i) => ('pairs' in i ? (i.pairs ?? []) : []));
  assert.ok(Object.keys(joinRule).length >= 19);
  for (const p of pairs) for (const lang of ['en', 'hi'] as const) assert.ok(joinRule[p.rule]?.[lang], p.rule);
});

test('sentence words keep the punctuation that follows them', () => {
  const at = (sa: string) => sentenceWords({ sa, words: [] }).map((w) => [w.text, w.after]);
  assert.deepEqual(at('नमस्ते। भवतः नाम किम्?'), [['नमस्ते', '।'], ['भवतः', ''], ['नाम', ''], ['किम्', '?']]);
  assert.deepEqual(at('आम्, अहं छात्रः अस्मि।'), [['आम्', ','], ['अहं', ''], ['छात्रः', ''], ['अस्मि', '।']]);
});

test('"to do" and "having done" forms are explained as forms that never change', () => {
  const words = items.flatMap((i) => ('words' in i ? i.words : []));
  const gantum = words.find((w) => w.krt === 'tumun')!;
  const krtva = words.find((w) => w.krt === 'ktvA')!;
  assert.equal(grammar(gantum, 'en'), 'infinitive (to do)');
  assert.equal(grammar(krtva, 'hi'), 'क्त्वा/ल्यप् (करके)');
  for (const w of [gantum, krtva]) for (const lang of ['en', 'hi'] as const) assert.ok(role(w, lang) && whyForm(w, lang).endsWith(w.w));
});

test('participles and the passive are explained in both languages', () => {
  const words = items.flatMap((i) => ('words' in i ? i.words : []));
  const forms = ['ktavatu', 'kta', 'Satf', 'tavya', 'anIyar'].map((k) => words.find((w) => w.krt === k)!);
  const passive = words.find((w) => w.passive)!;
  assert.match(grammar(forms[0], 'en'), /masculine, nominative .*singular/);
  assert.match(grammar(passive, 'en'), /passive/);
  for (const w of [...forms, passive]) for (const lang of ['en', 'hi'] as const) assert.ok(grammar(w, lang) && role(w, lang) && whyForm(w, lang).endsWith(w.w));
});

test('causative verbs and "someone, something" are explained, and are words of their own', () => {
  const base = { w: 'पाठयति', iast: '', dhatu: '01.0381', lakara: 'lat', person: 3, num: 1 } as const;
  assert.equal(grammar({ ...base, causative: true }, 'en'), 'present, causative (has it done), 3rd person (he/she/it/they), singular');
  assert.match(grammar({ ...base, causative: true }, 'hi'), /णिजन्त/);
  assert.notEqual(lexeme({ ...base, causative: true }), lexeme(base));
  const kah = { w: 'कः', iast: '', stem: 'kim', g: 'm', case: 1, num: 1 } as const;
  assert.equal(grammar({ ...kah, cit: true }, 'en'), 'masculine, nominative (doer), singular, with चित् (some-)');
  assert.notEqual(lexeme({ ...kah, cit: true }), lexeme(kah));
});

test('"having", the doer and "would have" are explained, and are words of their own', () => {
  const sense = { w: 'बुद्धिमान्', iast: '', stem: 'budDi', g: 'm', case: 1, num: 1 } as const;
  assert.match(grammar({ ...sense, matup: true }, 'en'), /having/);
  assert.notEqual(lexeme({ ...sense, matup: true }), lexeme(sense));
  const speaker = { w: 'वक्ता', iast: '', dhatu: '02.0058', krt: 'tfc', g: 'm', case: 1, num: 1 } as const;
  const said = { w: 'उक्तः', iast: '', dhatu: '02.0058', krt: 'kta', g: 'm', case: 1, num: 1 } as const;
  assert.notEqual(lexeme(speaker), lexeme(said));
  const wouldBe = { w: 'अभविष्यत्', iast: '', dhatu: '01.0001', lakara: 'lrn', person: 3, num: 1 } as const;
  assert.match(grammar(wouldBe, 'en'), /^conditional/);
  for (const w of [speaker, wouldBe]) for (const lang of ['en', 'hi'] as const) assert.ok(role(w, lang) && whyForm(w, lang).endsWith(w.w));
});

test('a prefixed verb is a word of its own: आगच्छति is not गच्छति', () => {
  const words = items.flatMap((i) => ('words' in i ? i.words : []));
  const lex = (form: string) => lexeme(words.find((w) => w.w === form)!);
  assert.equal(lex('गच्छति'), 'lex:01.1137');
  assert.equal(lex('आगच्छति'), 'lex:AN+01.1137');
});
