// The one place any session runs, for adults and kids:
//   /session?kind=level&unit=adult-u01&level=0
//   /session?kind=review[&course=…]
//   /session?kind=checkpoint&course=adult&section=1
//   /session?kind=testout&unit=…   /session?kind=challenge&unit=…   /session?kind=story&unit=…
// Builds the exercises, plays them with <LessonPlayer/>, records the result and shows the
// summary. Continue goes back where the learner came from; quitting records nothing.

import { type ErrorBoundaryProps, Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LessonPlayer } from '@/components/lesson/LessonPlayer';
import { endOfToday, findUnit, startedUnits, UNITS } from '@/components/screens/content';
import { H, Splash } from '@/components/screens/kit';
import { goBack } from '@/components/screens/nav';
import { sT } from '@/components/screens/strings';
import { Summary } from '@/components/screens/Summary';
import { Shuka } from '@/components/art';
import { Button, colors, size } from '@/components/ui';
import {
  buildChallenge,
  buildCheckpoint,
  buildLevel,
  buildReview,
  buildStory,
  buildTestOut,
  type Exercise,
  type SessionKind,
  type SessionResult,
} from '@/lib/lesson';
import { dueKcs, type SessionSummary, taughtUnit } from '@/lib/progress/engine';
import type { Profile, ProfileProgress } from '@/lib/progress/model';
import { useApp } from '@/lib/progress/store';
import { levelCount, sectionUnits } from '@/lib/plan';
import type { Course, Unit } from '@/lib/types';

const KINDS: SessionKind[] = ['level', 'review', 'checkpoint', 'testout', 'challenge', 'story'];
const COURSES: Course[] = ['akshara', 'adult', 'kids'];

type Params = { kind?: string; unit?: string; level?: string; course?: string; section?: string };

/** `only`: a review limited to one course (from the URL). */
type Spec = { kind: SessionKind; course: Course; unit?: Unit; level?: number; section?: number; only?: Course };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const int = (v: string | undefined, fallback: number) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Validated session spec from the URL, or null when it cannot be run. Kid profiles only run
 * Kids World and grown-ups only the adult courses, whatever the URL says.
 */
function parseSpec(params: Params, profile: Profile): Spec | null {
  const kind = KINDS.find((k) => k === one(params.kind));
  if (!kind) return null;
  const ownWorld = (c: Course) => (c === 'kids') === (profile.kind === 'kid');
  const courseParam = COURSES.find((c) => c === one(params.course));
  if (courseParam && !ownWorld(courseParam)) return null;
  const unit = findUnit(one(params.unit));
  if (kind === 'level' || kind === 'testout' || kind === 'challenge' || kind === 'story') {
    if (!unit || !ownWorld(unit.course)) return null;
    if (kind !== 'level') return { kind, course: unit.course, unit };
    const level = Math.min(levelCount(unit) - 1, Math.max(0, int(one(params.level), 0)));
    return { kind, course: unit.course, unit, level };
  }
  if (kind === 'checkpoint') {
    const course = courseParam ?? profile.course;
    const section = int(one(params.section), 1);
    if (sectionUnits(UNITS, course, section).length === 0) return null;
    return { kind, course, section };
  }
  return { kind: 'review', course: courseParam ?? profile.course, ...(courseParam ? { only: courseParam } : {}) };
}

function build(spec: Spec, profile: Profile, p: ProfileProgress): Exercise[] {
  const kid = profile.kind === 'kid';
  const lang = profile.lang;
  switch (spec.kind) {
    case 'level':
      return spec.unit ? buildLevel(spec.unit, spec.level ?? 0, lang, kid, UNITS) : [];
    case 'testout':
      return spec.unit ? buildTestOut(spec.unit, lang, UNITS) : [];
    case 'challenge':
      return spec.unit ? buildChallenge(spec.unit, lang, UNITS) : [];
    case 'story':
      return spec.unit ? buildStory(spec.unit, lang) : [];
    case 'checkpoint':
      return buildCheckpoint(sectionUnits(UNITS, spec.course, spec.section ?? 1), lang, UNITS);
    case 'review': {
      // Kids review only Kids World; adults everything they started (a course param narrows it).
      // Only items already taught: not the later levels of a unit in progress.
      const units = startedUnits(p, kid, spec.only)
        .map((u) => taughtUnit(p, u))
        .filter((u) => u.items.length > 0);
      if (units.length === 0) return [];
      return buildReview(units, dueKcs(p, endOfToday()), p.mistakes, lang, kid, undefined, UNITS);
    }
  }
}

/** A session that crashed shows a way out instead of a blank screen (earlier progress is saved). */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const { profile } = useApp();
  const t = sT(profile?.lang ?? 'en');
  const kid = profile?.kind === 'kid';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
      <Shuka />
      <H size={size.lg} style={{ textAlign: 'center', maxWidth: 420 }}>
        {t.sessionError}
      </H>
      <View style={{ width: '100%', maxWidth: 420, gap: 12 }}>
        <Button label={t.tryAgain} onPress={() => void retry()} />
        <Button label={t.back} tone="plain" onPress={() => goBack(kid ? '/kids' : '/learn')} />
      </View>
    </SafeAreaView>
  );
}

export default function SessionRoute() {
  const params = useLocalSearchParams<Params>();
  const { ready, profile, progress } = useApp();
  if (!ready) return <Splash />;
  if (!profile || !progress) return <Redirect href="/" />;
  const sig = [params.kind, params.unit, params.level, params.course, params.section].join('|');
  return <SessionRunner key={`${profile.id}|${sig}`} params={params} profile={profile} progress={progress} />;
}

function SessionRunner({ params, profile, progress }: { params: Params; profile: Profile; progress: ProfileProgress }) {
  const { recordSession, report } = useApp();
  const kid = profile.kind === 'kid';
  const t = sT(profile.lang);
  const [spec, setSpec] = useState<Spec | null>(() => parseSpec(params, profile));
  const [attempt, setAttempt] = useState(0);
  const [done, setDone] = useState<{ result: SessionResult; summary: SessionSummary } | null>(null);
  // Exercises are built from the progress at the start, so recording the result does not rebuild them.
  const progressRef = useRef(progress);

  const exercises = useMemo(
    () => (spec ? build(spec, profile, progressRef.current) : []),
    // `attempt` rebuilds the list for a retry (and remounts the player through its key).
    [spec, attempt, profile.kind, profile.lang],
  );

  const leave = useCallback(() => {
    goBack(kid ? '/kids' : spec?.kind === 'review' ? '/practice' : '/learn');
  }, [kid, spec?.kind]);

  const onFinish = useCallback(
    (result: SessionResult) => {
      const summary = recordSession(result);
      setDone({ result, summary });
    },
    [recordSession],
  );

  const onReport = useCallback((itemId: string, reason: Parameters<typeof report>[1], note?: string) => report(itemId, reason, note), [report]);

  if (!spec || exercises.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
        <Shuka />
        <H size={size.lg} style={{ textAlign: 'center', maxWidth: 420 }}>
          {spec?.kind === 'review' ? t.nothingToReview : t.sessionNotFound}
        </H>
        <View style={{ width: '100%', maxWidth: 420 }}>
          <Button label={t.back} onPress={leave} style={kid ? { minHeight: 60 } : undefined} />
        </View>
      </SafeAreaView>
    );
  }

  if (done) {
    const { result } = done;
    const failedTest = (result.kind === 'testout' || result.kind === 'checkpoint') && !result.passed;
    const unit = spec.unit;
    const hasNext = !kid && result.kind === 'level' && unit !== undefined && (spec.level ?? 0) + 1 < levelCount(unit);
    const again = () => {
      setDone(null);
      setAttempt((a) => a + 1);
    };
    return (
      <Summary
        result={result}
        summary={done.summary}
        profile={profile}
        onContinue={leave}
        onRetry={failedTest && !kid ? again : undefined}
        onNextLevel={
          hasNext
            ? () => {
                setDone(null);
                setSpec({ ...spec, level: (spec.level ?? 0) + 1 });
              }
            : undefined
        }
      />
    );
  }

  return (
    <LessonPlayer
      key={`${spec.kind}:${spec.unit?.unit ?? spec.course}:${spec.level ?? spec.section ?? ''}:${attempt}`}
      kind={spec.kind}
      course={spec.course}
      unit={spec.unit?.unit}
      level={spec.level}
      section={spec.section}
      exercises={exercises}
      lang={profile.lang}
      romanize={profile.romanize && profile.helpScript}
      kid={kid}
      onFinish={onFinish}
      onQuit={leave}
      onReport={onReport}
    />
  );
}
