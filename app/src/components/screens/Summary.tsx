// The screen after a session: XP, accuracy, streak, daily goal, quests, badges, unit /
// checkpoint / test-out results. Kids see a celebration and their new sticker instead (no
// numbers to lose, no streak, never loss framing).

import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { findUnit } from '@/components/screens/content';
import { Card, H, MAX_W, Muted } from '@/components/screens/kit';
import { days, fmt, sT, type ScreenStrings } from '@/components/screens/strings';
import { Shuka } from '@/components/art';
import { Button, colors, Icon, Pic, radius, size, T } from '@/components/ui';
import { firstTryRatio, type SessionResult } from '@/lib/lesson';
import { BADGES, type SessionSummary } from '@/lib/progress/engine';
import type { Profile } from '@/lib/progress/model';
import { questTitle } from '@/lib/progress/strings';
import { levelCount } from '@/lib/plan';

type Props = {
  result: SessionResult;
  summary: SessionSummary;
  profile: Profile;
  onContinue(): void;
  onRetry?(): void;
  onNextLevel?(): void;
};

function headline(r: SessionResult, t: ScreenStrings): string {
  switch (r.kind) {
    case 'level':
      return t.levelDone;
    case 'review':
      return t.reviewDone;
    case 'challenge':
      return t.challengeComplete;
    case 'story':
      return t.storyComplete;
    case 'checkpoint':
      return r.passed ? t.checkpointDone : t.checkpointNotYet;
    case 'testout':
      return r.passed ? t.testoutDone : t.testoutNotYet;
  }
}

function usePop() {
  const scale = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    let alive = true;
    const run = () => Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: Platform.OS !== 'web' }).start();
    const check = AccessibilityInfo.isReduceMotionEnabled?.();
    if (check) check.then((reduce) => (alive && reduce ? scale.setValue(1) : run())).catch(run);
    else run();
    return () => {
      alive = false;
    };
  }, [scale]);
  return scale;
}

export function Summary(props: Props) {
  return props.profile.kind === 'kid' ? <KidSummary {...props} /> : <AdultSummary {...props} />;
}

function AdultSummary({ result: r, summary: sum, profile, onContinue, onRetry, onNextLevel }: Props) {
  const t = sT(profile.lang);
  const lang = profile.lang;
  const scale = usePop();
  const title = headline(r, t);
  const unit = findUnit(r.unit);
  const pct = r.outcomes.length ? Math.round(firstTryRatio(r.outcomes) * 100) : null;
  const test = r.kind === 'checkpoint' || r.kind === 'testout';
  const completed = sum.unitCompleted ? findUnit(sum.unitCompleted) : undefined;
  const badges = sum.badgesEarned.map((id) => BADGES.find((b) => b.id === id)).filter((b) => b !== undefined);

  let sub = '';
  if (unit && r.kind === 'level' && typeof r.level === 'number') sub = `${unit.title[lang]} · ${fmt(t.levelN, { n: r.level + 1 })}/${levelCount(unit)}`;
  else if (unit) sub = unit.title[lang];
  else if (r.kind === 'checkpoint' && r.section !== undefined) sub = `${t.courses[r.course].title} · ${fmt(t.section, { n: r.section })}`;

  return (
    <SafeAreaView style={s.fill}>
      <ScrollView contentContainerStyle={s.page}>
        <Animated.View style={{ transform: [{ scale }], alignSelf: 'center' }}>
          <Shuka pose={r.passed ? 'cheer' : 'read'} size={176} />
        </Animated.View>
        <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 4 }}>
          <H size={size.xxl} style={{ textAlign: 'center' }}>
            {title}
          </H>
          {sub ? <Muted style={{ textAlign: 'center' }}>{sub}</Muted> : null}
        </View>

        <View style={s.tiles}>
          <Tile icon="⚡" value={`+${sum.xp}`} label={t.xpEarned} />
          {pct !== null ? <Tile icon="🎯" value={`${pct}%`} label={t.accuracy} /> : null}
          <Tile icon="🔥" value={days(t, sum.streak)} label={t.streak} />
          <Tile icon="💎" value={`+${sum.gems}`} label={t.ratnaEarned} />
        </View>

        {test && !r.passed ? (
          <Card style={{ backgroundColor: colors.marigoldLight, borderColor: colors.marigold }}>
            <T>{fmt(r.kind === 'testout' ? t.testoutFailedBody : t.checkpointFailedBody, { p: pct ?? 0 })}</T>
          </Card>
        ) : null}
        {r.kind === 'testout' && r.passed && unit ? <Note icon="🚩" text={fmt(t.testoutPassedBody, { u: unit.title[lang] })} /> : null}
        {sum.sectionPassed !== undefined ? <Note icon="🏅" text={fmt(t.sectionPassed, { n: sum.sectionPassed })} /> : null}
        {completed && r.kind !== 'testout' ? (
          <Note icon="🏁" text={fmt(t.unitCompleted, { u: completed.title[lang] })} sub={r.kind === 'level' ? t.unitCompletedSub : undefined} />
        ) : null}
        {sum.goalReached ? <Note icon="🎯" text={t.goalReached} /> : null}
        {sum.streakExtended && sum.streak > 1 ? <Note icon="🔥" text={fmt(t.streakExtended, { n: sum.streak })} /> : null}
        {sum.freezeUsed ? <Note icon="🧊" text={t.freezeUsed} /> : null}
        {sum.freezeEarned ? <Note icon="🧊" text={t.freezeEarned} /> : null}

        {sum.questsDone.length > 0 ? (
          <Card>
            <H size={size.lg}>{t.questsCompleted}</H>
            {sum.questsDone.map((q) => (
              <View key={q.id} style={s.row} accessible accessibilityLabel={`${questTitle(q, lang)}, +${q.reward} ${t.ratna}`}>
                <Icon name="check" color={colors.leaf} stroke={3} />
                <T style={{ flex: 1 }}>{questTitle(q, lang)}</T>
                <T bold>+{q.reward}</T>
                <Pic of="💎" size={20} />
              </View>
            ))}
          </Card>
        ) : null}

        {badges.length > 0 ? (
          <Card>
            <H size={size.lg}>{t.badgesEarned}</H>
            {badges.map((b) => (
              <View key={b.id} style={s.row} accessible accessibilityLabel={`${b.name[lang]}. ${b.desc[lang]}`}>
                <View style={s.badge}>
                  <Pic of={b.icon} size={28} />
                </View>
                <View style={{ flex: 1 }}>
                  <T bold>{b.name[lang]}</T>
                  <Muted style={{ fontSize: size.xs }}>{b.desc[lang]}</Muted>
                </View>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
      <View style={s.footer}>
        <View style={s.footerInner}>
          {onRetry ? <Button label={t.tryAgain} onPress={onRetry} /> : null}
          {onNextLevel ? <Button label={t.nextLevel} icon="arrow-right" iconAfter onPress={onNextLevel} /> : null}
          <Button label={t.continue} tone={onRetry || onNextLevel ? 'plain' : 'primary'} onPress={onContinue} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function KidSummary({ result: r, summary: sum, profile, onContinue }: Props) {
  const t = sT(profile.lang);
  const lang = profile.lang;
  const scale = usePop();
  const test = r.kind === 'checkpoint' || r.kind === 'testout';
  const badges = sum.badgesEarned.map((id) => BADGES.find((b) => b.id === id)).filter((b) => b !== undefined);
  return (
    <SafeAreaView style={[s.fill, { backgroundColor: colors.card }]}>
      <ScrollView contentContainerStyle={[s.page, { alignItems: 'center' }]}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Shuka pose="cheer" size={176} />
        </Animated.View>
        <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 4 }}>
          <H size={size.xxl} style={{ textAlign: 'center' }}>
            {fmt(t.kidTitle, { name: profile.name })}
          </H>
          <T style={{ fontSize: size.lg, textAlign: 'center' }}>{test && !r.passed ? t.kidPractice : t.kidSub}</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[0, 1, 2].map((i) => (
              <Pic key={i} of="⭐" size={40} />
            ))}
          </View>
        </View>
        {sum.sticker ? (
          <View style={s.sticker} accessible accessibilityLabel={fmt(t.kidStickerA11y, { s: sum.sticker })}>
            <Pic of={sum.sticker} size={112} />
            <T bold style={{ fontSize: size.lg, textAlign: 'center' }}>
              {t.kidSticker}
            </T>
          </View>
        ) : null}
        {badges.map((b) => (
          <View key={b.id} style={[s.row, s.kidBadge]} accessible accessibilityLabel={b.name[lang]}>
            <Pic of={b.icon} size={44} />
            <T bold style={{ fontSize: size.lg, flex: 1 }}>
              {b.name[lang]}
            </T>
          </View>
        ))}
      </ScrollView>
      <View style={[s.footer, { backgroundColor: colors.card }]}>
        <View style={s.footerInner}>
          <Button label={t.kidContinue} onPress={onContinue} style={{ minHeight: 64 }} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function Tile({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <View style={s.tile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Pic of={icon} size={32} />
      <View style={{ flex: 1 }}>
        <T bold style={{ fontSize: size.lg }}>
          {value}
        </T>
        <Muted style={{ fontSize: size.xs }}>{label}</Muted>
      </View>
    </View>
  );
}

function Note({ icon, text, sub }: { icon: string; text: string; sub?: string }) {
  return (
    <View style={s.note} accessible accessibilityLabel={sub ? `${text}. ${sub}` : text}>
      <Pic of={icon} size={28} />
      <View style={{ flex: 1 }}>
        <T bold>{text}</T>
        {sub ? <Muted style={{ fontSize: size.xs }}>{sub}</Muted> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  page: { padding: 20, gap: 16, maxWidth: MAX_W, width: '100%', alignSelf: 'center', paddingBottom: 32 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { flexGrow: 1, flexBasis: '40%', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { width: 48, height: 48, borderRadius: radius.lg, backgroundColor: colors.marigoldLight, alignItems: 'center', justifyContent: 'center' },
  sticker: { alignItems: 'center', gap: 8, padding: 20, borderRadius: radius.lg, borderWidth: 3, borderColor: colors.marigold, backgroundColor: colors.bg, alignSelf: 'stretch' },
  kidBadge: { alignSelf: 'stretch', padding: 16, borderRadius: radius.md, backgroundColor: colors.bg, borderWidth: 2, borderColor: colors.line },
  footer: { borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.bg },
  footerInner: { padding: 16, gap: 12, maxWidth: MAX_W, width: '100%', alignSelf: 'center' },
});
