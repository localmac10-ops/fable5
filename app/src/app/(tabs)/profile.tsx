// Profile tab: who is learning, totals, streak and freezes (buy with Ratna), a 7-day XP chart,
// this month's days learned, and links to Settings and the profile switcher.

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MonthCalendar, WeekChart } from '@/components/screens/Charts';
import { learnedWords } from '@/components/screens/content';
import { Card, H, IconButton, Muted, Page, Stat } from '@/components/screens/kit';
import { days, fmt, sT } from '@/components/screens/strings';
import { Button, colors, T } from '@/components/ui';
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
    <Page>
      <View style={s.head}>
        <View style={s.avatar}>
          <T style={{ fontSize: 48 }}>{profile.avatar}</T>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <H size={26}>{profile.name}</H>
          <Muted>{t.courses[profile.course].title}</Muted>
          <Muted style={{ fontSize: 13 }}>{fmt(t.learningSince, { d: `${t.months[since.getMonth()]} ${since.getFullYear()}` })}</Muted>
        </View>
        <IconButton icon="⚙️" label={t.settings} onPress={() => router.push('/settings')} />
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
          <T style={{ fontSize: 34 }}>🧊</T>
          <View style={{ flex: 1 }}>
            <H size={18}>{t.freezesTitle}</H>
            <T bold style={{ color: '#1D4ED8' }}>{fmt(t.freezesHave, { n: freezes, m: MAX_FREEZES })}</T>
          </View>
        </View>
        <Muted>{t.freezesBody}</Muted>
        <Button label={`${fmt(t.freezeBuy, { c: FREEZE_COST })} 💎`} tone={full || !affordable ? 'plain' : 'green'} disabled={full} onPress={buy} />
        {full && !note ? <Muted style={{ fontSize: 13 }}>{t.freezeMax}</Muted> : null}
        {note ? (
          <View accessibilityLiveRegion="polite">
            <T style={{ color: note === t.freezeBought ? colors.greenDark : colors.muted }}>{note}</T>
          </View>
        ) : null}
      </Card>

      <Card>
        <H size={18}>{t.weekTitle}</H>
        <WeekChart days={recentDays(progress, now, 7)} goal={profile.dailyGoalXp} today={localDay(now)} t={t} />
      </Card>

      <Card>
        <H size={18}>{t.calendarTitle}</H>
        <MonthCalendar xpByDay={progress.xpByDay} now={now} t={t} />
      </Card>

      <View style={{ gap: 10 }}>
        <Button label={`⚙️ ${t.settings}`} tone="plain" onPress={() => router.push('/settings')} />
        <Button label={`👥 ${t.switchProfile}`} tone="plain" onPress={() => router.push('/profiles')} />
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.green },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
