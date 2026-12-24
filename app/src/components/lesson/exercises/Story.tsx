import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Person, type PersonId, Shuka } from '@/components/art';
import { colors, IconText, Pic, radius, size, T } from '@/components/ui';

import { Choice, choiceState, type ExerciseProps, Muted, Prompt, SanskritLine } from '../kit';

/** A conversation between travellers, or a picture book for children. Not graded; questions follow. */
export function StoryRead({ ex, ...rest }: ExerciseProps<'story'>) {
  const { lang, t } = rest;
  const first = ex.story.lines[0]?.who;
  return (
    <View style={{ gap: 24 }}>
      <View style={{ gap: 4 }}>
        <Prompt>{ex.story.title[lang]}</Prompt>
        <Muted>{ex.story.lines[0]?.picture ? t.readPictures : t.readStory}</Muted>
      </View>
      {ex.story.lines.map((line, i) => line.picture ? (
        <View key={i} style={s.page}>
          <View style={s.pictures}>
            {line.picture.split(' ').map((p, n) => (
              <Pic key={n} of={p} size={80} />
            ))}
          </View>
          <SanskritLine item={line} hint={false} {...rest} />
          <T style={{ color: colors.muted, textAlign: 'center' }}>{line[lang]}</T>
        </View>
      ) : (
        <View key={i} style={[s.turn, line.who !== first && { flexDirection: 'row-reverse' }]}>
          <View style={s.face}>{line.who === 'shuka' ? <Shuka size={48} /> : <Person id={line.who as PersonId} size={48} />}</View>
          <View style={[s.bubble, line.who !== first && { backgroundColor: colors.primaryLight, borderColor: colors.primaryLight }]}>
            <SanskritLine item={line} compact {...rest} />
            <Meaning text={line[lang]} {...rest} />
          </View>
        </View>
      ))}
    </View>
  );
}

function Meaning({ text, t }: { text: string; t: ExerciseProps<'story'>['t'] }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={open ? t.hideMeaning : t.showMeaning}
      aria-expanded={open}
      onPress={() => setOpen(!open)}
      style={{ minHeight: 44, justifyContent: 'center', paddingVertical: 8 }}>
      {open ? (
        <T>{text}</T>
      ) : (
        <IconText icon="languages" small color={colors.primary}>
          {t.showMeaning}
        </IconText>
      )}
    </Pressable>
  );
}

/** A question about the story. */
export function Question({ ex, kid, locked, onAnswer }: ExerciseProps<'question'>) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <View style={{ gap: 24 }}>
      <Prompt>{ex.question}</Prompt>
      <View style={{ gap: 12 }}>
        {ex.options.map((o) => (
          <Choice
            key={o}
            label={o}
            kid={kid}
            wide
            disabled={locked}
            state={choiceState(o, picked, ex.correct, locked)}
            onPress={() => {
              setPicked(o);
              onAnswer({ type: 'choice', value: o });
            }}>
            {ex.pictures?.[o] ? (
              <View style={s.option}>
                <Pic of={ex.pictures[o]} size={56} />
                <T style={{ fontSize: size.lg, flexShrink: 1 }}>{o}</T>
              </View>
            ) : (
              <T style={{ fontSize: size.lg, textAlign: 'center' }}>{o}</T>
            )}
          </Choice>
        ))}
      </View>
    </View>
  );
}

/** One line from an old text, now readable word by word. Not graded. */
export function VerseRead({ ex, ...rest }: ExerciseProps<'verse'>) {
  const { lang, t } = rest;
  return (
    <View style={{ flexGrow: 1, justifyContent: 'center', gap: 24 }}>
      <View style={{ alignItems: 'center' }}>
        <Shuka pose="read" size={144} />
      </View>
      <Prompt>{t.fromOldText}</Prompt>
      <View style={s.verse}>
        <SanskritLine item={ex.verse} {...rest} />
        <T style={{ fontSize: size.lg }}>{ex.verse[lang]}</T>
        <Muted style={{ fontSize: size.sm }}>{ex.verse.source[lang]}</Muted>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { gap: 12, backgroundColor: colors.bg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 16 },
  pictures: { flexDirection: 'row', justifyContent: 'center', gap: 12, paddingVertical: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 16, width: '100%' },
  turn: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  /** One width for everyone, so all the bubbles match. */
  face: { width: 48, alignItems: 'center' },
  bubble: { flex: 1, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16, paddingTop: 8, backgroundColor: colors.bg },
  verse: { gap: 12, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 16 },
});
