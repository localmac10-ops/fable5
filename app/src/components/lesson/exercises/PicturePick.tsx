import { useState } from 'react';
import { View } from 'react-native';

import { Pic, size, T } from '@/components/ui';

import { readingOf } from '@/lib/translit';

import { Choice, choiceState, type ExerciseProps, Grid, Muted, Prompt } from '../kit';

/** Pick the picture for a Sanskrit word. */
export function PicturePick({ ex, romanize, kid, t, locked, onAnswer }: ExerciseProps<'picture_pick'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const { item } = ex;
  return (
    <View style={{ gap: 24 }}>
      <Prompt kid={kid}>{t.whichPicture}</Prompt>
      <View>
        <T sa style={{ fontSize: size.xxxl, textAlign: kid ? 'center' : 'left' }}>{item.sa}</T>
        {romanize && <Muted>{readingOf(item.sa, romanize, item.sa_iast)}</Muted>}
      </View>
      <Grid>
        {ex.options.map((o) => (
          <Choice
            key={o.id}
            label={o.label}
            kid={kid}
            disabled={locked}
            state={choiceState(o.id, picked, item.id, locked)}
            onPress={() => {
              setPicked(o.id);
              onAnswer({ type: 'choice', value: o.id });
            }}>
            <Pic of={o.picture} size={80} />
          </Choice>
        ))}
      </Grid>
    </View>
  );
}
