// Practice tab: a review session from due cards and past mistakes (units the learner has
// started), and the words list. Unlimited and free: practice is never locked behind anything.

import { router } from 'expo-router';
import { View } from 'react-native';

import { endOfToday, learnedWords, startedUnits } from '@/components/screens/content';
import { Card, H, Muted, Page } from '@/components/screens/kit';
import { openSession } from '@/components/screens/nav';
import { StatsBar } from '@/components/screens/StatsBar';
import { fmt, sT } from '@/components/screens/strings';
import { Button, colors, T } from '@/components/ui';
import { dueKcs, lettersLearned } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';

export default function Practice() {
  const { profile, progress } = useApp();
  if (!profile || !progress) return null;
  const t = sT(profile.lang);
  const started = startedUnits(progress, false);
  const due = dueKcs(progress, endOfToday()).length;
  const mistakes = progress.mistakes.length;
  const words = learnedWords(progress, profile.lang).length;
  const letters = lettersLearned(progress);
  const canReview = started.length > 0;

  return (
    <Page header={<StatsBar />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <T style={{ fontSize: 48 }}>🦜</T>
        <View style={{ flex: 1, gap: 2 }}>
          <H size={26}>{t.practiceTitle}</H>
          <Muted>{t.practiceSub}</Muted>
        </View>
      </View>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <T style={{ fontSize: 34 }}>🔁</T>
          <View style={{ flex: 1, gap: 2 }}>
            <H size={20}>{t.reviewTitle}</H>
            {canReview ? (
              <>
                <T>• {fmt(t.reviewDue, { n: due })}</T>
                <T>• {fmt(t.reviewMistakes, { n: mistakes })}</T>
              </>
            ) : (
              <Muted>{t.reviewEmpty}</Muted>
            )}
          </View>
        </View>
        {canReview ? (
          <>
            {due + mistakes === 0 ? <Muted>{t.reviewCaughtUp}</Muted> : null}
            <Button label={due + mistakes === 0 ? t.reviewAnyway : t.reviewStart} onPress={() => openSession({ kind: 'review' })} />
          </>
        ) : (
          <Button label={t.goLearn} onPress={() => router.navigate('/learn')} />
        )}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <T style={{ fontSize: 34 }}>📚</T>
          <View style={{ flex: 1, gap: 2 }}>
            <H size={20}>{t.wordsTitle}</H>
            <T>{fmt(t.wordsLearnedN, { n: words })}</T>
            {letters > 0 ? <T style={{ color: colors.muted }}>{fmt(t.lettersLearnedN, { n: letters })}</T> : null}
          </View>
        </View>
        <Button label={t.seeWords} tone="plain" onPress={() => router.push('/words')} />
      </Card>
    </Page>
  );
}
