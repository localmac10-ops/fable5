// "Explain my answer": a plain-language grammar label for each word, from its analysis.

import type { Lang, Word } from './types.ts';

const L = {
  en: {
    g: { m: 'masculine', f: 'feminine', n: 'neuter' },
    case: ['', 'nominative (doer)', 'accusative (object)', 'instrumental (by/with)', 'dative (to/for)',
      'ablative (from)', 'genitive (of)', 'locative (in/at)', 'vocative (calling)'],
    num: ['', 'singular', 'dual', 'plural'],
    person: ['', '1st person (I/we)', '2nd person (you)', '3rd person (he/she/it/they)'],
    lakara: { lat: 'present', lrt: 'future', lot: 'imperative', lan: 'past', vidhilin: 'optative' } as Record<string, string>,
    ind: 'indeclinable (never changes)',
    fixed: 'fixed form',
  },
  hi: {
    g: { m: 'पुंलिंग', f: 'स्त्रीलिंग', n: 'नपुंसकलिंग' },
    case: ['', 'प्रथमा (कर्ता)', 'द्वितीया (कर्म)', 'तृतीया (करण)', 'चतुर्थी (सम्प्रदान)', 'पञ्चमी (अपादान)',
      'षष्ठी (सम्बन्ध)', 'सप्तमी (अधिकरण)', 'सम्बोधन'],
    num: ['', 'एकवचन', 'द्विवचन', 'बहुवचन'],
    person: ['', 'उत्तम पुरुष (मैं/हम)', 'मध्यम पुरुष (तुम)', 'प्रथम पुरुष (वह/वे)'],
    lakara: { lat: 'लट् (वर्तमान)', lrt: 'लृट् (भविष्य)', lot: 'लोट् (आज्ञा)', lan: 'लङ् (भूत)', vidhilin: 'विधिलिङ्' } as Record<string, string>,
    ind: 'अव्यय (अपरिवर्तनीय)',
    fixed: 'नियत रूप',
  },
};

export function meaning(word: Word, lang: Lang): string {
  return word.hint?.[lang] ?? word.gloss ?? '';
}

export function grammar(word: Word, lang: Lang): string {
  const t = L[lang];
  if (word.ind) return t.ind;
  if (word.exception) return t.fixed;
  if (word.dhatu && word.lakara && word.person && word.num) {
    return [t.lakara[word.lakara] ?? word.lakara, t.person[word.person], t.num[word.num]].join(', ');
  }
  if (word.g && word.case && word.num) return [t.g[word.g], t.case[word.case], t.num[word.num]].join(', ');
  return '';
}
