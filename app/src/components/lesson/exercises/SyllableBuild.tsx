import { useState } from 'react';
import { View } from 'react-native';

import { T } from '@/components/ui';

import { Choice, choiceState, type ExerciseProps, Grid, Prompt, showSign, TileBoard } from '../kit';

/** Join parts into a syllable (tiles), or pick the syllable that given parts make. */
export function SyllableBuild({ ex, kid, t, locked, onAnswer }: ExerciseProps<'syllable_build'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const { item } = ex;
  if (ex.mode === 'join') {
    return (
      <View style={{ gap: 16 }}>
        <Prompt kid={kid}>{t.syllableJoin}</Prompt>
        {kid ? (
          <T style={{ fontSize: 72, lineHeight: 110, textAlign: 'center' }}>{item.sa}</T>
        ) : (
          <T bold style={{ fontSize: 28 }}>{item.iast}</T>
        )}
        <TileBoard
          tiles={ex.tiles.map(showSign)}
          locked={locked}
          kid={kid}
          sanskrit
          t={t}
          onChange={(shown) => {
            // Tiles are shown on a dotted circle; answer with the real parts.
            const parts = shown.map((p) => p.replace('◌', ''));
            onAnswer(parts.length ? { type: 'tiles', value: parts } : null);
          }}
        />
      </View>
    );
  }
  return (
    <View style={{ gap: 16 }}>
      <Prompt kid={kid}>{t.syllablePick}</Prompt>
      <T style={{ fontSize: 40, lineHeight: 64, textAlign: 'center' }}>{item.parts.map(showSign).join(' + ')}</T>
      <Grid>
        {ex.options.map((o) => (
          <Choice
            key={o}
            label={o}
            kid={kid}
            disabled={locked}
            state={choiceState(o, picked, item.sa, locked)}
            onPress={() => {
              setPicked(o);
              onAnswer({ type: 'choice', value: o });
            }}>
            <T style={{ fontSize: 48, lineHeight: 76 }}>{o}</T>
          </Choice>
        ))}
      </Grid>
    </View>
  );
}
