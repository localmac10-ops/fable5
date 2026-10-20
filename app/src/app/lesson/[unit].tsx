// Plays one level of a unit (?level=N, default 0) through the lesson engine. Until the
// learner screens arrive (Wave 2), it uses the prototype store for language, romanization and
// XP, and shows a simple summary.

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LessonPlayer } from '@/components/lesson/LessonPlayer';
import { Button, colors, Pill, T } from '@/components/ui';
import { buildLevel, lessonT, type SessionResult } from '@/lib/lesson';
import { levelCount } from '@/lib/plan';
import { content, useStore } from '@/lib/store';

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Lesson() {
  const params = useLocalSearchParams<{ unit: string; level?: string }>();
  const { t: appT, lang, romanize, finishLesson } = useStore();
  const unit = content.units.find((u) => u.unit === params.unit);
  const levels = unit ? levelCount(unit) : 1;
  const [level, setLevel] = useState(() => Math.min(levels - 1, Math.max(0, Math.floor(Number(params.level ?? 0)) || 0)));
  const [result, setResult] = useState<SessionResult | null>(null);
  const kid = unit?.course === 'kids';
  const t = lessonT(lang, kid);
  // The whole pack lets equally-right Sanskrit from other units be accepted (gender/politeness variants).
  const exercises = useMemo(() => (unit ? buildLevel(unit, level, lang, kid, content.units) : []), [unit, level, lang, kid]);

  if (!unit) {
    return (
      <SafeAreaView style={[s.fill, s.center, { padding: 24, gap: 16 }]}>
        <T style={{ fontSize: 18 }}>{t.notFound}</T>
        <Button label={t.back} onPress={leave} />
      </SafeAreaView>
    );
  }

  if (result) {
    const firstTry = result.outcomes.filter((o) => o.firstTry).length;
    const perfect = result.outcomes.length > 0 && firstTry === result.outcomes.length;
    const xp = 10 + firstTry + (perfect ? 5 : 0);
    const pct = result.outcomes.length ? Math.round((100 * firstTry) / result.outcomes.length) : 100;
    const hasNext = level + 1 < levels;
    const collect = () => finishLesson(unit.unit, xp);
    return (
      <SafeAreaView style={[s.fill, s.center, { padding: 24, gap: 12 }]}>
        <T style={{ fontSize: 96 }}>🦜</T>
        <T bold style={{ fontSize: 28, textAlign: 'center' }}>{t.done}</T>
        <T style={{ color: colors.muted }}>
          {unit.title[lang]} · {t.level} {level + 1}/{levels}
        </T>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pill label={`+${xp} ${appT.xp}`} color="#92400E" bg={colors.saffronLight} />
          <Pill label={`${pct}% ${t.firstTry}`} color={colors.greenDark} bg={colors.greenLight} />
        </View>
        <View style={s.actions}>
          {hasNext && (
            <Button
              label={`${t.nextLevel} (${level + 2}/${levels})`}
              onPress={() => {
                collect();
                setResult(null);
                setLevel(level + 1);
              }}
            />
          )}
          <Button
            label={t.next}
            tone={hasNext ? 'plain' : 'green'}
            onPress={() => {
              collect();
              leave();
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <LessonPlayer
      kind="level"
      course={unit.course}
      unit={unit.unit}
      level={level}
      exercises={exercises}
      lang={lang}
      romanize={romanize}
      kid={kid}
      onFinish={setResult}
      onQuit={leave}
      // Wave 2 wires this to useApp().report; the prototype store keeps no reports.
      onReport={() => {}}
    />
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  actions: { maxWidth: 520, width: '100%', gap: 10, marginTop: 8, alignSelf: 'center' },
});
