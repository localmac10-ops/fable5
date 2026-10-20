import { View } from 'react-native';

import { T } from '@/components/ui';

import { AudioSoon, type ExerciseProps, Muted } from '../kit';

/** A new letter: shape, sound name and description. Not graded. */
export function LetterIntro({ ex, lang, kid, t }: ExerciseProps<'letter_intro'>) {
  const { item } = ex;
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Muted style={{ fontSize: 16 }}>{t.newLetter}</Muted>
      <T style={{ fontSize: kid ? 140 : 120, lineHeight: kid ? 200 : 170 }}>{item.letter}</T>
      {!kid && <T bold style={{ fontSize: 28 }}>{item.iast}</T>}
      <T style={{ fontSize: 18, textAlign: 'center' }}>{item[lang]}</T>
      <AudioSoon t={t} />
    </View>
  );
}
