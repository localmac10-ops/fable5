// Profile tab: who is learning, totals, streak and freezes (buy with Ratna), a 7-day XP chart,
// this month's days learned, and links to Settings and the profile switcher.

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MonthCalendar, WeekChart } from '@/components/screens/Charts';
import { learnedWords } from '@/components/screens/content';
import { Card, H, IconButton, Muted, Page, Stat } from '@/components/screens/kit';
import { days, fmt, sT } from '@/components/screens/strings';
import { Button, colors, IconText, Pic, radius, size, T } from '@/components/ui';
import { displayStreak, FREEZE_COST, lettersLearned, localDay, MAX_FREEZES, recentDays } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';

export default function ProfileTab() {
  const { profile, progress, buyFreeze } = useApp();
  const [note, setNote] = useState<string | null>(null);
  if (!profile || !progress) return null;
  const t = sT(profile.lang);
  const now = new Date();
  const since = new Date(profile.createdAt);
  const freezes = progress.streak.freezes;
  const full = freezes >= MAX_FREEZES;
  const affordable = progress.gems >= FREEZE_COST;

  const buy = () => setNote(buyFreeze() ? t.freezeBought : full ? t.freezeMax : fmt(t.freezeNeed, { c: FREEZE_COST }));

  return (
    <Page tab>
      <View style={s.head}>
        <View style={s.avatar}>
          <Pic of={profile.avatar} size={52} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <H size={size.xl}>{profile.name}</H>
          <Muted>{t.courses[profile.course].title}</Muted>
          <Muted style={{ fontSize: size.xs }}>{fmt(t.learningSince, { d: `${t.months[since.getMonth()]} ${since.getFullYear()}` })}</Muted>
        </View>
        <IconButton icon="settings" label={t.settings} onPress={() => router.push('/settings')} />
      </View>

      <View style={s.stats}>
        <Stat icon="🔥" value={days(t, displayStreak(progress, now))} label={t.currentStreak} />
        <Stat icon="🏅" value={days(t, progress.streak.longest)} label={t.longestStreak} />
        <Stat icon="⚡" value={progress.xp} label={t.totalXp} />
        <Stat icon="💎" value={progress.gems} label={t.ratna} />
        <Stat icon="📚" value={learnedWords(progress, profile.lang, now).length} label={t.wordsLearned} />
        <Stat icon="🔤" value={lettersLearned(progress)} label={t.lettersLearned} />
      </View>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pic of="🧊" size={40} />
          <View style={{ flex: 1 }}>
            <H size={size.lg}>{t.freezesTitle}</H>
            <T bold style={{ color: colors.primary }}>{fmt(t.freezesHave, { n: freezes, m: MAX_FREEZES })}</T>
          </View>
        </View>
        <Muted>{t.freezesBody}</Muted>
        <Button label={fmt(t.freezeBuy, { c: FREEZE_COST })} tone={full || !affordable ? 'plain' : 'primary'} disabled={full} onPress={buy} />
        {full && !note ? <Muted style={{ fontSize: size.xs }}>{t.freezeMax}</Muted> : null}
        {note ? (
          <View accessibilityLiveRegion="polite">
            <IconText icon={note === t.freezeBought ? 'check' : 'info'} color={note === t.freezeBought ? colors.leafDark : colors.muted}>
              {note}
            </IconText>
          </View>
        ) : null}
      </Card>

      <Card>
        <H size={size.lg}>{t.weekTitle}</H>
        <WeekChart days={recentDays(progress, now, 7)} goal={profile.dailyGoalXp} today={localDay(now)} t={t} />
      </Card>

      <Card>
        <H size={size.lg}>{t.calendarTitle}</H>
        <MonthCalendar xpByDay={progress.xpByDay} now={now} t={t} />
      </Card>

      <View style={{ gap: 12 }}>
        <Button label={t.settings} icon="settings" tone="plain" onPress={() => router.push('/settings')} />
        <Button label={t.switchProfile} icon="users" tone="plain" onPress={() => router.push('/profiles')} />
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 80, height: 80, borderRadius: radius.full, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
