// Runs any list of exercises: progress bar, Check/Continue, feedback, re-queued mistakes (no
// hearts), "Report a problem", and a quit confirmation drawn in the page (alert/confirm do not
// work in the web preview). Reports the finished session through onFinish.

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Shuka } from '@/components/art';
import { Button, colors, Icon, Pill, radius, size, T } from '@/components/ui';
import {
  advance,
  type Answer,
  checkAnswer,
  currentIndex,
  type Exercise,
  type Feedback,
  grade,
  isGraded,
  isTyping,
  lessonT,
  markSeen,
  MAX_RETRIES,
  passes,
  progress,
  sessionResult,
  type SessionKind,
  type SessionResult,
  startSession,
} from '@/lib/lesson';
import type { Report } from '@/lib/progress/model';
import type { HelpScript } from '@/lib/translit';
import type { Course, Lang } from '@/lib/types';

import { ExerciseView } from './ExerciseView';
import { FeedbackPanel, feedbackTone } from './FeedbackPanel';

export type LessonPlayerProps = {
  kind: SessionKind;
  course: Course;
  unit?: string;
  level?: number;
  section?: number;
  exercises: Exercise[];
  lang: Lang;
  romanize: HelpScript | false;
  kid: boolean;
  onFinish(result: SessionResult): void; // after the last exercise; the caller shows the summary
  onQuit(): void;
  /** `note`: the learner's current answer, if any (e.g. the answer that was rejected). */
  onReport?(itemId: string, reason: Report['reason'], note?: string): void;
};

const REASONS: Report['reason'][] = ['wrong_answer_rejected', 'wrong_answer_accepted', 'translation', 'sanskrit', 'other'];

export function LessonPlayer(props: LessonPlayerProps) {
  const sig = `${props.kid}:${props.exercises.map((e) => e.id).join('|')}`;
  // A new exercise list (by ids) starts a new session; re-renders with an equal list do not.
  return <Player key={sig} {...props} />;
}

function Player({ kind, course, unit, level, section, exercises: given, lang, romanize, kid, onFinish, onQuit, onReport }: LessonPlayerProps) {
  // Kids never type, whatever the caller passes (PRD §8).
  const exercises = useMemo(() => (kid ? given.filter((e) => !isTyping(e)) : given), [given, kid]);
  const t = lessonT(lang, kid);
  const roman = kid ? false : romanize;

  const [session, setSession] = useState(() => startSession(exercises));
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [requeued, setRequeued] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [quitOpen, setQuitOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState<string[]>([]);
  const [thanks, setThanks] = useState(false);
  const startedAt = useRef(Date.now());
  const finished = useRef(false);
  const thanksTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const index = currentIndex(session);
  const ex = index !== undefined ? exercises[index] : undefined;
  const graded = ex ? isGraded(ex) : false;

  useEffect(() => {
    if (ex || finished.current) return;
    finished.current = true;
    onFinish(sessionResult({ kind, course, unit, level, section }, session, exercises, startedAt.current, Date.now()));
  }, [ex, kind, course, unit, level, section, session, exercises, onFinish]);

  // Android back button asks before leaving, like the ✕.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setQuitOpen((open) => !open);
      return true;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => () => {
    if (thanksTimer.current) clearTimeout(thanksTimer.current);
  }, []);

  function check(a: Answer | null = answer) {
    if (!ex || index === undefined || !a || feedback) return;
    const f = checkAnswer(ex, a, lang);
    const ok = passes(f);
    const match = a.type === 'match' ? a : null;
    setSession((s) => grade(s, index, ok, { missedBefore: !!match?.missed, itemId: match?.missedItemId }));
    setRequeued(!ok && session.misses[index] + 1 <= MAX_RETRIES);
    setFeedback(f);
    const said = f.verdict === 'correct' ? t.correct : f.verdict === 'typo' ? `${t.typo} ${f.answer}` : `${t.wrong} ${f.answer}`;
    AccessibilityInfo.announceForAccessibility?.(said);
  }

  function next() {
    if (index === undefined) return;
    setSession((s) => advance(graded ? s : markSeen(s, index)));
    setAnswer(null);
    setFeedback(null);
    setShowWhy(false);
    setRequeued(false);
  }

  function onAnswer(a: Answer | null) {
    setAnswer(a);
    if (a?.type === 'match') check(a); // matching grades itself when the last pair is found
  }

  function report(reason: Report['reason']) {
    if (!ex || !onReport) return;
    onReport(ex.itemId, reason, noteFor(answer));
    setReported((r) => [...r, ex.id]);
    setReportOpen(false);
    setThanks(true);
    if (thanksTimer.current) clearTimeout(thanksTimer.current);
    thanksTimer.current = setTimeout(() => setThanks(false), 2500);
  }

  const pct = Math.round(progress(session) * 100);
  const tone = feedback ? feedbackTone(feedback) : null;
  const canReport = !!onReport && !kid && !!ex;

  let footer: { label: string; onPress(): void; disabled: boolean };
  if (!ex) footer = { label: t.next, onPress: () => {}, disabled: true };
  else if (!graded || feedback) footer = { label: t.next, onPress: next, disabled: false };
  else footer = { label: t.check, onPress: () => check(), disabled: !answer };

  return (
    <SafeAreaView style={s.fill}>
      <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.top}>
          <Pressable accessibilityRole="button" accessibilityLabel={t.close} onPress={() => setQuitOpen(true)} hitSlop={8} style={[s.icon, kid && s.iconKid]}>
            <Icon name="x" color={colors.muted} />
          </Pressable>
          <View
            style={[s.progress, kid && { height: 20 }, !canReport && { marginRight: 8 }]}
            accessibilityRole="progressbar"
            accessibilityLabel={t.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}>
            <View style={[s.progressFill, { width: `${pct}%` }]} />
          </View>
          {canReport && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.report}
              onPress={() => setReportOpen(true)}
              disabled={reported.includes(ex.id)}
              hitSlop={8}
              style={s.icon}>
              <Icon name="flag" size={20} color={reported.includes(ex.id) ? colors.line : colors.muted} />
            </Pressable>
          )}
        </View>
        {thanks && (
          <View style={s.notes} accessibilityLiveRegion="polite">
            <Pill icon="check" label={t.reportThanks} color={colors.leafDark} bg={colors.leafLight} />
          </View>
        )}

        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          {ex ? (
            <ExerciseView
              key={`${ex.id}@${session.pos}`}
              ex={ex}
              lang={lang}
              romanize={roman}
              kid={kid}
              t={t}
              locked={feedback !== null}
              onAnswer={onAnswer}
              onSubmit={() => (feedback ? next() : check())}
            />
          ) : (
            <View style={{ alignItems: 'center', paddingTop: 80 }}>
              <Shuka size={176} />
            </View>
          )}
        </ScrollView>

        {/* Matching checks itself, pair by pair: no button until it is done. */}
        {ex?.kind === 'match_pairs' && !feedback ? null : (
          <View style={[s.footer, tone && { backgroundColor: tone.bg }]}>
            <View style={s.footerInner}>
              {feedback && ex && (
                <FeedbackPanel
                  feedback={feedback}
                  ex={ex}
                  lang={lang}
                  romanize={roman}
                  kid={kid}
                  t={t}
                  requeued={requeued}
                  showWhy={showWhy}
                  onToggleWhy={() => setShowWhy((w) => !w)}
                />
              )}
              <Button
                label={footer.label}
                tone={feedback?.verdict === 'wrong' ? 'red' : feedback ? 'leaf' : 'primary'}
                disabled={footer.disabled}
                onPress={footer.onPress}
                style={kid ? { minHeight: 60 } : undefined}
              />
            </View>
          </View>
        )}
      </KeyboardAvoidingView>

      {quitOpen && (
        <Sheet onDismiss={() => setQuitOpen(false)} label={t.quitTitle} dismissLabel={t.keepGoing}>
          <T bold style={{ fontSize: size.lg }}>{t.quitTitle}</T>
          <T style={{ color: colors.muted }}>{t.quitBody}</T>
          <Button label={t.keepGoing} onPress={() => setQuitOpen(false)} style={kid ? { minHeight: 60 } : undefined} />
          <Button label={t.quit} tone="plain" onPress={onQuit} style={kid ? { minHeight: 60 } : undefined} />
        </Sheet>
      )}

      {reportOpen && ex && (
        <Sheet onDismiss={() => setReportOpen(false)} label={t.reportTitle} dismissLabel={t.cancel}>
          <T bold style={{ fontSize: size.lg }}>{t.reportTitle}</T>
          {REASONS.map((r) => (
            <Pressable key={r} accessibilityRole="button" accessibilityLabel={t.reasons[r]} onPress={() => report(r)} style={s.reason}>
              <T>{t.reasons[r]}</T>
            </Pressable>
          ))}
          <Button label={t.cancel} tone="plain" onPress={() => setReportOpen(false)} />
        </Sheet>
      )}
    </SafeAreaView>
  );
}

/** What the learner has answered so far, as text for a problem report. */
function noteFor(a: Answer | null): string | undefined {
  if (!a) return undefined;
  if (a.type === 'text' || a.type === 'choice') return a.value || undefined;
  if (a.type === 'tiles') return a.value.join(' ') || undefined;
  return undefined;
}

/** A bottom sheet over the page, with a dimmed backdrop that dismisses it. */
function Sheet({ children, onDismiss, label, dismissLabel }: { children: ReactNode; onDismiss(): void; label: string; dismissLabel: string }) {
  return (
    <View style={s.overlay} aria-modal accessibilityViewIsModal accessibilityLabel={label}>
      <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={dismissLabel} onPress={onDismiss} />
      <View style={s.sheet}>{children}</View>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 8, maxWidth: 560, width: '100%', alignSelf: 'center' },
  icon: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  iconKid: { minWidth: 56, minHeight: 56 },
  progress: { flex: 1, height: 12, borderRadius: radius.sm, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.leaf, borderRadius: radius.sm },
  notes: { paddingHorizontal: 16, gap: 8, maxWidth: 560, width: '100%', alignSelf: 'center', alignItems: 'flex-start' },
  body: { flexGrow: 1, padding: 16, gap: 24, maxWidth: 560, width: '100%', alignSelf: 'center', paddingBottom: 32 },
  footer: { borderTopWidth: 1, borderColor: colors.line },
  footerInner: { padding: 16, gap: 12, maxWidth: 560, width: '100%', alignSelf: 'center' },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: 20,
    paddingBottom: 32,
    gap: 12,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  reason: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
  },
});
