import { StyleSheet, View } from 'react-native';

import { Shuka } from '@/components/art';
import { colors, Pic, radius, size, T } from '@/components/ui';
import { meaning } from '@/lib/explain';
import { readingOf } from '@/lib/translit';

import { type ExerciseProps, Muted, Prompt } from '../kit';

/** The unit's idea, before its first level. Not graded. */
export function Tip({ ex, t }: ExerciseProps<'tip'>) {
  return (
    <View style={s.middle}>
      <View style={{ alignItems: 'center' }}>
        <Shuka pose="read" size={144} />
      </View>
      <View style={{ gap: 4 }}>
        <Prompt>{ex.title}</Prompt>
        <Muted>{ex.goal}</Muted>
      </View>
      <View style={s.tip}>
        <T bold style={{ color: colors.marigoldDark }}>
          {t.tip}
        </T>
        <T>{ex.body}</T>
      </View>
    </View>
  );
}

/** New words, shown before they are asked. Not graded. */
export function Teach({ ex, lang, romanize, kid, t }: ExerciseProps<'teach'>) {
  const one = ex.cards.length === 1;
  return (
    <View style={s.middle}>
      <Prompt kid={kid}>{one ? t.newWord : t.newWords}</Prompt>
      <View style={{ gap: 12 }}>
        {ex.cards.map(({ word, picture }) => (
          <View key={word.w} style={[s.card, one && s.cardOne]} accessible accessibilityLabel={`${word.w}: ${meaning(word, lang)}`}>
            {picture ? <Pic of={picture} size={one ? 120 : 64} /> : null}
            <View style={[one ? { alignItems: 'center' } : { flex: 1 }]}>
              <T sa style={{ fontSize: one ? size.xxxl : size.xxl }}>
                {word.w}
              </T>
              {romanize ? <Muted style={{ fontSize: size.sm }}>{readingOf(word.w, romanize, word.iast)}</Muted> : null}
              {/* With a picture the meaning sits below the word; without one it has its own column. */}
              {picture || one ? <T style={{ fontSize: size.lg }}>{meaning(word, lang)}</T> : null}
            </View>
            {picture || one ? null : <T style={{ flex: 1, fontSize: size.lg }}>{meaning(word, lang)}</T>}
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  middle: { flexGrow: 1, justifyContent: 'center', gap: 24 },
  tip: { backgroundColor: colors.marigoldLight, borderRadius: radius.md, padding: 16, gap: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 88,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  cardOne: { flexDirection: 'column', paddingVertical: 24 },
});
