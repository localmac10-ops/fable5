/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { backspace, keyContext, pressKey, vowelLabel } from './keyboard.ts';

const type = (...keys: string[]) => keys.reduce(pressKey, '');

test('vowel keys add vowel signs after consonants', () => {
  assert.equal(type('ब', 'आ', 'ल', 'क', 'ः'), 'बालकः');
  assert.equal(type('प', 'ठ', 'त', 'इ'), 'पठति');
  assert.equal(type('अ', 'ह', 'ं'), 'अहं');
  assert.equal(type('इ', 'ह'), 'इह'); // a word-initial vowel stays independent
  assert.equal(type('क', ' ', 'इ'), 'क इ'); // after a space too
});

test('after virāma a vowel replaces it; अ after a live consonant does nothing', () => {
  assert.equal(type('क', '्', 'आ'), 'का');
  assert.equal(type('क', '्', 'अ'), 'क');
  assert.equal(type('क', 'अ'), 'क');
  assert.equal(type('क', '्', 'ष'), 'क्ष');
  assert.equal(type('म', '्'), 'म्');
});

test('context and labels', () => {
  assert.equal(keyContext(''), 'free');
  assert.equal(keyContext('क'), 'consonant');
  assert.equal(keyContext('क्'), 'dead');
  assert.equal(keyContext('का'), 'free');
  assert.equal(vowelLabel('आ', 'consonant'), '◌ा');
  assert.equal(vowelLabel('आ', 'free'), 'आ');
});

test('backspace deletes one code point', () => {
  assert.equal(backspace('का'), 'क');
  assert.equal(backspace(''), '');
});
