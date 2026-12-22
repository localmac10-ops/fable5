import { View } from 'react-native';

import { size, T } from '@/components/ui';

import { readingOf } from '@/lib/translit';

import { type ExerciseProps, Muted } from '../kit';

/** A new letter: shape, sound name and description. Not graded. */
export function LetterIntro({ ex, lang, kid, romanize, t }: ExerciseProps<'letter_intro'>) {
  const { item } = ex;
  return (
    <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <Muted style={{ fontSize: size.md }}>{t.newLetter}</Muted>
      <T sa style={{ fontSize: size.poster }}>{item.letter}</T>
      {!kid && (
        <T bold style={{ fontSize: size.xl }}>
          {item.iast}
          {romanize && romanize !== 'iast' ? ` · ${readingOf(item.letter, romanize)}` : ''}
        </T>
      )}
      <T style={{ fontSize: size.lg, textAlign: 'center' }}>{item[lang]}</T>
    </View>
  );
}
