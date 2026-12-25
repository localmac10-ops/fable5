/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import pack from '../../content/pack.json' with { type: 'json' };
import {
  checkSanskrit,
  checkSanskritTiles,
  checkTiles,
  checkTranslation,
  checkTyped,
  checkTypedSanskrit,
  checkWithAlternates,
  editDistance,
  endingOf,
  equivalentSanskrit,
  langTokens,
  saNormalize,
  sentenceTarget,
} from '../answer.ts';
import { detectScheme, readings, toDevanagari, toIast } from '../translit.ts';
import type { Pack, SentenceItem } from '../types.ts';

const units = (pack as Pack).units;
const sentence = (id: string) => units.flatMap((u) => u.items).find((i) => i.id === id) as SentenceItem;
const target = (id: string) => sentenceTarget(sentence(id));

// ------------------------------------------------------------ tiles (Sanskrit)

test('free word order accepts any permutation, and says the natural order is also correct', () => {
  const t = target('adult-u03-007'); // बालकः फलं खादति
  assert.equal(checkSanskritTiles(['बालकः', 'फलं', 'खादति'], t).verdict, 'correct');
  assert.equal(checkSanskritTiles(['बालकः', 'फलं', 'खादति'], t).alsoCorrect, undefined);
  const other = checkSanskritTiles(['फलं', 'खादति', 'बालकः'], t);
  assert.equal(other.verdict, 'correct');
  assert.equal(other.alsoCorrect, 'बालकः फलं खादति।');
});

test('wrong ending is wrong, not a typo; missing words are wrong', () => {
  const t = target('adult-u03-007');
  assert.ok(!checkSanskrit(['बालकम्', 'फलं', 'खादति'], t));
  assert.ok(!checkSanskrit(['बालकः', 'खादति'], t));
  assert.ok(!checkSanskrit(['बालकः', 'फलं', 'खादति', 'खादति'], t));
});

test('fixed word order requires the exact order', () => {
  const t = { ...target('adult-u03-007'), word_order: 'fixed' as const };
  assert.ok(!checkSanskrit(['फलं', 'खादति', 'बालकः'], t));
  assert.ok(checkSanskrit(['बालकः', 'फलं', 'खादति'], t));
});

// ------------------------------------------------------------ typed Sanskrit

test('typed Sanskrit: Devanagari, IAST, ITRANS and Harvard-Kyoto are all accepted', () => {
  const t = target('adult-u03-001'); // बालकः पठति।
  for (const typed of ['बालकः पठति।', 'bālakaḥ paṭhati.', 'Bālakaḥ paṭhati', 'baalakaH paThati', 'bAlakaH paThati', 'paThati bAlakaH']) {
    assert.notEqual(checkTypedSanskrit(typed, t).verdict, 'wrong', typed);
  }
  assert.equal(checkTypedSanskrit('balakah pathati', t).verdict, 'wrong'); // vowel length and visarga matter
  assert.equal(checkTypedSanskrit('bAlakam paThati', t).verdict, 'wrong'); // another case
});

test('typed Sanskrit: word-final म् and ं are the same, both ways', () => {
  const t = target('adult-u03-007'); // बालकः फलं खादति (word analysed as फलम्)
  assert.equal(checkTypedSanskrit('बालकः फलम् खादति', t).verdict, 'correct');
  assert.equal(checkTypedSanskrit('bālakaḥ phalam khādati', t).verdict, 'correct');
  assert.equal(checkTypedSanskrit('bAlakaH phalaM khAdati', t).verdict, 'correct');
  const t2 = target('adult-u01-003'); // सुप्रभातम्।
  assert.equal(checkTypedSanskrit('सुप्रभातं', t2).verdict, 'correct');
  assert.equal(checkTypedSanskrit('suprabhātaṃ', t2).verdict, 'correct');
});

test('typed Sanskrit: daṇḍa and punctuation are ignored', () => {
  const t = target('adult-u01-004'); // भवतः नाम किम्?
  assert.equal(checkTypedSanskrit('भवतः नाम किम्', t).verdict, 'correct');
  assert.equal(checkTypedSanskrit('भवतः नाम किम् ।', t).verdict, 'correct');
  assert.equal(checkTypedSanskrit('bhavataH, nAma kim?', t).verdict, 'correct');
});

test('typed Sanskrit: ITRANS ch and Harvard-Kyoto ch both understood', () => {
  const t = target('adult-u01-009'); // अहं छात्रः अस्मि।
  assert.equal(checkTypedSanskrit('ahaM chAtraH asmi', t).verdict, 'correct'); // HK ch = छ
  assert.equal(checkTypedSanskrit('aham Chaatrah asmi', t).verdict, 'wrong'); // h ≠ visarga
  assert.equal(checkTypedSanskrit('aham ChaatraH asmi', t).verdict, 'correct'); // ITRANS Ch = छ
  assert.equal(checkTypedSanskrit('ahaṃ chātraḥ asmi', t).verdict, 'correct');
});

test('typed Sanskrit: one slip inside a long stem is a typo; endings never are', () => {
  const t = { sa: 'मार्जारः', words: sentence('kids-u01-004').words };
  assert.equal(checkTypedSanskrit('मार्जारः', t).verdict, 'correct');
  assert.equal(checkTypedSanskrit('मार्जरः', t).verdict, 'typo'); // stem slip
  assert.equal(checkTypedSanskrit('मार्जारम्', t).verdict, 'wrong'); // accusative: grammar, not spelling
  assert.equal(checkTypedSanskrit('मार्जारेण', t).verdict, 'wrong');
  assert.equal(checkTypedSanskrit('मार्जरम्', t).verdict, 'wrong');
  // Short stems get no allowance.
  const g = target('kids-u01-001'); // गजः
  assert.equal(checkTypedSanskrit('गझः', g).verdict, 'wrong');
});

test('endings are what a word does not share with its other forms', () => {
  assert.equal(endingOf('बालकः', ['बालकम्', 'बालकेन', 'बालक']), 'ः');
  assert.equal(endingOf('पठति', ['पठतः', 'पठन्ति', 'पठामि']), 'ति');
  assert.equal(endingOf('नमस्ते'), 'स्ते'.slice(-2));
});

test('nasal + virāma before a consonant of its class equals anusvāra', () => {
  assert.equal(saNormalize('सन्ति'), saNormalize('संति'));
  assert.equal(saNormalize('शङ्कर'), saNormalize('शंकर'));
  assert.notEqual(saNormalize('अन्न'), saNormalize('अंन')); // न्न is not a class-nasal cluster
});

// ------------------------------------------------------------ English / Hindi

test('translations: any accepted answer, punctuation and case ignored', () => {
  const item = sentence('adult-u03-001');
  assert.ok(checkTranslation(['the', 'boy', 'is', 'reading'], item.en));
  assert.ok(checkTranslation(['लड़का', 'पढ़ता', 'है'], item.hi));
  assert.ok(!checkTranslation(['the', 'girl', 'reads'], item.en));
  assert.equal(checkTiles(['The', 'boy', 'is', 'reading'], item.en).alsoCorrect, 'The boy reads.');
});

test('typed translations: one typo in a word of 5+ letters is "watch your spelling"', () => {
  const item = sentence('adult-u03-001');
  assert.equal(checkTyped('The boy reads.', item.en).verdict, 'correct');
  assert.equal(checkTyped('the BOY reads', item.en).verdict, 'correct');
  assert.equal(checkTyped('The boy is raeding', item.en).verdict, 'typo'); // transposition
  assert.equal(checkTyped('The boy is readin', item.en).verdict, 'typo');
  assert.equal(checkTyped('The bay reads', item.en).verdict, 'wrong'); // short word: no allowance
  assert.equal(checkTyped('The boy is rexxing', item.en).verdict, 'wrong'); // two edits
  assert.equal(checkTyped('The boy', item.en).verdict, 'wrong');
});

test('typed translations: diacritics, contractions and Hindi spelling variants', () => {
  assert.equal(checkTyped('My name is Rama', sentence('adult-u01-005').en).verdict, 'correct');
  assert.equal(checkTyped("What's your name?", sentence('adult-u01-004').en).verdict, 'correct');
  assert.equal(checkTyped('मैं छात्र हूं', sentence('adult-u01-009').hi).verdict, 'correct'); // ं for ँ
  assert.equal(checkTyped('लडका पढ़ता है', sentence('adult-u03-001').hi).verdict, 'typo'); // missing nukta
  assert.deepEqual(langTokens('  Hello,   WORLD! '), ['hello', 'world']);
  // "can not", "cannot" and "can't" are the same answer.
  assert.equal(checkTyped('I can not read', ['I cannot read.']).verdict, 'correct');
  assert.equal(checkTyped("I can't read", ['I cannot read.']).verdict, 'correct');
  assert.equal(checkTyped('I cannot read', ['I can not read.']).verdict, 'correct');
});

test('edit distance counts a transposition as one edit', () => {
  assert.equal(editDistance('reading', 'raeding'), 1);
  assert.equal(editDistance('abc', 'abc'), 0);
  assert.equal(editDistance('', 'ab'), 2);
});

// ------------------------------------------------------------ transliteration

test('scheme detection and conversion', () => {
  assert.equal(detectScheme('bālakaḥ'), 'iast');
  assert.equal(detectScheme('baalakaH'), 'itrans');
  assert.equal(detectScheme('zukaH'), 'hk');
  assert.equal(detectScheme('बालकः'), 'devanagari');
  assert.equal(toDevanagari('kRSNaH', 'hk'), 'कृष्णः');
  assert.equal(toDevanagari('siṁhaḥ', 'iast'), 'सिंहः');
  assert.equal(toDevanagari('BĀLAKAḤ', 'iast'), 'बालकः');
  assert.ok(readings('chAtraH').includes('छात्रः'));
  assert.ok(readings('chAtraH').includes('चात्रः'));
  assert.equal(toIast('बालकः पठति।'), 'bālakaḥ paṭhati');
});

// ------------------------------------------------------------ names and equally-right Sanskrit

test('English name spellings: Ram / Raam / Rāma, Seeta / Sītā … are the same name', () => {
  assert.equal(checkTyped('Ram eats.', sentence('adult-u03-003').en).verdict, 'correct'); // Rāma eats.
  assert.equal(checkTyped('Raam is eating', sentence('adult-u03-003').en).verdict, 'correct');
  assert.equal(checkTyped('Seeta writes', sentence('adult-u03-004').en).verdict, 'correct');
  assert.equal(checkTyped('My name is Seetha', sentence('adult-u01-007').en).verdict, 'correct');
  assert.deepEqual(langTokens("Kṛṣṇa and Arjun met Meera, Geeta and Vijaya"), ['krishna', 'and', 'arjuna', 'met', 'mira', 'gita', 'and', 'vijay']);
  assert.deepEqual(langTokens("Ram's book"), langTokens("Rāma's book"));
  assert.equal(checkTyped('Shyam eats', sentence('adult-u03-003').en).verdict, 'wrong');
});

test('Marathi: spoken and written forms, two words for one, and two encodings of ऱ्या are the same answer', () => {
  assert.equal(checkTyped('माझं घर कोठे आहे', ['माझे घर कुठे आहे?']).verdict, 'correct');
  assert.equal(checkTyped('होय, तो मित्रासोबत येथे येतो', ['हो, तो मित्राबरोबर इथे येतो.']).verdict, 'correct');
  assert.equal(checkTyped('दुसर\u094d\u200dया दिवशी', ['दुसऱ्या दिवशी']).verdict, 'correct');
  assert.equal(checkTyped('मी घरी नाही', ['मी घरी आहे.']).verdict, 'wrong');
  assert.deepEqual(langTokens('मैं नहीं हूँ'), ['मैं', 'नहीं', 'हूं']); // Hindi is left alone
  assert.equal(checkTyped('मला संस्कृत वाचता येतं', sentence('adult-u70-016').mr).verdict, 'correct');
});

test('Punjabi: careful and everyday spelling are the same answer; other words are not', () => {
  const ok = (given: string, accepted: string) => assert.equal(checkTyped(given, [accepted]).verdict, 'correct', `${given} = ${accepted}`);
  ok('ਉਸਦਾ ਨਾਮ ਕੀ ਹੈ', 'ਉਸ ਦਾ ਨਾਂ ਕੀ ਹੈ?');
  ok('ਮੁੰਡਾ ਘਰ ਵਿਚ ਪੜਦਾ ਹੈ', 'ਮੁੰਡਾ ਘਰ ਵਿੱਚ ਪੜ੍ਹਦਾ ਹੈ।');
  ok('ਉਹ ਬਜਾਰ ਜਾਏਗਾ', 'ਉਹ ਬਜ਼ਾਰ ਜਾਵੇਗਾ।');
  ok('ਮੈਂ ਵੇਖਦਾ ਹਾਂ', 'ਮੈਂ ਦੇਖਦਾ ਹਾਂ।');
  ok("ਕਿਤਾਬ ਮੇਜ਼ 'ਤੇ ਹੈ", 'ਕਿਤਾਬ ਮੇਜ਼ ਉੱਤੇ ਹੈ।');
  ok('ਰਾਮ ਤੇ ਸੀਤਾ', 'ਰਾਮ ਅਤੇ ਸੀਤਾ');
  ok('\u0a36\u0a47\u0a30', '\u0a38\u0a3c\u0a47\u0a30'); // ਸ਼ in one piece and in two
  const no = (given: string, accepted: string) => assert.equal(checkTyped(given, [accepted]).verdict, 'wrong', `${given} ≠ ${accepted}`);
  no('ਕਿਤਾਬ ਮੇਜ਼ ਅਤੇ ਹੈ', 'ਕਿਤਾਬ ਮੇਜ਼ ਉੱਤੇ ਹੈ।');
  no('ਸੇਰ', 'ਸ਼ੇਰ');
  no('ਮੁੰਡਾ ਆਇਆ', 'ਕੁੜੀ ਆਈ');
  assert.equal(checkTyped('ਜੋ ਰੋਜ ਪੜਦਾ ਹੈ ਉਹ ਵਿਦਵਾਨ ਬਣਦਾ ਹੈ', sentence('adult-u70-015').pa).verdict, 'correct');
});

const who = (id: string, sa: string, sa_iast: string, en: string[], hi: string[], words: SentenceItem['words'] = []): SentenceItem => ({
  id, type: 'translate', sa, sa_iast, en, hi, mr: [], pa: [], words, word_order: 'free', source: 'test', status: 'draft',
});

test('equivalentSanskrit: other items whose accepted translations include the prompt', () => {
  const all = units.flatMap((u) => u.items);
  const name = sentence('adult-u01-004'); // भवतः नाम किम्? — "What is your name?"
  assert.deepEqual(equivalentSanskrit(name, all, 'en').map((i) => i.id), ['adult-u01-006']); // भवत्याः नाम किम्?
  assert.deepEqual(equivalentSanskrit(name, all, 'hi').map((i) => i.id), ['adult-u01-006']);
  assert.deepEqual(equivalentSanskrit(sentence('adult-u01-006'), all, 'en').map((i) => i.id), ['adult-u01-004']);
  assert.deepEqual(equivalentSanskrit(sentence('adult-u03-001'), all, 'en'), []);

  const m = who('t-1', 'भवान् कः?', 'bhavān kaḥ?', ['Who are you?'], ['आप कौन हैं?']);
  const f = who('t-2', 'भवती का?', 'bhavatī kā?', ['Who are you?', 'Who are you (to a woman)?'], ['आप कौन हैं?']);
  const same = who('t-3', 'कः भवान्', 'kaḥ bhavān', ['Who are you?'], ['आप कौन हैं?']); // same sentence, other order
  assert.deepEqual(equivalentSanskrit(m, [m, f, same], 'en').map((i) => i.id), ['t-2']);
  assert.deepEqual(equivalentSanskrit(f, [m, f], 'hi').map((i) => i.id), ['t-1']);
});

test('an equivalent Sanskrit answer is correct, with the item\'s own sentence as "also correct"', () => {
  const m = who('t-1', 'भवान् कः?', 'bhavān kaḥ?', ['Who are you?'], ['आप कौन हैं?']);
  const f = who('t-2', 'भवती का?', 'bhavatī kā?', ['Who are you?'], ['आप कौन हैं?']);
  const alts = equivalentSanskrit(m, [m, f], 'en').map(sentenceTarget);
  const typed = checkWithAlternates((t) => checkTypedSanskrit('bhavatI kA', t), sentenceTarget(m), alts);
  assert.deepEqual(typed, { verdict: 'correct', alsoCorrect: 'भवान् कः?' });
  const tiles = checkWithAlternates((t) => checkSanskritTiles(['का', 'भवती'], t), sentenceTarget(m), alts);
  assert.deepEqual(tiles, { verdict: 'correct', alsoCorrect: 'भवान् कः?' });
  assert.equal(checkWithAlternates((t) => checkTypedSanskrit('भवती कः', t), sentenceTarget(m), alts).verdict, 'wrong');
  assert.deepEqual(checkWithAlternates((t) => checkTypedSanskrit('भवान् कः', t), sentenceTarget(m), alts), { verdict: 'correct' });
});
