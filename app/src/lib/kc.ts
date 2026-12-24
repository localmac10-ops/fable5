// Knowledge components (PRD §6.4): the units of mastery that spaced repetition schedules.
//   lex:<stem|dhatu|word>  a lexeme (knowing the word at all)
//   form:<word>            a specific inflected form (knowing गजम्, not just गजः)
//   gr:<akshara>           a letter, sign or syllable

import type { Item, Word } from './types.ts';

export function lexeme(word: Word): string {
  // A prefix makes a new word: आगच्छति "comes" is not गच्छति "goes".
  // So does the causative (पाठयति "teaches", पठति "reads") and चित् (कश्चित् "someone", कः "who"),
  // -मत्/-वत् (बुद्धिमान् "wise", बुद्धिः "sense") and the doer (वक्ता "speaker", वदति "speaks").
  return `lex:${[...(word.pre ?? []), word.stem ?? word.dhatu ?? word.w, ...(word.causative ? ['nic'] : []), ...(word.cit ? ['cit'] : []), ...(word.matup ? ['matup'] : []), ...(word.krt === 'tfc' ? ['tfc'] : [])].join('+')}`;
}

export function kcsForWord(word: Word): string[] {
  const kcs = [lexeme(word)];
  if (word.stem || word.dhatu) kcs.push(`form:${word.w}`);
  return kcs;
}

export function kcsForItem(item: Item): string[] {
  switch (item.type) {
    case 'letter':
      return [`gr:${item.letter}`];
    case 'syllable':
      return [`gr:${item.sa}`];
    case 'sound_contrast':
      return item.pair.map((l) => `gr:${l}`);
    case 'translate':
    case 'picture_choice':
      return [...new Set(item.words.flatMap(kcsForWord))];
  }
}
