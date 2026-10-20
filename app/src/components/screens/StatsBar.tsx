// The strip at the top of the tabs: course (optional, opens the course picker), streak 🔥,
// Ratna 💎, and today's XP against the daily goal. Informational, never a nag.

import { Pressable, StyleSheet, View } from 'react-native';

import { ProgressBar, MAX_W } from '@/components/screens/kit';
import { fmt, sT } from '@/components/screens/strings';
import { colors, T } from '@/components/ui';
import { displayStreak, practicedToday, todayXp } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';

export function StatsBar({ onCourse }: { onCourse?: () => void }) {
  const { profile, progress } = useApp();
  if (!profile || !progress) return null;
  const t = sT(profile.lang);
  const now = new Date();
  const streak = displayStreak(progress, now);
  const lit = practicedToday(progress, now);
  const xp = todayXp(progress, now);
  const goal = profile.dailyGoalXp > 0 ? profile.dailyGoalXp : 20;
  const course = t.courses[profile.course];

  return (
    <View style={s.wrap}>
      <View style={s.row}>
        {onCourse ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={fmt(t.switchCourse, { c: course.title })}
            onPress={onCourse}
            style={({ pressed }) => [s.course, pressed && { opacity: 0.7 }]}>
            <T bold style={{ fontSize: 18 }}>
              {course.icon}
            </T>
            <T bold style={{ fontSize: 14 }}>
              {course.short} ▾
            </T>
          </Pressable>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        <View style={s.stats}>
          <View style={s.stat} accessible accessibilityLabel={fmt(t.statStreak, { n: streak })}>
            <T style={{ fontSize: 18, opacity: lit ? 1 : 0.45 }}>🔥</T>
            <T bold style={{ color: lit ? '#C2410C' : colors.muted }}>{streak}</T>
          </View>
          <View style={s.stat} accessible accessibilityLabel={fmt(t.statGems, { n: progress.gems })}>
            <T style={{ fontSize: 18 }}>💎</T>
            <T bold style={{ color: '#1D4ED8' }}>{progress.gems}</T>
          </View>
          <View style={s.stat} accessible accessibilityLabel={fmt(t.statToday, { n: xp, g: goal })}>
            <T style={{ fontSize: 18 }}>⚡</T>
            <T bold style={{ color: xp >= goal ? colors.greenDark : colors.ink }}>
              {xp}/{goal}
            </T>
          </View>
        </View>
      </View>
      <View style={s.row}>
        <ProgressBar value={xp} max={goal} label={fmt(t.statToday, { n: xp, g: goal })} height={6} color={xp >= goal ? colors.green : colors.saffron} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { borderBottomWidth: 2, borderColor: colors.line, backgroundColor: colors.bg, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 8, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: MAX_W - 24, width: '100%', alignSelf: 'center' },
  course: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: colors.line,
    marginRight: 'auto',
  },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 14, marginLeft: 'auto' },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
});
