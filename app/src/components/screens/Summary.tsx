// The screen after a session: XP, accuracy, streak, daily goal, quests, badges, unit /
// checkpoint / test-out results. Kids see a celebration and their new sticker instead (no
// numbers to lose, no streak, never loss framing).

import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { findUnit } from '@/components/screens/content';
import { Card, H, MAX_W, Muted } from '@/components/screens/kit';
import { days, fmt, sT, type ScreenStrings } from '@/components/screens/strings';
import { Button, colors, T } from '@/components/ui';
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

function headline(r: SessionResult, t: ScreenStrings): { icon: string; title: string } {
  switch (r.kind) {
    case 'level':
      return { icon: '🎉', title: t.levelDone };
    case 'review':
      return { icon: '🎉', title: t.reviewDone };
    case 'challenge':
      return { icon: '🏆', title: t.challengeComplete };
    case 'checkpoint':
      return r.passed ? { icon: '🏰', title: t.checkpointDone } : { icon: '🦜', title: t.checkpointNotYet };
    case 'testout':
      return r.passed ? { icon: '🦘', title: t.testoutDone } : { icon: '🦜', title: t.testoutNotYet };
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
  const { icon, title } = headline(r, t);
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
          <T style={{ fontSize: 88 }}>{icon}</T>
        </Animated.View>
        <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 4 }}>
          <H size={28} style={{ textAlign: 'center' }}>
            {title}
          </H>
          {sub ? <Muted style={{ textAlign: 'center' }}>{sub}</Muted> : null}
        </View>

        <View style={s.tiles}>
          <Tile icon="⚡" value={`+${sum.xp}`} label={t.xpEarned} color={colors.saffron} />
          {pct !== null ? <Tile icon="🎯" value={`${pct}%`} label={t.accuracy} color={colors.green} /> : null}
          <Tile icon="🔥" value={days(t, sum.streak)} label={t.streak} color="#EA580C" />
          <Tile icon="💎" value={`+${sum.gems}`} label={t.ratnaEarned} color="#2563EB" />
        </View>

        {test && !r.passed ? (
          <Card style={{ backgroundColor: colors.saffronLight, borderColor: colors.saffron }}>
            <T>{fmt(r.kind === 'testout' ? t.testoutFailedBody : t.checkpointFailedBody, { p: pct ?? 0 })}</T>
          </Card>
        ) : null}
        {r.kind === 'testout' && r.passed && unit ? <Note icon="🦘" text={fmt(t.testoutPassedBody, { u: unit.title[lang] })} /> : null}
        {sum.sectionPassed !== undefined ? <Note icon="🏰" text={fmt(t.sectionPassed, { n: sum.sectionPassed })} /> : null}
        {completed && r.kind !== 'testout' ? (
          <Note icon="🏁" text={fmt(t.unitCompleted, { u: completed.title[lang] })} sub={r.kind === 'level' ? t.unitCompletedSub : undefined} />
        ) : null}
        {sum.goalReached ? <Note icon="🎯" text={t.goalReached} /> : null}
        {sum.streakExtended && sum.streak > 1 ? <Note icon="🔥" text={fmt(t.streakExtended, { n: sum.streak })} /> : null}
        {sum.freezeUsed ? <Note icon="🧊" text={t.freezeUsed} /> : null}
        {sum.freezeEarned ? <Note icon="🧊" text={t.freezeEarned} /> : null}

        {sum.questsDone.length > 0 ? (
          <Card>
            <H size={18}>{t.questsCompleted}</H>
            {sum.questsDone.map((q) => (
              <View key={q.id} style={s.row} accessible accessibilityLabel={`${questTitle(q, lang)}, +${q.reward} ${t.ratna}`}>
                <T style={{ fontSize: 20 }}>✅</T>
                <T style={{ flex: 1 }}>{questTitle(q, lang)}</T>
                <T bold style={{ color: '#1D4ED8' }}>+{q.reward} 💎</T>
              </View>
            ))}
          </Card>
        ) : null}

        {badges.length > 0 ? (
          <Card>
            <H size={18}>{t.badgesEarned}</H>
            {badges.map((b) => (
              <View key={b.id} style={s.row} accessible accessibilityLabel={`${b.name[lang]}. ${b.desc[lang]}`}>
                <View style={s.badge}>
                  <T style={{ fontSize: 28 }}>{b.icon}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T bold>{b.name[lang]}</T>
                  <Muted style={{ fontSize: 13 }}>{b.desc[lang]}</Muted>
                </View>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
      <View style={s.footer}>
        <View style={s.footerInner}>
          {onRetry ? <Button label={t.tryAgain} onPress={onRetry} /> : null}
          {onNextLevel ? <Button label={`${t.nextLevel} →`} onPress={onNextLevel} /> : null}
          <Button label={t.continue} tone={onRetry || onNextLevel ? 'plain' : 'green'} onPress={onContinue} />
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
    <SafeAreaView style={[s.fill, { backgroundColor: '#FFFBEB' }]}>
      <ScrollView contentContainerStyle={[s.page, { alignItems: 'center' }]}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <T style={{ fontSize: 96 }}>🎉</T>
        </Animated.View>
        <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 4 }}>
          <H size={32} style={{ textAlign: 'center' }}>
            {fmt(t.kidTitle, { name: profile.name })}
          </H>
          <T style={{ fontSize: 20, textAlign: 'center' }}>{test && !r.passed ? t.kidPractice : t.kidSub}</T>
          <T style={{ fontSize: 32 }} >⭐⭐⭐</T>
        </View>
        {sum.sticker ? (
          <View style={s.sticker} accessible accessibilityLabel={fmt(t.kidStickerA11y, { s: sum.sticker })}>
            <T style={{ fontSize: 96 }}>{sum.sticker}</T>
            <T bold style={{ fontSize: 20, textAlign: 'center' }}>
              {t.kidSticker}
            </T>
          </View>
        ) : null}
        {badges.map((b) => (
          <View key={b.id} style={[s.row, s.kidBadge]} accessible accessibilityLabel={b.name[lang]}>
            <T style={{ fontSize: 36 }}>{b.icon}</T>
            <T bold style={{ fontSize: 18, flex: 1 }}>
              {b.name[lang]}
            </T>
          </View>
        ))}
      </ScrollView>
      <View style={[s.footer, { backgroundColor: '#FFFBEB' }]}>
        <View style={s.footerInner}>
          <Button label={t.kidContinue} onPress={onContinue} style={{ minHeight: 64 }} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function Tile({ icon, value, label, color }: { icon: string; value: string; label: string; color: string }) {
  return (
    <View style={[s.tile, { borderColor: color }]} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={[s.tileHead, { backgroundColor: color }]}>
        <T bold style={{ color: '#fff', fontSize: 12, textAlign: 'center' }}>
          {label}
        </T>
      </View>
      <View style={s.tileBody}>
        <T style={{ fontSize: 18 }}>{icon}</T>
        <T bold style={{ fontSize: 18 }}>
          {value}
        </T>
      </View>
    </View>
  );
}

function Note({ icon, text, sub }: { icon: string; text: string; sub?: string }) {
  return (
    <View style={s.note} accessible accessibilityLabel={sub ? `${text}. ${sub}` : text}>
      <T style={{ fontSize: 26 }}>{icon}</T>
      <View style={{ flex: 1 }}>
        <T bold>{text}</T>
        {sub ? <Muted style={{ fontSize: 13 }}>{sub}</Muted> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  page: { padding: 20, gap: 16, maxWidth: MAX_W, width: '100%', alignSelf: 'center', paddingBottom: 32 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexBasis: '40%', borderWidth: 2, borderRadius: 14, overflow: 'hidden' },
  tileHead: { paddingVertical: 4, paddingHorizontal: 6 },
  tileBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: colors.greenLight },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.saffronLight, alignItems: 'center', justifyContent: 'center' },
  sticker: { alignItems: 'center', gap: 8, padding: 20, borderRadius: 24, borderWidth: 3, borderColor: colors.saffron, backgroundColor: colors.bg, alignSelf: 'stretch' },
  kidBadge: { alignSelf: 'stretch', padding: 14, borderRadius: 18, backgroundColor: colors.bg, borderWidth: 2, borderColor: colors.line },
  footer: { borderTopWidth: 2, borderColor: colors.line, backgroundColor: colors.bg },
  footerInner: { padding: 16, gap: 10, maxWidth: MAX_W, width: '100%', alignSelf: 'center' },
});
