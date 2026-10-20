// Transliteration helpers on top of Sanscript (PRD §6.5–6.6): learners may type Sanskrit in
// Devanagari or in any of three Roman schemes (IAST, ITRANS, Harvard-Kyoto).

import Sanscript from '@indic-transliteration/sanscript';

export type RomanScheme = 'iast' | 'itrans' | 'hk';
export type InputScheme = RomanScheme | 'devanagari';

export const ROMAN_SCHEMES: RomanScheme[] = ['iast', 'itrans', 'hk'];

export const SCHEME_NAMES: Record<InputScheme, string> = {
  iast: 'IAST',
  itrans: 'ITRANS',
  hk: 'Harvard-Kyoto',
  devanagari: 'देवनागरी',
};

const DEVANAGARI = /[ऀ-ॿ]/;
const IAST_MARKS = /[āīūṛṝḷḹṅñṭḍṇśṣṃṁḥĀĪŪṚṜḶḸṄÑṬḌṆŚṢṂṀḤ]|r̥|l̥/;
// Sequences that only make sense in ITRANS (HK writes these sounds differently).
const ITRANS_MARKS = /aa|ii|uu|RR[iI]|LL[iI]|sh|Sh|~n|~N|\.h|\.m|\.n|\.N|chh|Ch|GY|JN|\^|x/;
// Letters that only make sense in Harvard-Kyoto.
const HK_MARKS = /[zGJ]|S(?!h)|(^|[^R])R([^RIi^]|$)/;

export function hasDevanagari(s: string): boolean {
  return DEVANAGARI.test(s);
}

/** Best guess at the scheme a learner is typing in (for the live preview). */
export function detectScheme(text: string): InputScheme {
  if (hasDevanagari(text)) return 'devanagari';
  if (IAST_MARKS.test(text.normalize('NFC'))) return 'iast';
  if (ITRANS_MARKS.test(text)) return 'itrans';
  if (HK_MARKS.test(text)) return 'hk';
  return 'hk'; // plain ASCII: HK and ITRANS agree on almost everything; HK is the simpler reading
}

/** Tidy IAST variants (ISO 15919 ṛ/ṁ, uppercase) into what Sanscript's IAST expects. */
function tidyIast(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .replace(/r̥̄/g, 'ṝ')
    .replace(/r̥/g, 'ṛ')
    .replace(/l̥̄/g, 'ḹ')
    .replace(/l̥/g, 'ḷ')
    .replace(/ṁ/g, 'ṃ')
    .replace(/ē/g, 'e')
    .replace(/ō/g, 'o');
}

/** Converts learner input to Devanagari. Devanagari input is returned unchanged (NFC). */
export function toDevanagari(text: string, scheme: InputScheme = detectScheme(text)): string {
  if (scheme === 'devanagari' || hasDevanagari(text)) return text.normalize('NFC');
  const src = scheme === 'iast' ? tidyIast(text) : text;
  return Sanscript.t(src, scheme, 'devanagari').normalize('NFC');
}

/**
 * Every Devanagari reading of a typed answer. Roman input is read in all three schemes, so a
 * learner who mixes conventions (or whom we mis-detect) is still understood.
 */
export function readings(text: string): string[] {
  if (hasDevanagari(text)) return [text.normalize('NFC')];
  return [...new Set(ROMAN_SCHEMES.map((s) => toDevanagari(text, s)))];
}

/** Devanagari → IAST, for romanizing forms that have no stored IAST (e.g. distractors). */
export function toIast(deva: string): string {
  return Sanscript.t(deva.normalize('NFC'), 'devanagari', 'iast').replace(/\|+/g, '').trim();
}
