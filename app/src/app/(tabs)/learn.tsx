// Learn tab: stats strip with the course switcher, then the course path.

import { useRef, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';

import { ADULT_COURSES, UNITS } from '@/components/screens/content';
import { H, OptionCard, Page, Sheet } from '@/components/screens/kit';
import { CoursePath } from '@/components/screens/Path';
import { StatsBar } from '@/components/screens/StatsBar';
import { fmt, sT } from '@/components/screens/strings';
import { Button, size, width } from '@/components/ui';
import { courseUnits } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';
import type { Course } from '@/lib/types';

export default function Learn() {
  const { profile, progress, updateProfile } = useApp();
  const [picker, setPicker] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  // Rounded, so the path re-renders only every few hundred points of scrolling.
  const [scrollY, setScrollY] = useState(0);
  if (!profile || !progress) return null;
  const t = sT(profile.lang);
  const course: Course = ADULT_COURSES.includes(profile.course) ? profile.course : 'adult';

  const choose = (c: Course) => {
    setPicker(false);
    if (c !== profile.course) updateProfile({ course: c });
  };

  return (
    <Page tab header={<StatsBar onCourse={() => setPicker(true)} maxWidth={width.path} />} scrollRef={scrollRef} onScroll={(y) => setScrollY(Math.round(y / 300) * 300)} contentStyle={{ maxWidth: width.path }}>
      <CoursePath key={course} course={course} progress={progress} lang={profile.lang} t={t} scrollRef={scrollRef} scrollY={scrollY} />

      <Sheet visible={picker} onClose={() => setPicker(false)} closeLabel={t.close}>
        <H size={size.lg}>{t.chooseCourse}</H>
        {ADULT_COURSES.map((c) => {
          const units = courseUnits(UNITS, c);
          const done = units.filter((u) => progress.units[u.unit]?.completed).length;
          const info = t.courses[c];
          return (
            <OptionCard
              key={c}
              icon={info.icon}
              title={info.title}
              sub={`${info.sub} · ${fmt(t.unitsDone, { n: done, m: units.length })}`}
              selected={c === course}
              onPress={() => choose(c)}
            />
          );
        })}
        <Button label={t.cancel} tone="plain" onPress={() => setPicker(false)} />
      </Sheet>
    </Page>
  );
}
