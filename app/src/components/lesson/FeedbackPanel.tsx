// What the learner sees after Check: right/wrong (icon + words + colour), the correct answer,
// "also correct", "watch your spelling", and a "Why?" grammar explanation for sentences.

import { Pressable, StyleSheet, View } from 'react-native';

import { colors, Icon, type IconName, IconText, Pic, radius, size, T } from '@/components/ui';
import { explainSentence, joinRule, whyForm } from '@/lib/explain';
import { type Exercise, type Feedback, type LessonStrings, sentenceOf } from '@/lib/lesson';
import { type HelpScript, readingOf } from '@/lib/translit';
import type { Lang } from '@/lib/types';

const TONE: Record<Feedback['verdict'], { bg: string; fg: string; icon: IconName }> = {
  correct: { bg: colors.leafLight, fg: colors.leafDark, icon: 'check' },
  typo: { bg: colors.marigoldLight, fg: colors.marigoldDark, icon: 'check' },
  wrong: { bg: colors.redLight, fg: colors.redDark, icon: 'x' },
};

export function feedbackTone(f: Feedback) {
  return TONE[f.verdict];
}

export function FeedbackPanel({
  feedback: f,
  ex,
  lang,
  romanize,
  kid,
  t,
  requeued,
  showWhy,
  onToggleWhy,
}: {
  feedback: Feedback;
  ex: Exercise;
  lang: Lang;
  romanize: HelpScript | false;
  kid: boolean;
  t: LessonStrings;
  requeued: boolean;
  showWhy: boolean;
  onToggleWhy(): void;
}) {
  const tone = TONE[f.verdict];
  const title =
    f.verdict === 'correct' ? (kid ? t.great : t.correct) : f.verdict === 'typo' ? t.typo : kid ? t.notQuite : t.wrong;
  const sentence = sentenceOf(ex);
  const canExplain = !kid && sentence !== null && sentence.words.some((w) => w.case || w.dhatu || w.ind);
  const showAnswer = f.verdict !== 'correct' && (f.answer || f.picture);
  return (
    <View style={{ gap: 8 }} accessibilityLiveRegion="assertive">
      <View style={s.title}>
        <Icon name={tone.icon} color={tone.fg} stroke={3} />
        <T bold style={{ fontSize: size.lg, color: tone.fg, flexShrink: 1 }}>
          {title}
        </T>
      </View>
      {showAnswer ? (
        <View style={{ gap: 4 }}>
          {f.picture ? <Pic of={f.picture} size={48} /> : null}
          <T sa={f.answerRoman !== undefined} style={{ fontSize: f.answerRoman !== undefined ? size.xl : size.lg }}>{f.answer}</T>
          {romanize && f.answerRoman !== undefined ? <T style={{ color: colors.muted }}>{readingOf(f.answer, romanize, f.answerRoman || undefined)}</T> : null}
        </View>
      ) : null}
      {f.verdict !== 'wrong' && f.alsoCorrect ? (
        <View>
          <T>
            <T bold>{t.alsoCorrect}</T> {f.alsoCorrect}
          </T>
          {romanize && f.alsoCorrectRoman ? <T style={{ color: colors.muted }}>{readingOf(f.alsoCorrect, romanize, f.alsoCorrectRoman)}</T> : null}
        </View>
      ) : null}
      {requeued ? <IconText icon="repeat" small color={colors.muted}>{t.comesBack}</IconText> : null}
      {canExplain && (
        <Pressable
          accessibilityRole="button"
          aria-expanded={showWhy}
          accessibilityLabel={showWhy ? t.hideWhy : t.why}
          onPress={onToggleWhy}
          style={s.why}>
          <T bold style={{ color: colors.primaryDark, textDecorationLine: 'underline' }}>{showWhy ? t.hideWhy : t.why}</T>
        </Pressable>
      )}
      {canExplain && showWhy && sentence && (
        <View style={s.whyBox}>
          {ex.kind === 'fill_ending' && whyForm(ex.word, lang) ? (
            <T bold style={{ fontSize: size.sm }}>{whyForm(ex.word, lang)}</T>
          ) : null}
          {(ex.kind === 'join' ? [ex.pair] : (sentence.pairs ?? [])).map((p) => (
            <T key={`j${p.at}`} style={{ fontSize: size.sm }}>
              <T bold style={{ fontSize: size.sm }}>{`${sentence.words[p.at].w} + ${sentence.words[p.at + 1].w} → ${p.right}`}</T>
              {` · ${joinRule[p.rule][lang]}`}
            </T>
          ))}
          {explainSentence(sentence, lang).map((n, i) => (
            <T key={i} style={{ fontSize: size.sm }}>
              <T bold style={{ fontSize: size.sm }}>{n.w}</T>
              {romanize ? ` (${readingOf(n.w, romanize, n.iast)})` : ''} — {n.meaning}
              {n.grammar ? ` · ${n.grammar}` : ''}
            </T>
          ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  why: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  whyBox: { gap: 4, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: radius.md, padding: 12 },
});
