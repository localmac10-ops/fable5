// Keeps the app on one scale: components take sizes, radii and pictures from the shared sets.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import rawPack from '../content/pack.json' with { type: 'json' };
import type { Pack } from '../lib/types.ts';
import { PICTURES } from './art/pictures.ts';

const files = ['src/app', 'src/components']
  .flatMap((dir) => (fs.readdirSync(dir, { recursive: true }) as string[]).map((f) => path.join(dir, f)))
  .filter((f) => f.endsWith('.tsx'));

test('no raw font sizes, corner radii or line heights in components', () => {
  const found = files.flatMap((f) =>
    fs
      .readFileSync(f, 'utf8')
      .split('\n')
      .flatMap((line, i) => (/(fontSize|borderRadius|lineHeight): \d/.test(line) ? [`${f}:${i + 1} ${line.trim()}`] : [])),
  );
  assert.deepEqual(found, []);
});

/** "🍎🍌" → 🍎, 🍌, as components/ui.tsx draws them. */
const splitGraphemes = (s: string) => [...new Intl.Segmenter().segment(s)].map((x) => x.segment.replaceAll('\ufe0f', '')).filter((x) => x.trim() && x !== '🦜'); // the parrot is our own drawing

test('every picture in the course content is drawn (phones draw emoji differently)', () => {
  const used = (rawPack as unknown as Pack).units.flatMap((u) => u.items.flatMap((i) => ('picture' in i && i.picture ? [...splitGraphemes(i.picture)] : [])));
  assert.deepEqual([...new Set(used)].filter((p) => !(p in PICTURES)), []);
});
