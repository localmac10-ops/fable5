// Logic of the on-screen Devanagari keyboard (components/lesson/SanskritKeyboard.tsx).
// Vowel keys are "smart": after a consonant they add the vowel sign (क + आ → का), and after a
// consonant with virāma they replace it (क् + आ → का, क् + अ → क).

export const VOWELS = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ॠ', 'ऌ', 'ए', 'ऐ', 'ओ', 'औ'];

export const SIGN_OF: Record<string, string> = {
  आ: 'ा', इ: 'ि', ई: 'ी', उ: 'ु', ऊ: 'ू', ऋ: 'ृ', ॠ: 'ॄ', ऌ: 'ॢ', ए: 'े', ऐ: 'ै', ओ: 'ो', औ: 'ौ',
};

export const SIGNS: { key: string; name: string }[] = [
  { key: '्', name: 'virāma' },
  { key: 'ं', name: 'anusvāra' },
  { key: 'ः', name: 'visarga' },
  { key: 'ँ', name: 'candrabindu' },
  { key: 'ऽ', name: 'avagraha' },
];

/**
 * The keyboard, row by row, ten columns wide like a phone keyboard. Vowels and signs come first,
 * then the consonants in their traditional order, two vargas to a row. The last two rows are
 * shorter: the keyboard adds the delete key and the space bar there.
 */
export const VOWEL_ROW = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ए', 'ऐ', 'ओ', 'औ'];
export const SIGN_ROW = ['ऋ', 'ॠ', 'ऌ', '्', 'ं', 'ः', 'ँ', 'ऽ'];
export const CONSONANT_ROWS = [
  ['क', 'ख', 'ग', 'घ', 'ङ', 'च', 'छ', 'ज', 'झ', 'ञ'],
  ['ट', 'ठ', 'ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न'],
  ['प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व', 'ह'],
  ['श', 'ष', 'स', 'क्ष', 'त्र', 'ज्ञ', 'श्र'],
];

/** Devanagari numerals (Akṣara unit 10 asks for them). */
export const DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

const CONSONANT = '[\\u0915-\\u0939\\u0958-\\u095f]\\u093c?';
const ENDS_IN_CONSONANT = new RegExp(`${CONSONANT}$`);
const ENDS_IN_DEAD_CONSONANT = new RegExp(`${CONSONANT}\\u094d$`);

export type KeyContext = 'free' | 'consonant' | 'dead';

/** What the text ends with, which decides what a vowel key does. */
export function keyContext(value: string): KeyContext {
  if (ENDS_IN_DEAD_CONSONANT.test(value)) return 'dead';
  if (ENDS_IN_CONSONANT.test(value)) return 'consonant';
  return 'free';
}

/** The label a vowel key shows in this context (◌ा after a consonant). */
export function vowelLabel(vowel: string, ctx: KeyContext): string {
  return ctx !== 'free' && vowel !== 'अ' ? `◌${SIGN_OF[vowel]}` : vowel;
}

/** The text after pressing a key. */
export function pressKey(value: string, key: string): string {
  if (!VOWELS.includes(key)) return value + key;
  const ctx = keyContext(value);
  if (ctx === 'free') return value + key;
  const base = ctx === 'dead' ? value.slice(0, -1) : value;
  return key === 'अ' ? base : base + SIGN_OF[key];
}

/** Deletes the last character (code point). */
export function backspace(value: string): string {
  return [...value].slice(0, -1).join('');
}

/** Can `text` be typed on the on-screen keyboard (with the numeral row when `digits`)? */
export function canType(text: string, digits = true): boolean {
  const vowelOf: Record<string, string> = Object.fromEntries(Object.entries(SIGN_OF).map(([v, sign]) => [sign, v]));
  const keys = new Set([...VOWELS, ...CONSONANT_ROWS.flat(), ...SIGNS.map((x) => x.key), ' ', ...(digits ? DIGITS : [])]);
  const target = text.normalize('NFC');
  let typed = '';
  for (const ch of target) {
    const key = vowelOf[ch] ?? ch;
    if (!keys.has(key)) return false;
    typed = pressKey(typed, key);
  }
  return typed === target;
}
