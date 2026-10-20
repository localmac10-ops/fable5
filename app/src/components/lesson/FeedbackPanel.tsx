// What the learner sees after Check: right/wrong (icon + words + colour), the correct answer,
// "also correct", "watch your spelling", and a "Why?" grammar explanation for sentences.

import { Pressable, StyleSheet, View } from 'react-native';

import { colors, T } from '@/components/ui';
import { explainSentence, whyForm } from '@/lib/explain';
import { type Exercise, type Feedback, type LessonStrings, sentenceOf } from '@/lib/lesson';
import type { Lang } from '@/lib/types';

const TONE = {
  correct: { bg: colors.greenLight, fg: colors.greenDark, icon: '✓' },
  typo: { bg: colors.saffronLight, fg: '#92400E', icon: '✓' },
  wrong: { bg: colors.redLight, fg: colors.red, icon: '✗' },
} as const;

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
  romanize: boolean;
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
    <View style={{ gap: 6 }} accessibilityLiveRegion="assertive">
      <T bold style={{ fontSize: 20, color: tone.fg }}>
        {tone.icon} {title}
      </T>
      {showAnswer ? (
        <View>
          <T style={{ fontSize: 20 }}>
            {f.picture ? `${f.picture} ` : ''}
            {f.answer}
          </T>
          {romanize && f.answerRoman ? <T style={{ color: colors.muted }}>{f.answerRoman}</T> : null}
        </View>
      ) : null}
      {f.verdict !== 'wrong' && f.alsoCorrect ? (
        <View>
          <T>
            <T bold>{t.alsoCorrect}</T> {f.alsoCorrect}
          </T>
          {romanize && f.alsoCorrectRoman ? <T style={{ color: colors.muted }}>{f.alsoCorrectRoman}</T> : null}
        </View>
      ) : null}
      {requeued ? <T style={{ color: colors.muted, fontSize: 14 }}>↻ {t.comesBack}</T> : null}
      {canExplain && (
        <Pressable
          accessibilityRole="button"
          aria-expanded={showWhy}
          accessibilityLabel={showWhy ? t.hideWhy : t.why}
          onPress={onToggleWhy}
          style={s.why}>
          <T bold style={{ color: colors.greenDark, textDecorationLine: 'underline' }}>{showWhy ? t.hideWhy : t.why}</T>
        </Pressable>
      )}
      {canExplain && showWhy && sentence && (
        <View style={s.whyBox}>
          {ex.kind === 'fill_ending' && whyForm(ex.word, lang) ? (
            <T bold style={{ fontSize: 15 }}>{whyForm(ex.word, lang)}</T>
          ) : null}
          {explainSentence(sentence, lang).map((n, i) => (
            <T key={i} style={{ fontSize: 15 }}>
              <T bold style={{ fontSize: 15 }}>{n.w}</T>
              {romanize ? ` (${n.iast})` : ''} — {n.meaning}
              {n.grammar ? ` · ${n.grammar}` : ''}
            </T>
          ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  why: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  whyBox: { gap: 4, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 12, padding: 10 },
});
