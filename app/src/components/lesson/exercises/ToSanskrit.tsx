import { useMemo } from 'react';
import { View } from 'react-native';

import { T } from '@/components/ui';
import { romanOf } from '@/lib/lesson';

import { type ExerciseProps, Prompt, TileBoard } from '../kit';

/** Read English/Hindi, build the Sanskrit from tiles (wrong forms of the same words included). */
export function ToSanskrit({ ex, lang, romanize, kid, t, locked, onAnswer }: ExerciseProps<'to_sanskrit'>) {
  const subs = useMemo(() => (romanize ? ex.tiles.map((tile) => romanOf(tile, ex.item)) : undefined), [romanize, ex]);
  return (
    <View style={{ gap: 14 }}>
      <Prompt kid={kid}>{t.toSanskrit}</Prompt>
      <T style={{ fontSize: 22 }}>{ex.item[lang][0]}</T>
      <TileBoard
        tiles={ex.tiles}
        subs={subs}
        locked={locked}
        kid={kid}
        sanskrit
        t={t}
        onChange={(v) => onAnswer(v.length ? { type: 'tiles', value: v } : null)}
      />
    </View>
  );
}
