import { useState } from 'react';
import { View } from 'react-native';

import { size, T } from '@/components/ui';

import { Choice, choiceState, type ExerciseProps, Grid, Muted, Prompt } from '../kit';

/** Pick the letter for a sound (adults) or find the same letter (kids). */
export function LetterPick({ ex, lang, kid, t, locked, onAnswer }: ExerciseProps<'letter_pick'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const { item } = ex;
  const desc = item[lang];
  return (
    <View style={{ gap: 24 }}>
      {ex.mode === 'sound' ? (
        <>
          <Prompt>
            {t.whichLetter} “{item.iast}”?
          </Prompt>
          {/* The Hindi description often contains the letter itself: only show it when it doesn't. */}
          {!desc.includes(item.letter) && <Muted>{desc}</Muted>}
        </>
      ) : (
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Prompt kid={kid}>{t.sameLetter}</Prompt>
          <T sa style={{ fontSize: size.poster }}>{item.letter}</T>
        </View>
      )}
      <Grid>
        {ex.options.map((l) => (
          <Choice
            key={l}
            label={l}
            kid={kid}
            disabled={locked}
            state={choiceState(l, picked, item.letter, locked)}
            onPress={() => {
              setPicked(l);
              onAnswer({ type: 'choice', value: l });
            }}>
            <T sa style={{ fontSize: size.glyph }}>{l}</T>
          </Choice>
        ))}
      </Grid>
    </View>
  );
}
