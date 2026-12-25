// "Explain my answer" (PRD §6.6.6): plain-language grammar for each word, from its analysis.

import { alignWords, sameSanskrit, tokens } from './answer.ts';
import type { Joined, Lang, SentenceItem, Word } from './types.ts';

const L = {
  en: {
    g: { m: 'masculine', f: 'feminine', n: 'neuter' },
    case: ['', 'nominative (doer)', 'accusative (object)', 'instrumental (by/with)', 'dative (to/for)',
      'ablative (from)', 'genitive (of)', 'locative (in/at)', 'vocative (calling)'],
    role: ['', 'the doer of the action', 'the object of the verb', 'the means or companion (by/with)',
      'the one it is for (to/for)', 'where it comes from (from)', 'whose it is (of)', 'where or when (in/at)',
      'the one being called'],
    num: ['', 'singular', 'dual', 'plural'],
    person: ['', '1st person (I/we)', '2nd person (you)', '3rd person (he/she/it/they)'],
    lakara: { lat: 'present', lrt: 'future', lot: 'imperative', lan: 'past', lit: 'old-story past', vidhilin: 'optative (should, would, may)', lrn: 'conditional (would have)' } as Record<string, string>,
    krt: {
      tumun: 'infinitive (to do)', ktvA: 'absolutive (having done)', kta: 'past passive participle (done)',
      ktavatu: 'past active participle (has done)', Satf: 'present participle (doing)', tavya: 'gerundive (to be done)',
      anIyar: 'gerundive (to be done)', tfc: 'the doer (one who does)',
    },
    krtRole: {
      tumun: 'what is wanted, possible, or the purpose', ktvA: 'the action that comes first', kta: 'agrees with what was done',
      ktavatu: 'agrees with the one who did it', Satf: 'agrees with the one doing it at that time', tavya: 'agrees with what must be done',
      anIyar: 'agrees with what must be done', tfc: 'names the one who does it',
    },
    passive: 'passive',
    causative: 'causative (has it done)',
    cit: 'with चित् (some-)',
    matup: 'with -मत्/-वत् (having)',
    passiveRole: 'the verb agrees with what is done, not with the doer',
    ind: 'indeclinable (never changes)',
    fixed: 'fixed form',
    verbRole: 'the verb agrees with its doer',
    indRole: 'this word never changes',
  },
  hi: {
    g: { m: 'पुंलिंग', f: 'स्त्रीलिंग', n: 'नपुंसकलिंग' },
    case: ['', 'प्रथमा (कर्ता)', 'द्वितीया (कर्म)', 'तृतीया (करण)', 'चतुर्थी (सम्प्रदान)', 'पञ्चमी (अपादान)',
      'षष्ठी (सम्बन्ध)', 'सप्तमी (अधिकरण)', 'सम्बोधन'],
    role: ['', 'काम करने वाला (कर्ता)', 'क्रिया का कर्म', 'जिससे या जिसके साथ (करण)', 'जिसके लिए (सम्प्रदान)',
      'जहाँ से (अपादान)', 'किसका (सम्बन्ध)', 'जहाँ या जब (अधिकरण)', 'जिसे पुकारा जाए (सम्बोधन)'],
    num: ['', 'एकवचन', 'द्विवचन', 'बहुवचन'],
    person: ['', 'उत्तम पुरुष (मैं/हम)', 'मध्यम पुरुष (तुम)', 'प्रथम पुरुष (वह/वे)'],
    lakara: { lat: 'लट् (वर्तमान)', lrt: 'लृट् (भविष्य)', lot: 'लोट् (आज्ञा)', lan: 'लङ् (भूत)', lit: 'लिट् (पुरानी कथाओं का भूत)', vidhilin: 'विधिलिङ् (चाहिए, करे, हो सकता है)', lrn: 'लृङ् (किया होता)' } as Record<string, string>,
    krt: {
      tumun: 'तुमुन् (करने के लिए)', ktvA: 'क्त्वा/ल्यप् (करके)', kta: 'क्त (किया हुआ)', ktavatu: 'क्तवतु (किया)',
      Satf: 'शतृ (करता हुआ)', tavya: 'तव्यत् (करना है)', anIyar: 'अनीयर् (करने योग्य)', tfc: 'तृच् (करने वाला)',
    },
    krtRole: {
      tumun: 'जो करना चाहें या कर सकें, या जिसके लिए', ktvA: 'पहले होने वाला काम', kta: 'जो किया गया, उसके अनुसार बदलता है',
      ktavatu: 'जिसने किया, उसके अनुसार बदलता है', Satf: 'जो उस समय कर रहा है, उसके अनुसार बदलता है',
      tavya: 'जो करना है, उसके अनुसार बदलता है', anIyar: 'जो करना है, उसके अनुसार बदलता है', tfc: 'काम करने वाले का नाम',
    },
    passive: 'कर्मवाच्य',
    causative: 'णिजन्त (करवाना)',
    cit: 'चित् के साथ (कोई, कुछ)',
    matup: 'मतुप् (वाला)',
    passiveRole: 'क्रिया कर्ता के नहीं, कर्म के अनुसार बदलती है',
    ind: 'अव्यय (अपरिवर्तनीय)',
    fixed: 'नियत रूप',
    verbRole: 'क्रिया अपने कर्ता के अनुसार बदलती है',
    indRole: 'यह शब्द कभी नहीं बदलता',
  },
  mr: {
    g: { m: 'पुल्लिंग', f: 'स्त्रीलिंग', n: 'नपुंसकलिंग' },
    case: ['', 'प्रथमा (कर्ता)', 'द्वितीया (कर्म)', 'तृतीया (करण)', 'चतुर्थी (संप्रदान)', 'पंचमी (अपादान)',
      'षष्ठी (संबंध)', 'सप्तमी (अधिकरण)', 'संबोधन'],
    role: ['', 'क्रिया करणारा (कर्ता)', 'क्रियापदाचे कर्म', 'ज्याने किंवा ज्याच्याबरोबर (करण)', 'ज्याला किंवा ज्याच्यासाठी (संप्रदान)',
      'जिथून (अपादान)', 'कोणाचे (संबंध)', 'जिथे किंवा जेव्हा (अधिकरण)', 'ज्याला हाक मारली तो (संबोधन)'],
    num: ['', 'एकवचन', 'द्विवचन', 'बहुवचन'],
    person: ['', 'मी/आम्ही चे रूप', 'तू/तुम्ही चे रूप', 'तो/ती/ते चे रूप'],
    lakara: { lat: 'लट् (वर्तमानकाळ)', lrt: 'लृट् (भविष्यकाळ)', lot: 'लोट् (आज्ञा)', lan: 'लङ् (भूतकाळ)', lit: 'लिट् (जुन्या कथांतला भूतकाळ)', vidhilin: 'विधिलिङ् (करावे, करू शकेल)', lrn: 'लृङ् (केले असते)' } as Record<string, string>,
    krt: {
      tumun: 'तुमुन् (करायला)', ktvA: 'क्त्वा/ल्यप् (करून)', kta: 'क्त (केलेले)', ktavatu: 'क्तवतु (केले)',
      Satf: 'शतृ (करणारा, करताना)', tavya: 'तव्यत् (करायचे आहे)', anIyar: 'अनीयर् (करण्याजोगे)', tfc: 'तृच् (करणारा)',
    },
    krtRole: {
      tumun: 'जे करायचे आहे किंवा करता येते, किंवा ज्यासाठी', ktvA: 'आधी होणारी क्रिया', kta: 'जे केले त्याप्रमाणे बदलते',
      ktavatu: 'ज्याने केले त्याप्रमाणे बदलते', Satf: 'त्या वेळी जो करत आहे त्याप्रमाणे बदलते',
      tavya: 'जे करायचे आहे त्याप्रमाणे बदलते', anIyar: 'जे करायचे आहे त्याप्रमाणे बदलते', tfc: 'क्रिया करणाऱ्याचे नाव',
    },
    passive: 'कर्मवाच्य',
    causative: 'णिजन्त (करवणे)',
    cit: 'चित् सह (कोणी, काही)',
    matup: 'मतुप् (-वान, असलेला)',
    passiveRole: 'क्रियापद कर्त्याप्रमाणे नाही, तर कर्माप्रमाणे बदलते',
    ind: 'अव्यय (कधीच बदलत नाही)',
    fixed: 'ठरलेले रूप',
    verbRole: 'क्रियापद आपल्या कर्त्याप्रमाणे बदलते',
    indRole: 'हा शब्द कधीच बदलत नाही',
  },
  pa: {
    g: { m: 'ਪੁਲਿੰਗ', f: 'ਇਸਤਰੀ ਲਿੰਗ', n: 'ਨਪੁੰਸਕ ਲਿੰਗ' },
    case: ['', 'ਪ੍ਰਥਮਾ (ਕਰਤਾ)', 'ਦੁਤੀਆ (ਕਰਮ)', 'ਤ੍ਰਿਤੀਆ (ਕਰਣ: ਨਾਲ)', 'ਚਤੁਰਥੀ (ਸੰਪ੍ਰਦਾਨ: ਲਈ)', 'ਪੰਚਮੀ (ਅਪਾਦਾਨ: ਤੋਂ)',
      'ਸ਼ਸ਼ਠੀ (ਸੰਬੰਧ: ਦਾ)', 'ਸਪਤਮੀ (ਅਧਿਕਰਣ: ਵਿੱਚ, ਉੱਤੇ)', 'ਸੰਬੋਧਨ'],
    role: ['', 'ਕੰਮ ਕਰਨ ਵਾਲਾ (ਕਰਤਾ)', 'ਕਿਰਿਆ ਦਾ ਕਰਮ', 'ਜਿਸ ਨਾਲ (ਕਰਣ)', 'ਜਿਸ ਨੂੰ ਜਾਂ ਜਿਸ ਲਈ (ਸੰਪ੍ਰਦਾਨ)',
      'ਜਿੱਥੋਂ (ਅਪਾਦਾਨ)', 'ਕਿਸ ਦਾ (ਸੰਬੰਧ)', 'ਜਿੱਥੇ ਜਾਂ ਜਦੋਂ (ਅਧਿਕਰਣ)', 'ਜਿਸ ਨੂੰ ਬੁਲਾਇਆ ਜਾਵੇ (ਸੰਬੋਧਨ)'],
    num: ['', 'ਇੱਕਵਚਨ', 'ਦੋਵਚਨ', 'ਬਹੁਵਚਨ'],
    person: ['', "'ਮੈਂ/ਅਸੀਂ' ਦਾ ਰੂਪ", "'ਤੂੰ/ਤੁਸੀਂ' ਦਾ ਰੂਪ", "'ਉਹ' ਦਾ ਰੂਪ"],
    lakara: { lat: 'लट् (ਵਰਤਮਾਨ ਕਾਲ)', lrt: 'लृट् (ਭਵਿੱਖ ਕਾਲ)', lot: 'लोट् (ਹੁਕਮ)', lan: 'लङ् (ਬੀਤਿਆ ਸਮਾਂ)', lit: 'लिट् (ਪੁਰਾਣੀਆਂ ਕਹਾਣੀਆਂ ਦਾ ਬੀਤਿਆ ਸਮਾਂ)', vidhilin: 'विधिलिङ् (ਚਾਹੀਦਾ ਹੈ, ਕਰੇ, ਹੋ ਸਕਦਾ ਹੈ)', lrn: 'लृङ् (ਕੀਤਾ ਹੁੰਦਾ)' } as Record<string, string>,
    krt: {
      tumun: 'तुमुन् (ਕਰਨ ਲਈ)', ktvA: 'क्त्वा/ल्यप् (ਕਰਕੇ)', kta: 'क्त (ਕੀਤਾ ਹੋਇਆ)', ktavatu: 'क्तवतु (ਕੀਤਾ)',
      Satf: 'शतृ (ਕਰਦਾ ਹੋਇਆ)', tavya: 'तव्यत् (ਕਰਨਾ ਹੈ)', anIyar: 'अनीयर् (ਕਰਨ ਯੋਗ)', tfc: 'तृच् (ਕਰਨ ਵਾਲਾ)',
    },
    krtRole: {
      tumun: 'ਜੋ ਕਰਨਾ ਚਾਹੀਏ ਜਾਂ ਕਰ ਸਕੀਏ, ਜਾਂ ਜਿਸ ਲਈ', ktvA: 'ਪਹਿਲਾਂ ਹੋਣ ਵਾਲਾ ਕੰਮ', kta: 'ਜੋ ਕੀਤਾ ਗਿਆ, ਉਸ ਦੇ ਅਨੁਸਾਰ ਬਦਲਦਾ ਹੈ',
      ktavatu: 'ਜਿਸ ਨੇ ਕੀਤਾ, ਉਸ ਦੇ ਅਨੁਸਾਰ ਬਦਲਦਾ ਹੈ', Satf: 'ਜੋ ਉਸ ਵੇਲੇ ਕਰ ਰਿਹਾ ਹੈ, ਉਸ ਦੇ ਅਨੁਸਾਰ ਬਦਲਦਾ ਹੈ',
      tavya: 'ਜੋ ਕਰਨਾ ਹੈ, ਉਸ ਦੇ ਅਨੁਸਾਰ ਬਦਲਦਾ ਹੈ', anIyar: 'ਜੋ ਕਰਨਾ ਹੈ, ਉਸ ਦੇ ਅਨੁਸਾਰ ਬਦਲਦਾ ਹੈ', tfc: 'ਕੰਮ ਕਰਨ ਵਾਲੇ ਦਾ ਨਾਂ',
    },
    passive: 'ਕਰਮਵਾਚ',
    causative: 'णिजन्त (ਕਰਵਾਉਣਾ)',
    cit: 'चित् ਨਾਲ (ਕੋਈ, ਕੁਝ)',
    matup: 'मतुप् (ਵਾਲਾ)',
    passiveRole: 'ਕਿਰਿਆ ਕਰਤਾ ਦੇ ਨਹੀਂ, ਕਰਮ ਦੇ ਅਨੁਸਾਰ ਬਦਲਦੀ ਹੈ',
    ind: 'ਅਵਿਅਯ (ਕਦੇ ਨਹੀਂ ਬਦਲਦਾ)',
    fixed: 'ਪੱਕਾ ਰੂਪ',
    verbRole: 'ਕਿਰਿਆ ਆਪਣੇ ਕਰਤਾ ਦੇ ਅਨੁਸਾਰ ਬਦਲਦੀ ਹੈ',
    indRole: 'ਇਹ ਸ਼ਬਦ ਕਦੇ ਨਹੀਂ ਬਦਲਦਾ',
  },
};

export function meaning(word: Word, lang: Lang): string {
  return word.hint?.[lang] ?? word.gloss ?? '';
}

export function grammar(word: Word, lang: Lang): string {
  const t = L[lang];
  if (word.ind) return t.ind;
  if (word.exception) return t.fixed;
  const causative = word.causative ? [t.causative] : [];
  if (word.krt) {
    const parts = word.g && word.case && word.num ? [t.g[word.g], t.case[word.case], t.num[word.num]] : [];
    return [t.krt[word.krt], ...causative, ...parts].join(', ');
  }
  if (word.dhatu && word.lakara && word.person && word.num) {
    return [t.lakara[word.lakara] ?? word.lakara, ...causative, ...(word.passive ? [t.passive] : []), t.person[word.person], t.num[word.num]].join(', ');
  }
  if (word.g && word.case && word.num) {
    // अस्मद् / युष्मद् (I, you) have no grammatical gender: मम is "my" for anyone.
    const parts = GENDERLESS.has(word.stem ?? '') ? [t.case[word.case], t.num[word.num]] : [t.g[word.g], t.case[word.case], t.num[word.num]];
    return [...parts, ...(word.cit ? [t.cit] : []), ...(word.matup ? [t.matup] : [])].join(', ');
  }
  return '';
}

/** Stems (SLP1) whose forms are the same for every gender. */
const GENDERLESS = new Set(['asmad', 'yuzmad']);

/** What the word does in the sentence ("the object of the verb"), or '' if unknown. */
export function role(word: Word, lang: Lang): string {
  const t = L[lang];
  if (word.ind) return t.indRole;
  if (word.krt) return t.krtRole[word.krt];
  if (word.dhatu && word.lakara) return word.passive ? t.passiveRole : t.verbRole;
  if (word.case) return t.role[word.case] ?? '';
  return '';
}

/**
 * Why this form is right: "the object of the verb → neuter, accusative (object), singular → फलम्".
 * Empty when the word has no analysis.
 */
export function whyForm(word: Word, lang: Lang): string {
  const g = grammar(word, lang);
  if (!g) return '';
  const r = role(word, lang);
  return [r, g, word.w].filter(Boolean).join(' → ');
}

export type WordNote = { w: string; iast: string; meaning: string; grammar: string; why: string };

export function wordNote(word: Word, lang: Lang): WordNote {
  return { w: word.w, iast: word.iast, meaning: meaning(word, lang), grammar: grammar(word, lang), why: whyForm(word, lang) };
}

/** One note per word of the sentence, in sentence order (for the "Why?" panel). */
export function explainSentence(item: SentenceItem, lang: Lang): WordNote[] {
  return item.words.map((w) => wordNote(w, lang));
}

/**
 * The sentence split into displayable words, each with its analysis when known (tap a word) and the
 * punctuation after it. As books print it (`joined`), one written word can hold several: नास्ति = न + अस्ति.
 */
export function sentenceWords(item: Pick<SentenceItem, 'sa' | 'words'> & Joined, joined = false): { text: string; words: Word[]; after: string }[] {
  const chunks = joined ? item.chunks : undefined;
  const words = alignWords(item);
  const sa = (chunks ? item.joined! : item.sa).normalize('NFC');
  let at = 0;
  return tokens(sa).map((text, i) => {
    at = sa.indexOf(text, at) + text.length;
    const inside = (chunks ? chunks[i] : [i]).map((k) => words[k]).filter((w) => w !== undefined);
    return { text, words: inside, after: /^\s*([।॥?!,]*)/.exec(sa.slice(at))![1] };
  });
}

/** What happens where two words meet, by the rule keys of tools/content/sandhi.py. */
export const joinRule: Record<string, Record<Lang, string>> = {
  m_vowel: { en: 'म् stays before a vowel, and the two are written as one', hi: 'स्वर से पहले म् बना रहता है और दोनों साथ लिखे जाते हैं', mr: 'स्वराआधी म् तसाच राहतो आणि दोन्ही एकत्र लिहितात', pa: 'ਸ੍ਵਰ ਤੋਂ ਪਹਿਲਾਂ म् ਉਵੇਂ ਹੀ ਰਹਿੰਦਾ ਹੈ ਅਤੇ ਦੋਵੇਂ ਜੋੜ ਕੇ ਲਿਖੇ ਜਾਂਦੇ ਹਨ' },
  visarga_o: { en: 'अः becomes ओ before a soft consonant (ग, ज, द, ब, न, म, य, र, ल, व, ह …)', hi: 'मृदु व्यंजन (ग, ज, द, ब, न, म, य, र, ल, व, ह …) से पहले अः का ओ हो जाता है', mr: 'मृदू व्यंजनाआधी (ग, ज, द, ब, न, म, य, र, ल, व, ह …) अः चा ओ होतो', pa: 'ਨਰਮ ਵਿਅੰਜਨ (ग, ज, द, ब, न, म, य, र, ल, व, ह …) ਤੋਂ ਪਹਿਲਾਂ अः ਦਾ ओ ਬਣ ਜਾਂਦਾ ਹੈ' },
  visarga_avagraha: { en: 'अः + अ becomes ओऽ; the sign ऽ marks the lost अ', hi: 'अः + अ का ओऽ हो जाता है; ऽ लुप्त अ का चिह्न है', mr: 'अः + अ चा ओऽ होतो; ऽ हे लोप पावलेल्या अ चे चिन्ह आहे', pa: 'अः + अ ਦਾ ओऽ ਬਣ ਜਾਂਦਾ ਹੈ; ऽ ਗੁਆਚੇ अ ਦਾ ਨਿਸ਼ਾਨ ਹੈ' },
  visarga_gone: { en: 'the visarga (ः) disappears here, and the words stay apart', hi: 'यहाँ विसर्ग (ः) लुप्त हो जाता है और शब्द अलग रहते हैं', mr: 'इथे विसर्गाचा (ः) लोप होतो आणि शब्द वेगळे राहतात', pa: 'ਇੱਥੇ ਵਿਸਰਗ (ः) ਲੋਪ ਹੋ ਜਾਂਦਾ ਹੈ ਅਤੇ ਸ਼ਬਦ ਵੱਖਰੇ ਰਹਿੰਦੇ ਹਨ' },
  sa: { en: 'सः and एषः lose their visarga before every sound except अ', hi: 'सः और एषः का विसर्ग अ को छोड़ हर ध्वनि से पहले लुप्त होता है', mr: 'अ सोडून प्रत्येक ध्वनीआधी सः आणि एषः यांच्या विसर्गाचा लोप होतो', pa: 'अ ਤੋਂ ਬਿਨਾਂ ਹਰ ਧੁਨੀ ਤੋਂ ਪਹਿਲਾਂ सः ਅਤੇ एषः ਦਾ ਵਿਸਰਗ ਲੋਪ ਹੋ ਜਾਂਦਾ ਹੈ' },
  visarga_r: { en: 'the visarga becomes र् before a vowel or a soft consonant', hi: 'स्वर या मृदु व्यंजन से पहले विसर्ग का र् हो जाता है', mr: 'स्वर किंवा मृदू व्यंजनाआधी विसर्गाचा र् होतो', pa: 'ਸ੍ਵਰ ਜਾਂ ਨਰਮ ਵਿਅੰਜਨ ਤੋਂ ਪਹਿਲਾਂ ਵਿਸਰਗ ਦਾ र् ਬਣ ਜਾਂਦਾ ਹੈ' },
  visarga_s: { en: 'the visarga becomes श् before च/छ, and स् before त/थ', hi: 'च/छ से पहले विसर्ग का श् और त/थ से पहले स् हो जाता है', mr: 'च/छ आधी विसर्गाचा श् आणि त/थ आधी स् होतो', pa: 'च/छ ਤੋਂ ਪਹਿਲਾਂ ਵਿਸਰਗ ਦਾ श् ਅਤੇ त/थ ਤੋਂ ਪਹਿਲਾਂ स् ਬਣ ਜਾਂਦਾ ਹੈ' },
  vowels_a: { en: 'अ or आ melts into the next vowel: अ+अ = आ, अ+इ = ए, अ+उ = ओ, अ+ए = ऐ', hi: 'अ या आ अगले स्वर में मिल जाता है: अ+अ = आ, अ+इ = ए, अ+उ = ओ, अ+ए = ऐ', mr: 'अ किंवा आ पुढच्या स्वरात मिसळतो: अ+अ = आ, अ+इ = ए, अ+उ = ओ, अ+ए = ऐ', pa: 'अ ਜਾਂ आ ਅਗਲੇ ਸ੍ਵਰ ਵਿੱਚ ਮਿਲ ਜਾਂਦਾ ਹੈ: अ+अ = आ, अ+इ = ए, अ+उ = ओ, अ+ए = ऐ' },
  vowels_same: { en: 'two of the same vowel become one long vowel', hi: 'दो समान स्वर मिलकर एक दीर्घ स्वर बनते हैं', mr: 'दोन सारखे स्वर मिळून एक दीर्घ स्वर होतो', pa: 'ਦੋ ਇੱਕੋ ਜਿਹੇ ਸ੍ਵਰ ਮਿਲ ਕੇ ਇੱਕ ਦੀਰਘ ਸ੍ਵਰ ਬਣਦੇ ਹਨ' },
  vowels_glide: { en: 'before a different vowel, इ becomes य् and उ becomes व्', hi: 'भिन्न स्वर से पहले इ का य् और उ का व् हो जाता है', mr: 'वेगळ्या स्वराआधी इ चा य् आणि उ चा व् होतो', pa: 'ਵੱਖਰੇ ਸ੍ਵਰ ਤੋਂ ਪਹਿਲਾਂ इ ਦਾ य् ਅਤੇ उ ਦਾ व् ਬਣ ਜਾਂਦਾ ਹੈ' },
  e_avagraha: { en: 'after ए or ओ, a starting अ is dropped and marked with ऽ', hi: 'ए या ओ के बाद शब्द के आरंभ का अ लुप्त होता है; उसका चिह्न ऽ है', mr: 'ए किंवा ओ नंतर शब्दाच्या सुरुवातीच्या अ चा लोप होतो; त्याचे चिन्ह ऽ आहे', pa: 'ए ਜਾਂ ओ ਤੋਂ ਬਾਅਦ ਸ਼ਬਦ ਦੇ ਸ਼ੁਰੂ ਦਾ अ ਲੋਪ ਹੋ ਜਾਂਦਾ ਹੈ; ਉਸ ਦਾ ਨਿਸ਼ਾਨ ऽ ਹੈ' },
  e_vowel: { en: 'before any other vowel, ए becomes अ', hi: 'दूसरे स्वर से पहले ए का अ हो जाता है', mr: 'इतर स्वरांआधी ए चा अ होतो', pa: 'ਹੋਰ ਸ੍ਵਰਾਂ ਤੋਂ ਪਹਿਲਾਂ ए ਦਾ अ ਬਣ ਜਾਂਦਾ ਹੈ' },
  au: { en: 'औ becomes आव् before a vowel', hi: 'स्वर से पहले औ का आव् हो जाता है', mr: 'स्वराआधी औ चा आव् होतो', pa: 'ਸ੍ਵਰ ਤੋਂ ਪਹਿਲਾਂ औ ਦਾ आव् ਬਣ ਜਾਂਦਾ ਹੈ' },
  stop_soft: { en: 'a final त् or क् softens to द् or ग् before a vowel or a soft consonant', hi: 'स्वर या मृदु व्यंजन से पहले अंतिम त्, क् का द्, ग् हो जाता है', mr: 'स्वर किंवा मृदू व्यंजनाआधी शेवटच्या त्, क् चा द्, ग् होतो', pa: 'ਸ੍ਵਰ ਜਾਂ ਨਰਮ ਵਿਅੰਜਨ ਤੋਂ ਪਹਿਲਾਂ ਅਖ਼ੀਰਲੇ त्, क् ਦਾ द्, ग् ਬਣ ਜਾਂਦਾ ਹੈ' },
  stop_nasal: { en: 'before न or म, a final त् becomes न्', hi: 'न या म से पहले अंतिम त् का न् हो जाता है', mr: 'न किंवा म आधी शेवटच्या त् चा न् होतो', pa: 'न ਜਾਂ म ਤੋਂ ਪਹਿਲਾਂ ਅਖ਼ੀਰਲੇ त् ਦਾ न् ਬਣ ਜਾਂਦਾ ਹੈ' },
  t_like: { en: 'a final त् becomes like the next sound: च्, ज् or ल् (and त् + श = च्छ)', hi: 'अंतिम त् अगली ध्वनि जैसा हो जाता है: च्, ज् या ल् (और त् + श = च्छ)', mr: 'शेवटचा त् पुढच्या ध्वनीसारखा होतो: च्, ज् किंवा ल् (आणि त् + श = च्छ)', pa: 'ਅਖ਼ੀਰਲਾ त् ਅਗਲੀ ਧੁਨੀ ਵਰਗਾ ਹੋ ਜਾਂਦਾ ਹੈ: च्, ज् ਜਾਂ ल् (ਅਤੇ त् + श = च्छ)' },
  n_double: { en: 'after a short vowel, a final न् doubles before a vowel', hi: 'ह्रस्व स्वर के बाद अंतिम न् स्वर से पहले दो बार आता है', mr: 'ऱ्हस्व स्वरानंतरचा शेवटचा न् स्वराआधी दोनदा येतो', pa: 'ਲਘੂ ਸ੍ਵਰ ਤੋਂ ਬਾਅਦ ਦਾ ਅਖ਼ੀਰਲਾ न् ਸ੍ਵਰ ਤੋਂ ਪਹਿਲਾਂ ਦੋ ਵਾਰ ਆਉਂਦਾ ਹੈ' },
  n_vowel: { en: 'न् stays, and the two are written as one', hi: 'न् बना रहता है और दोनों साथ लिखे जाते हैं', mr: 'न् तसाच राहतो आणि दोन्ही एकत्र लिहितात', pa: 'न् ਉਵੇਂ ਹੀ ਰਹਿੰਦਾ ਹੈ ਅਤੇ ਦੋਵੇਂ ਜੋੜ ਕੇ ਲਿਖੇ ਜਾਂਦੇ ਹਨ' },
  n_s: { en: 'between न् and च or त, a श् or स् slips in, and न् becomes ं', hi: 'न् और च या त के बीच श् या स् आ जाता है और न् का ं हो जाता है', mr: 'न् आणि च किंवा त यांच्यामध्ये श् किंवा स् येतो आणि न् चा ं होतो', pa: 'न् ਅਤੇ च ਜਾਂ त ਦੇ ਵਿਚਕਾਰ श् ਜਾਂ स् ਆ ਜਾਂਦਾ ਹੈ ਅਤੇ न् ਦਾ ं ਬਣ ਜਾਂਦਾ ਹੈ' },
  n_like: { en: 'before ज, a final न् becomes ञ्', hi: 'ज से पहले अंतिम न् का ञ् हो जाता है', mr: 'ज आधी शेवटच्या न् चा ञ् होतो', pa: 'ज ਤੋਂ ਪਹਿਲਾਂ ਅਖ਼ੀਰਲੇ न् ਦਾ ञ् ਬਣ ਜਾਂਦਾ ਹੈ' },
};

/** Finds the analysis of a Sanskrit word form anywhere in the given items (म्/ं-insensitive). */
export function findWord(form: string, items: SentenceItem[]): Word | undefined {
  for (const it of items) {
    const w = it.words.find((x) => sameSanskrit(x.w, form));
    if (w) return w;
  }
  return undefined;
}
