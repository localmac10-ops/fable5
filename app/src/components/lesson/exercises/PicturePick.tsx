import { useState } from 'react';
import { View } from 'react-native';

import { T } from '@/components/ui';

import { AudioSoon, Choice, choiceState, type ExerciseProps, Grid, Muted, Prompt } from '../kit';

/** Pick the picture for a Sanskrit word. */
export function PicturePick({ ex, romanize, kid, t, locked, onAnswer }: ExerciseProps<'picture_pick'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const { item } = ex;
  return (
    <View style={{ gap: 16 }}>
      <Prompt kid={kid}>{t.whichPicture}</Prompt>
      <View>
        <T bold style={{ fontSize: kid ? 44 : 36, lineHeight: kid ? 66 : 54 }}>{item.sa}</T>
        {romanize && <Muted>{item.sa_iast}</Muted>}
      </View>
      {kid && <AudioSoon t={t} />}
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
            <T style={{ fontSize: kid ? 72 : 64, lineHeight: kid ? 100 : 90 }}>{o.picture}</T>
          </Choice>
        ))}
      </Grid>
    </View>
  );
}
