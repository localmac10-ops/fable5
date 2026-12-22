// The strip at the top of the tabs: course (optional, opens the course picker), streak, Ratna,
// and today's XP against the daily goal. Informational, never a nag.

import { Pressable, StyleSheet, View } from 'react-native';

import { MAX_W, ProgressBar } from '@/components/screens/kit';
import { fmt, sT } from '@/components/screens/strings';
import { colors, Icon, Pic, radius, size, T } from '@/components/ui';
import { displayStreak, practicedToday, todayXp } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';

export function StatsBar({ onCourse, maxWidth = MAX_W }: { onCourse?: () => void; maxWidth?: number }) {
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
      <View style={[s.row, { maxWidth: maxWidth - 32 }]}>
        {onCourse ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={fmt(t.switchCourse, { c: course.title })}
            onPress={onCourse}
            style={({ pressed }) => [s.course, pressed && { backgroundColor: colors.primaryLight }]}>
            <T bold numberOfLines={1} style={{ fontSize: size.sm }}>
              {course.short}
            </T>
            <Icon name="chevron-down" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
        <View style={s.stats}>
          <StatPill icon="🔥" value={streak} label={fmt(t.statStreak, { n: streak })} faded={!lit} />
          <StatPill icon="💎" value={progress.gems} label={fmt(t.statGems, { n: progress.gems })} />
          <StatPill icon="⚡" value={`${xp}/${goal}`} label={fmt(t.statToday, { n: xp, g: goal })} />
        </View>
      </View>
      <View style={[s.row, { maxWidth: maxWidth - 32 }]}>
        <ProgressBar value={xp} max={goal} label={fmt(t.statToday, { n: xp, g: goal })} height={4} color={xp >= goal ? colors.leaf : colors.marigold} />
      </View>
    </View>
  );
}

function StatPill({ icon, value, label, faded }: { icon: string; value: string | number; label: string; faded?: boolean }) {
  return (
    <View style={s.stat} accessible accessibilityLabel={label}>
      <Pic of={icon} size={20} faded={faded} />
      <T bold style={{ fontSize: size.sm, color: faded ? colors.muted : colors.ink }}>
        {value}
      </T>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: colors.bg, paddingHorizontal: 16, paddingVertical: 8, gap: 8, borderBottomWidth: 1, borderColor: colors.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', alignSelf: 'center' },
  course: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingLeft: 16,
    paddingRight: 12,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.lineDark,
    flexShrink: 1,
  },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 16, marginLeft: 'auto' },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
});
