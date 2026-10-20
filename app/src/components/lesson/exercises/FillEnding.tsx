import { useState } from 'react';
import { View } from 'react-native';

import { T } from '@/components/ui';
import { sameSanskrit } from '@/lib/answer';
import { romanOf } from '@/lib/lesson';

import { Choice, type ChoiceState, type ExerciseProps, Grid, Muted, Prompt, SanskritLine } from '../kit';

/** A sentence with one word blank: pick the right form (the word plus wrong forms of it). */
export function FillEnding({ ex, lang, romanize, kid, t, locked, onAnswer }: ExerciseProps<'fill_ending'>) {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = ex.word.w;
  const stateOf = (o: string): ChoiceState => {
    if (!locked) return picked === o ? 'selected' : 'idle';
    if (sameSanskrit(o, correct)) return 'right';
    return picked === o ? 'wrong' : 'idle';
  };
  return (
    <View style={{ gap: 16 }}>
      <Prompt>{t.fillEnding}</Prompt>
      <Muted style={{ fontSize: 17 }}>{ex.item[lang][0]}</Muted>
      <SanskritLine
        item={ex.item}
        lang={lang}
        romanize={romanize}
        kid={kid}
        t={t}
        blank={ex.token}
        fill={picked}
        fillState={picked ? stateOf(picked) : 'idle'}
      />
      <Grid>
        {ex.options.map((o) => (
          <Choice
            key={o}
            label={o}
            kid={kid}
            disabled={locked}
            state={stateOf(o)}
            onPress={() => {
              setPicked(o);
              onAnswer({ type: 'choice', value: o });
            }}>
            <T style={{ fontSize: 28, lineHeight: 44 }}>{o}</T>
            {romanize ? <Muted style={{ fontSize: 14 }}>{romanOf(o, ex.item)}</Muted> : null}
          </Choice>
        ))}
      </Grid>
    </View>
  );
}
