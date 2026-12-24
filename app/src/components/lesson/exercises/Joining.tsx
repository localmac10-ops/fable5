import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { size, T } from '@/components/ui';
import { romanOf } from '@/lib/lesson';
import { readingOf } from '@/lib/translit';

import { cardSize, Choice, choiceState, type ExerciseProps, Grid, Muted, Prompt, TileBoard } from '../kit';

/** The sentence as books print it: build its separate words from tiles. */
export function Split({ ex, lang, romanize, kid, t, locked, onAnswer }: ExerciseProps<'split'>) {
  const subs = useMemo(() => (romanize ? ex.tiles.map((tile) => romanOf(tile, romanize, ex.item)) : undefined), [romanize, ex]);
  return (
    <View style={{ gap: 24 }}>
      <View style={{ gap: 4 }}>
        <Prompt>{t.split}</Prompt>
        <Muted>{t.splitHint}</Muted>
      </View>
      {/* Not tappable: a tap would show the answer. */}
      <View style={{ gap: 4 }}>
        <T sa style={{ fontSize: size.xxl }}>{ex.item.joined}</T>
        {romanize ? <Muted>{readingOf(ex.item.joined!, romanize, ex.item.joined_iast)}</Muted> : null}
        <Muted>{ex.item[lang][0]}</Muted>
      </View>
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

/** Two words side by side: pick how they are written together. */
export function Join({ ex, romanize, kid, t, locked, onAnswer }: ExerciseProps<'join'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const [a, b] = ex.item.words.slice(ex.pair.at, ex.pair.at + 2);
  // A long joined word gets the full width: its reading in the learner's script is wider still.
  const long = ex.options.some((o) => o.split(' ').some((w) => w.length > 14));
  return (
    <View style={{ gap: 24 }}>
      <Prompt>{t.join}</Prompt>
      <View style={{ gap: 4 }}>
        <T sa style={{ fontSize: size.xxl }}>{`${a.w} + ${b.w}`}</T>
        {romanize ? <Muted>{`${readingOf(a.w, romanize, a.iast)} + ${readingOf(b.w, romanize, b.iast)}`}</Muted> : null}
      </View>
      <Grid>
        {ex.options.map((o) => (
          <Choice
            key={o}
            label={o}
            wide={long}
            kid={kid}
            disabled={locked}
            state={choiceState(o, picked, ex.pair.right, locked)}
            onPress={() => {
              setPicked(o);
              onAnswer({ type: 'choice', value: o });
            }}>
            <T sa style={{ fontSize: cardSize(ex.options, size.xl), textAlign: 'center' }}>{o}</T>
            {romanize ? <Muted style={{ fontSize: size.sm, textAlign: 'center' }}>{readingOf(o, romanize)}</Muted> : null}
          </Choice>
        ))}
      </Grid>
    </View>
  );
}
