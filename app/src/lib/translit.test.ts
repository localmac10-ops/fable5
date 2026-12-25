import assert from 'node:assert/strict';
import { test } from 'node:test';

import rawPack from '../content/pack.json' with { type: 'json' };
import { HELP_SCRIPTS, readingOf } from './translit.ts';
import type { Pack } from './types.ts';

test('reading help: the same word in each script', () => {
  assert.equal(readingOf('नमस्ते', 'iast'), 'namaste');
  assert.equal(readingOf('नमस्ते', 'telugu'), 'నమస్తే');
  assert.equal(readingOf('नमस्ते', 'bengali'), 'নমস্তে');
  assert.equal(readingOf('कृष्णः', 'gurmukhi').normalize('NFC'), 'ਕ੍ਰਿਸ਼੍\u200cਣਃ'.normalize('NFC')); // ਰ under its letter, ਣ after a visible halant
  assert.equal(readingOf('रामः', 'iast', 'rāmaḥ'), 'rāmaḥ');
});

test('reading help never leaves Devanagari letters in another script', () => {
  const words = (rawPack as unknown as Pack).units.flatMap((u) => u.items.flatMap((i) => ('sa' in i ? [i.sa] : [])));
  for (const script of HELP_SCRIPTS) {
    // The daṇḍa (।) is shared by Indian scripts.
    for (const w of words) assert.doesNotMatch(readingOf(w, script), /[\u0900-\u0963\u0966-\u097f]/, `${w} in ${script}`);
  }
});
