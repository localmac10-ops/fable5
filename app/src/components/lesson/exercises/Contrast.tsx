import { useState } from 'react';
import { View } from 'react-native';

import { T } from '@/components/ui';

import { AudioSoon, Choice, choiceState, type ExerciseProps, Grid, Muted, Prompt, s } from '../kit';

/** A sound pair. With a target: pick which letter is the named sound. Without: compare. */
export function Contrast({ ex, lang, kid, t, locked, onAnswer }: ExerciseProps<'contrast'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const { item, target } = ex;
  if (!target) {
    return (
      <View style={{ alignItems: 'center', gap: 12 }}>
        <Prompt kid={kid}>{t.compare}</Prompt>
        <View style={{ flexDirection: 'row', gap: 24 }}>
          {item.pair.map((l) => (
            <View key={l} style={s.card}>
              <T style={{ fontSize: 72, lineHeight: 110 }}>{l}</T>
              {!kid && ex.iasts[l] ? <T bold style={{ fontSize: 20 }}>{ex.iasts[l]}</T> : null}
            </View>
          ))}
        </View>
        <T style={{ fontSize: 18, textAlign: 'center' }}>{item[lang]}</T>
        <AudioSoon t={t} />
      </View>
    );
  }
  return (
    <View style={{ gap: 16 }}>
      <Prompt>
        {t.whichOfPair} “{target.iast}”?
      </Prompt>
      <Muted>{item[lang]}</Muted>
      <Grid>
        {item.pair.map((l) => (
          <Choice
            key={l}
            label={l}
            kid={kid}
            disabled={locked}
            state={choiceState(l, picked, target.letter, locked)}
            onPress={() => {
              setPicked(l);
              onAnswer({ type: 'choice', value: l });
            }}>
            <T style={{ fontSize: 72, lineHeight: 110 }}>{l}</T>
          </Choice>
        ))}
      </Grid>
      <AudioSoon t={t} />
    </View>
  );
}
