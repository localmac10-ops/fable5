// Quests tab: today's three quests with progress and Ratna rewards, then the badges grid
// (earned in colour; not yet earned greyed, with what earns them).

import { StyleSheet, View } from 'react-native';

import { Card, H, Muted, Page, ProgressBar } from '@/components/screens/kit';
import { StatsBar } from '@/components/screens/StatsBar';
import { fmt, sT } from '@/components/screens/strings';
import { colors, Icon, Pic, radius, size, T } from '@/components/ui';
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
    <Page tab header={<StatsBar />}>
      <View style={{ gap: 2 }}>
        <H>{t.questsTitle}</H>
        <Muted>{t.questsSub}</Muted>
      </View>

      <Card style={{ gap: 16 }}>
        {quests.map((q) => {
          const title = questTitle(q, lang);
          const progressLabel = fmt(t.questProgress, { p: q.progress, t: q.target });
          return (
            <View key={q.id} style={s.quest} accessible accessibilityLabel={`${title}. ${q.done ? t.questDone : progressLabel}. +${q.reward} ${t.ratna}`}>
              <View style={[s.questIcon, q.done && { backgroundColor: colors.leafLight }]}>
                {q.done ? <Icon name="check" color={colors.leaf} stroke={3} /> : <Pic of={QUEST_ICON[q.kind]} size={28} />}
              </View>
              <View style={{ flex: 1, gap: 8 }}>
                <T bold>{title}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <ProgressBar value={q.progress} max={q.target} label={progressLabel} color={q.done ? colors.leaf : colors.marigold} />
                  </View>
                  <T bold={q.done} style={{ fontSize: size.xs, color: q.done ? colors.leafDark : colors.muted }}>{q.done ? t.questDone : progressLabel}</T>
                </View>
              </View>
              <View style={s.reward}>
                <Pic of="💎" size={20} />
                <T bold>{q.reward}</T>
              </View>
            </View>
          );
        })}
      </Card>

      <View style={{ gap: 2 }}>
        <H>{t.badgesTitle}</H>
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
                <Pic of={b.icon} size={36} faded={!has} />
              </View>
              <T bold style={{ textAlign: 'center', fontSize: size.sm, color: has ? colors.ink : colors.muted }}>
                {b.name[lang]}
              </T>
              <T style={{ flex: 1, textAlign: 'center', fontSize: size.xs, color: colors.muted }}>{b.desc[lang]}</T>
              <View style={s.badgeState}>
                <Icon name={has ? 'check' : 'lock'} size={14} color={has ? colors.leafDark : colors.muted} stroke={3} />
                <T bold style={{ fontSize: size.xs, color: has ? colors.leafDark : colors.muted }}>{has ? t.badgeEarned : t.badgeLocked}</T>
              </View>
            </View>
          );
        })}
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  quest: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  questIcon: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.marigoldLight, alignItems: 'center', justifyContent: 'center' },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 44, justifyContent: 'flex-end' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badge: { flexBasis: '40%', flexGrow: 1, alignItems: 'center', gap: 8, padding: 16, borderRadius: radius.md, borderWidth: 1 },
  badgeState: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  badgeOn: { borderColor: colors.marigold, backgroundColor: colors.card },
  badgeOff: { borderColor: colors.line, backgroundColor: colors.bg },
  badgeIcon: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: colors.marigoldLight, alignItems: 'center', justifyContent: 'center' },
});
