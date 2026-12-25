// Answer checking (PRD §6.6).
//
// Sanskrit:
// - typed answers may be Devanagari or Roman (IAST / ITRANS / Harvard-Kyoto, see translit.ts);
// - free word order: any permutation is correct when the item allows it (case endings carry
//   the grammar); the natural order is then shown as "also correct";
// - word-final म् and ं are the same; so are a nasal + virāma and ं before a consonant of its class;
// - daṇḍa and punctuation are ignored;
// - endings are never typos: रामः vs रामम् is a grammar error. A single slip is forgiven only
//   inside a long stem, with the ending exactly right, and never when the result is another
//   form of the same word.
//
// The learner's language: case, punctuation and spacing are ignored; any accepted answer counts; one
// typo is forgiven in each word of 5+ letters (verdict 'typo': correct, "watch your spelling").

import { readings } from './translit.ts';
import type { Item, Lang, SentenceItem, Word } from './types.ts';

export type Verdict = 'correct' | 'typo' | 'wrong';

export type CheckResult = {
  verdict: Verdict;
  /** The canonical answer, when the learner's correct answer differs from it (other order or alternate). */
  alsoCorrect?: string;
};

/** What a Sanskrit answer is checked against. */
export type SanskritTarget = { sa: string; word_order?: 'free' | 'fixed'; words?: Word[] };

// ---------------------------------------------------------------- shared

const LATIN_PUNCT = /[?!.,;:"“”‘’'()[\]{}\-–—…/\\|*_~`«»¡¿।॥]/g;
const SA_PUNCT = /[?!.,;:"“”‘’'()[\]{}\-–—…/\\|*_~`«»।॥\u200c\u200d]/g;

/** Splits a sentence into words, dropping punctuation (keeps original spelling and case). */
export function tokens(s: string): string[] {
  return s.normalize('NFC').replace(SA_PUNCT, ' ').split(/\s+/).filter(Boolean);
}

/** Optimal string alignment distance (Levenshtein + adjacent transposition), on code points. */
export function editDistance(a: string, b: string): number {
  const x = [...a];
  const y = [...b];
  const d: number[][] = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      const cost = x[i - 1] === y[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[x.length][y.length];
}

const len = (s: string) => [...s].length;

// ---------------------------------------------------------------- the learner's language

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/n't\b/g, ' not'],
  [/'m\b/g, ' am'],
  [/'re\b/g, ' are'],
  [/'ll\b/g, ' will'],
  [/'ve\b/g, ' have'],
  [/\b(it|he|she|what|who|that|there|here|where|how|this)'s\b/g, '$1 is'],
];

/** Common spellings of names in English answers, mapped to one form (after diacritics are stripped). */
export const NAME_ALIASES: Record<string, string> = {
  ram: 'rama', raam: 'rama',
  seeta: 'sita', seetha: 'sita',
  geeta: 'gita', geetha: 'gita',
  meera: 'mira',
  krsna: 'krishna', krishn: 'krishna',
  arjun: 'arjuna',
  ravi: 'ravi',
  anu: 'anu',
  vijaya: 'vijay',
};

/** Marathi words with two everyday forms, mapped to one. */
const MARATHI_ALIASES: Record<string, string> = {
  कोठे: 'कुठे', कोठून: 'कुठून', येथे: 'इथे', तेथे: 'तिथे', केव्हा: 'कधी', होय: 'हो', दररोज: 'रोज',
  कुणी: 'कोणी', कुणाला: 'कोणाला', कुणाचा: 'कोणाचा', कुणाची: 'कोणाची', कुणाचे: 'कोणाचे', रवि: 'रवी',
};

/** Marathi: माझं = माझे (spoken and written), मित्रासोबत = मित्राबरोबर. */
function marathiWord(w: string): string {
  const x = w.replace(/([क-ह])ं$/, '$1े').replace(/(.)सोबत$/, '$1बरोबर');
  return MARATHI_ALIASES[x] ?? x;
}

/**
 * Punjabi: signs that careful and everyday spelling use differently (ਵਿੱਚ / ਵਿਚ, ਖ਼ਤ / ਖਤ, ਪੜ੍ਹਦਾ / ਪੜਦਾ, ਮੁੰਡਾ / ਮੁਂਡਾ),
 * case words written apart or together (ਉਸ ਦਾ / ਉਸਦਾ), and pairs with one meaning (ਦੇਖ / ਵੇਖ, ਜਾਵੇਗਾ / ਜਾਏਗਾ).
 */
const PUNJABI: [RegExp, string][] = [
  [/([ਖਗਜਫਲ])਼/g, '$1'],
  [/ੱ|੍ਹ/g, ''],
  [/ੰ/g, 'ਂ'],
  [/ਠਂਢ/g, 'ਠਂਡ'],
  [/(^|[^ਁ-ੴ])(ਉਸ|ਇਸ|ਕਿਸ|ਜਿਸ)(?=(ਦਾ|ਦੀ|ਦੇ|ਦੀਆਂ|ਨੂਂ|ਨੇ|ਤੋਂ|ਵਿਚ|ਨਾਲ|ਲਈ)([^ਁ-ੴ]|$))/g, '$1$2 '],
  [/(^|[^ਁ-ੴ])ਵੇਖ/g, '$1ਦੇਖ'],
  [/(^|[^ਁ-ੴ])ਬੀਮਾਰ/g, '$1ਬਿਮਾਰ'],
  [/(^|[^ਁ-ੴ])ਨਾਮ(?![ਁ-ੴ])/g, '$1ਨਾਂ'],
  [/([ਾੀੋੇਆ])ਏ(ਂ?)ਗ/g, '$1ਵੇ$2ਗ'],
];

/** Punjabi ਤੇ is short for both ਅਤੇ (and) and ਉੱਤੇ (on), which are not the same word. */
const shortTe = (a: string, b: string) => a === 'ਤੇ' && (b === 'ਅਤੇ' || b === 'ਉਤੇ');
const sameWord = (a: string, b: string) => a === b || shortTe(a, b) || shortTe(b, a);

/** Normalizes an answer in the learner's language into comparable words. */
export function langTokens(s: string): string[] {
  let x = s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC'); // Rāma → Rama, Kṛṣṇa → Krsna
  x = x.toLowerCase().replace(/[’‘`]/g, "'");
  for (const [re, to] of CONTRACTIONS) x = x.replace(re, to);
  x = x.replace(/[a-z]+/g, (w) => NAME_ALIASES[w] ?? w); // Ram / Raam / Rama → rama (also in "Ram's")
  x = x.replace(/ँ/g, 'ं'); // Hindi: candrabindu and anusvāra are interchangeable in typing (हूँ / हूं)
  x = x.replace(/[\u200c\u200d]/g, '').replace(/ऱ/g, 'र'); // Marathi: दुसऱ्या has two encodings (ऱ्य / र्‍य)
  for (const [re, to] of PUNJABI) x = x.replace(re, to);
  return x.replace(LATIN_PUNCT, ' ').split(/\s+/).filter(Boolean).map(marathiWord);
}

export function normalize(s: string): string {
  return langTokens(s).join(' ');
}

function compareLang(given: string[], accepted: string[]): Verdict {
  if (given.length !== accepted.length) return 'wrong';
  let typo = false;
  for (let i = 0; i < given.length; i++) {
    if (sameWord(given[i], accepted[i])) continue;
    if (len(accepted[i]) >= 5 && editDistance(given[i], accepted[i]) <= 1) typo = true;
    else return 'wrong';
  }
  return typo ? 'typo' : 'correct';
}

/** A typed translation. One typo per word of 5+ letters is forgiven. */
export function checkTyped(answer: string, accepted: string[]): CheckResult {
  return checkLang(langTokens(answer), accepted, true);
}

/** A translation built from tiles (no typos possible). */
export function checkTranslation(answer: string[], accepted: string[]): boolean {
  return checkTiles(answer, accepted).verdict === 'correct';
}

export function checkTiles(answer: string[], accepted: string[]): CheckResult {
  return checkLang(langTokens(answer.join(' ')), accepted, false);
}

function checkLang(given: string[], accepted: string[], typos: boolean): CheckResult {
  let best: Verdict = 'wrong';
  let at = -1;
  accepted.forEach((a, i) => {
    const v = compareLang(given, langTokens(a));
    if ((v === 'correct' && best !== 'correct') || (v === 'typo' && typos && best === 'wrong')) {
      best = v;
      at = i;
    }
  });
  if (best === 'wrong') return { verdict: 'wrong' };
  return at > 0 ? { verdict: best, alsoCorrect: accepted[0] } : { verdict: best };
}

// ---------------------------------------------------------------- Sanskrit

const NASAL_BEFORE_CLASS = /ङ्(?=[कखगघ])|ञ्(?=[चछजझ])|ण्(?=[टठडढ])|न्(?=[तथदध])|म्(?=[पफबभ])/g;

/** Canonical spelling of one Sanskrit word for comparison. */
export function saNormalize(word: string): string {
  return word.normalize('NFC').replace(SA_PUNCT, '').replace(NASAL_BEFORE_CLASS, 'ं').replace(/म्$/, 'ं');
}

export function saTokens(s: string): string[] {
  return tokens(s).map(saNormalize).filter(Boolean);
}

/** Same word, allowing the म्/ं spelling difference? */
export function sameSanskrit(a: string, b: string): boolean {
  return saNormalize(a) === saNormalize(b);
}

/** Pairs each word of a sentence with its analysis (by position, else by spelling). */
export function alignWords(item: { sa: string; words: Word[] }): (Word | undefined)[] {
  const toks = tokens(item.sa);
  if (toks.length === item.words.length) return item.words;
  const left = [...item.words];
  return toks.map((t) => {
    const i = left.findIndex((w) => sameSanskrit(w.w, t));
    return i >= 0 ? left.splice(i, 1)[0] : undefined;
  });
}

/**
 * The ending of a word: what follows the part shared with all its other forms. Without known
 * forms, the last two characters are treated as the ending.
 */
export function endingOf(word: string, forms: string[] = []): string {
  const w = [...word];
  const others = forms.map((f) => [...saNormalize(f)]).filter((f) => f.join('') !== w.join(''));
  let stem = others.length ? w.length : Math.max(0, w.length - 2);
  for (const f of others) {
    let k = 0;
    while (k < stem && k < f.length && f[k] === w[k]) k++;
    stem = k;
  }
  stem = Math.min(stem, w.length - 1); // the ending is at least the last character
  return w.slice(stem).join('');
}

const MIN_STEM = 5; // code points; shorter stems get no typo allowance

type Expected = { norm: string; ending: string; forms: Set<string> };

function expected(target: SanskritTarget): Expected[] {
  const words = target.words ? alignWords({ sa: target.sa, words: target.words }) : [];
  return tokens(target.sa).map((t, i) => {
    const norm = saNormalize(t);
    const forms = (words[i]?.distractors ?? []).map(saNormalize);
    return { norm, ending: endingOf(norm, forms), forms: new Set(forms) };
  });
}

function wordVerdict(given: string, exp: Expected, typos: boolean): Verdict {
  if (given === exp.norm) return 'correct';
  if (!typos || exp.forms.has(given)) return 'wrong'; // another form of the word: a grammar error
  const stemLen = len(exp.norm) - len(exp.ending);
  if (stemLen < MIN_STEM || !given.endsWith(exp.ending)) return 'wrong';
  const gStem = [...given].slice(0, len(given) - len(exp.ending)).join('');
  const eStem = [...exp.norm].slice(0, stemLen).join('');
  return editDistance(gStem, eStem) <= 1 ? 'typo' : 'wrong';
}

function matchSanskrit(given: string[], target: SanskritTarget, typos: boolean): { verdict: Verdict; reordered: boolean } {
  const exp = expected(target);
  if (given.length !== exp.length) return { verdict: 'wrong', reordered: false };
  if (target.word_order !== 'free') {
    const vs = given.map((g, i) => wordVerdict(g, exp[i], typos));
    return { verdict: vs.includes('wrong') ? 'wrong' : vs.includes('typo') ? 'typo' : 'correct', reordered: false };
  }
  // Free order: exact matches first, then single slips.
  const slot: number[] = given.map(() => -1);
  const used = new Set<number>();
  given.forEach((g, i) => {
    const j = exp.findIndex((e, k) => !used.has(k) && e.norm === g);
    if (j >= 0) {
      slot[i] = j;
      used.add(j);
    }
  });
  let typo = false;
  for (let i = 0; i < given.length; i++) {
    if (slot[i] >= 0) continue;
    const j = exp.findIndex((e, k) => !used.has(k) && wordVerdict(given[i], e, typos) === 'typo');
    if (j < 0) return { verdict: 'wrong', reordered: false };
    slot[i] = j;
    used.add(j);
    typo = true;
  }
  return { verdict: typo ? 'typo' : 'correct', reordered: slot.some((j, i) => j !== i) };
}

function sanskritResult(m: { verdict: Verdict; reordered: boolean }, target: SanskritTarget): CheckResult {
  if (m.verdict === 'wrong') return { verdict: 'wrong' };
  return m.reordered ? { verdict: m.verdict, alsoCorrect: target.sa } : { verdict: m.verdict };
}

/** The learner built the Sanskrit sentence from tiles. */
export function checkSanskritTiles(answer: string[], target: SanskritTarget): CheckResult {
  return sanskritResult(matchSanskrit(answer.map(saNormalize).filter(Boolean), target, false), target);
}

/** Back-compat boolean form of checkSanskritTiles. */
export function checkSanskrit(answer: string[], target: SanskritTarget): boolean {
  return checkSanskritTiles(answer, target).verdict === 'correct';
}

/** The learner typed Sanskrit (Devanagari, IAST, ITRANS or Harvard-Kyoto). */
export function checkTypedSanskrit(answer: string, target: SanskritTarget): CheckResult {
  const rank: Record<Verdict, number> = { correct: 2, typo: 1, wrong: 0 };
  let best = { verdict: 'wrong' as Verdict, reordered: false };
  for (const reading of readings(answer)) {
    const m = matchSanskrit(saTokens(reading), target, true);
    if (rank[m.verdict] > rank[best.verdict]) best = m;
  }
  return sanskritResult(best, target);
}

/** The accepted answers of an item, normalized once: every level compares its prompts with the whole pack. */
const normalized = new WeakMap<string[], string[]>();
function normalizedAnswers(answers: string[]): string[] {
  let n = normalized.get(answers);
  if (!n) normalized.set(answers, (n = answers.map(normalize)));
  return n;
}

/** Convenience for sentence items. */
export function sentenceTarget(item: SentenceItem): SanskritTarget {
  return { sa: item.sa, word_order: item.word_order, words: item.words };
}

/**
 * Other sentences that are equally right for an item's prompt: items whose accepted
 * translations (in `lang`) include the prompt shown for `item` (its first translation). One
 * prompt can stand for several Sanskrit sentences that differ in gender or
 * politeness ("What is your name?" → भवतः / भवत्याः नाम किम्?). Sentences `item` already accepts are left out.
 */
export function equivalentSanskrit(item: SentenceItem, allItems: Item[], lang: Lang): SentenceItem[] {
  const prompt = item[lang][0];
  if (!prompt) return [];
  const key = normalize(prompt);
  const own = sentenceTarget(item);
  const seen = new Set<string>();
  const out: SentenceItem[] = [];
  for (const o of allItems) {
    if ((o.type !== 'translate' && o.type !== 'picture_choice') || o.id === item.id) continue;
    if (!normalizedAnswers(o[lang]).includes(key)) continue;
    const k = saTokens(o.sa).join(' ');
    // Skip sentences the item already accepts (the same words, or another order of free words).
    if (seen.has(k) || checkSanskritTiles(tokens(o.sa), own).verdict !== 'wrong') continue;
    seen.add(k);
    out.push(o);
  }
  return out;
}

/**
 * Checks a Sanskrit answer against the item's own sentence, then against equivalent sentences.
 * An equivalent answer is correct, with the item's own sentence shown as "also correct".
 */
export function checkWithAlternates(
  check: (target: SanskritTarget) => CheckResult,
  target: SanskritTarget,
  alternates: SanskritTarget[] = [],
): CheckResult {
  const own = check(target);
  if (own.verdict !== 'wrong') return own;
  for (const alt of alternates) {
    const r = check(alt);
    if (r.verdict !== 'wrong') return { verdict: r.verdict, alsoCorrect: target.sa };
  }
  return own;
}
