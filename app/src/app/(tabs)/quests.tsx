// Quests tab: today's three quests with progress and Ratna rewards, then the badges grid
// (earned in colour; not yet earned greyed, with what earns them).

import { StyleSheet, View } from 'react-native';

import { Card, H, Muted, Page, ProgressBar } from '@/components/screens/kit';
import { StatsBar } from '@/components/screens/StatsBar';
import { fmt, sT } from '@/components/screens/strings';
import { colors, T } from '@/components/ui';
import { badgesFor, todayQuests } from '@/lib/progress/engine';
import type { QuestKind } from '@/lib/progress/model';
import { useApp } from '@/lib/progress/store';
import { questTitle } from '@/lib/progress/strings';

const QUEST_ICON: Record<QuestKind, string> = { xp: '⚡', levels: '📘', perfect: '🎯', review: '🔁' };

export default function Quests() {
  const { profile, progress } = useApp();
  if (!profile || !progress) return null;
  const t = sT(profile.lang);
  const lang = profile.lang;
  const quests = todayQuests(progress, profile, new Date());
  const badges = badgesFor('adult');
  const earned = badges.filter((b) => progress.badges[b.id] !== undefined).length;

  return (
    <Page header={<StatsBar />}>
      <View style={{ gap: 2 }}>
        <H size={26}>{t.questsTitle}</H>
        <Muted>{t.questsSub}</Muted>
      </View>

      <Card style={{ gap: 18 }}>
        {quests.map((q) => {
          const title = questTitle(q, lang);
          const progressLabel = fmt(t.questProgress, { p: q.progress, t: q.target });
          return (
            <View key={q.id} style={s.quest} accessible accessibilityLabel={`${title}. ${q.done ? t.questDone : progressLabel}. +${q.reward} ${t.ratna}`}>
              <View style={[s.questIcon, q.done && { backgroundColor: colors.greenLight }]}>
                <T style={{ fontSize: 26 }}>{q.done ? '✅' : QUEST_ICON[q.kind]}</T>
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <T bold>{title}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <ProgressBar value={q.progress} max={q.target} label={progressLabel} color={q.done ? colors.green : colors.saffron} />
                  </View>
                  <T style={{ fontSize: 13, color: q.done ? colors.greenDark : colors.muted }}>{q.done ? `✓ ${t.questDone}` : progressLabel}</T>
                </View>
              </View>
              <View style={s.reward}>
                <T style={{ fontSize: 16 }}>💎</T>
                <T bold style={{ color: '#1D4ED8' }}>{q.reward}</T>
              </View>
            </View>
          );
        })}
      </Card>

      <View style={{ gap: 2 }}>
        <H size={24}>{t.badgesTitle}</H>
        <Muted>{fmt(t.badgesCount, { n: earned, m: badges.length })}</Muted>
      </View>
      <View style={s.grid}>
        {badges.map((b) => {
          const has = progress.badges[b.id] !== undefined;
          return (
            <View
              key={b.id}
              style={[s.badge, has ? s.badgeOn : s.badgeOff]}
              accessible
              accessibilityLabel={`${b.name[lang]}. ${has ? t.badgeEarned : t.badgeLocked}. ${b.desc[lang]}`}>
              <View style={[s.badgeIcon, !has && { backgroundColor: colors.line }]}>
                <T style={{ fontSize: 30, opacity: has ? 1 : 0.35 }}>{b.icon}</T>
              </View>
              <T bold style={{ textAlign: 'center', fontSize: 14, color: has ? colors.ink : colors.muted }}>
                {b.name[lang]}
              </T>
              <T style={{ textAlign: 'center', fontSize: 12, color: colors.muted }}>{b.desc[lang]}</T>
              <T bold style={{ fontSize: 11, color: has ? colors.greenDark : colors.muted }}>{has ? `✓ ${t.badgeEarned}` : `🔒 ${t.badgeLocked}`}</T>
            </View>
          );
        })}
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  quest: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  questIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: colors.saffronLight, alignItems: 'center', justifyContent: 'center' },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 44, justifyContent: 'flex-end' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badge: { flexBasis: '30%', flexGrow: 1, minWidth: 140, alignItems: 'center', gap: 6, padding: 12, borderRadius: 16, borderWidth: 2 },
  badgeOn: { borderColor: colors.saffron, backgroundColor: '#FFFBEB' },
  badgeOff: { borderColor: colors.line, backgroundColor: colors.card },
  badgeIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.saffronLight, alignItems: 'center', justifyContent: 'center' },
});
