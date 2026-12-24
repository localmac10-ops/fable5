// Kids World home (PRD §8): the child's avatar and a parrot greeting, the kids units with their
// levels side by side, a practice bubble, a "days I learned" strip (✓ marks, never a streak number), the
// sticker book, and a small Grown-ups button behind the parent gate. No settings, no links, no
// free text for the child.

import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, View } from 'react-native';

import { KIDS_UNITS, UNITS } from '@/components/kids/content';
import { lockGrownUps } from '@/components/kids/grownups';
import { Avatar, KID_TARGET, kidColors, KidButton, Page, Splash, T } from '@/components/kids/kit';
import { BREAK_AFTER_SECONDS, learnedThisWeek, nextStep, secondsToday, unitEmoji } from '@/components/kids/logic';
import { kidsT, type KidsStrings } from '@/components/kids/strings';
import { Shuka } from '@/components/art';
import { colors, Icon, Pic, radius, size } from '@/components/ui';
import { levelCount } from '@/lib/plan';
import { isUnitUnlocked, levelState, practicedToday, wordsLearned } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';

type NodeState = 'done' | 'current' | 'locked';

const startLevel = (unit: string, level: number) =>
  router.push({ pathname: '/session', params: { kind: 'level', unit, level: String(level) } });

const startStory = (unit: string) => router.push({ pathname: '/session', params: { kind: 'story', unit } });

const startReview = () => router.push({ pathname: '/session', params: { kind: 'review' } });

export default function KidsHome() {
  const { ready, profile, progress } = useApp();

  // Kids World is showing: grown-up mode locks again.
  useFocusEffect(
    useCallback(() => {
      lockGrownUps();
    }, []),
  );

  if (!ready) return <Splash />;
  if (!profile || !progress || profile.kind !== 'kid') return <Redirect href="/" />;

  const t = kidsT(profile.lang);
  const now = new Date();
  const week = learnedThisWeek(progress, now);
  const daysThisWeek = week.filter((d) => d.learned).length;
  const firstLocked = KIDS_UNITS.findIndex((u) => !isUnitUnlocked(progress, UNITS, u.unit));
  const canPractice = wordsLearned(progress) > 0 || progress.mistakes.length > 0;
  const next = nextStep(progress, UNITS);
  const bubble =
    secondsToday(progress, now) >= BREAK_AFTER_SECONDS
      ? t.parrotBreak
      : practicedToday(progress, now)
        ? t.parrotAgain
        : t.parrotStart;

  return (
    <Page bg={kidColors.bg}>
      <View style={s.header}>
        <Avatar emoji={profile.avatar} size={64} bg={colors.bg} />
        <T bold style={{ fontSize: size.xl, flex: 1 }} numberOfLines={1} accessibilityRole="header">
          {profile.name}
        </T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.grownUps}
          onPress={() => router.push('/parent')}
          style={({ pressed }) => [s.grownUps, pressed && { opacity: 0.6 }]}>
          <Icon name="lock" size={16} color={colors.muted} />
          <T style={{ fontSize: size.sm, color: colors.muted }}>{t.grownUps}</T>
        </Pressable>
      </View>

      <View style={s.parrotRow}>
        <Shuka pose={daysThisWeek > 0 ? 'cheer' : 'perch'} size={104} />
        <View style={s.bubble} accessible accessibilityLiveRegion="polite">
          <T bold style={{ fontSize: size.lg }}>{t.hello(profile.name)}</T>
          <T style={{ fontSize: size.md }}>{bubble}</T>
        </View>
      </View>

      {next ? (
        <KidButton
          emoji={next.level === 'story' ? '📖' : unitEmoji(next.unit)}
          label={next.level === 'story' ? t.readNext : t.playNext}
          sub={next.level === 'story' ? next.unit.story!.title[profile.lang] : next.unit.title[profile.lang]}
          onPress={() => (next.level === 'story' ? startStory(next.unit.unit) : startLevel(next.unit.unit, next.level))}
        />
      ) : null}

      <View style={s.twoUp}>
        <KidButton
          emoji="📒"
          label={t.stickerBook}
          onPress={() => router.push('/kids/stickers')}
          color={kidColors.gold}
          textColor={colors.ink}
          style={{ flex: 1, minWidth: 220 }}
        />
        {canPractice ? (
          <KidButton
            emoji="🦜"
            label={t.practiceTitle}
            sub={t.practiceSub}
            onPress={startReview}
            color={colors.leaf}
            style={{ flex: 1, minWidth: 220 }}
          />
        ) : null}
      </View>

      <WeekStrip t={t} week={week} count={daysThisWeek} />

      {KIDS_UNITS.map((u, ui) => {
        const unlocked = isUnitUnlocked(progress, UNITS, u.unit);
        const count = levelCount(u);
        const up = progress.units[u.unit];
        const done = up?.completed ? count : Math.min(count, up?.levelsDone ?? 0);
        const color = unlocked ? kidColors.units[ui % kidColors.units.length] : colors.muted;
        const status = up?.completed ? t.unitDone : unlocked ? t.unitStars(done, count) : t.unitLockedHint;
        return (
          <View key={u.unit} style={{ gap: 16 }}>
            <View
              style={[s.banner, { backgroundColor: color }, !unlocked && s.bannerLocked]}
              accessible
              accessibilityRole="header"
              accessibilityLabel={`${u.title[profile.lang]}. ${status}`}>
              <View style={[s.bannerEmoji, !unlocked && s.emojiLocked]}>
                <Pic of={unitEmoji(u)} size={unlocked ? 44 : 32} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T bold style={{ color: colors.bg, fontSize: size.lg }}>{u.title[profile.lang]}</T>
                {unlocked || ui === firstLocked ? <T style={{ color: colors.bg, fontSize: size.sm }}>{status}</T> : null}
              </View>
              {unlocked ? null : <Icon name="lock" size={24} color={colors.bg} />}
            </View>
            {unlocked ? (
            <View style={s.levels}>
            {Array.from({ length: count }, (_, n) => {
              const st: NodeState = levelState(progress, u, n);
              const label = `${t.levelLabel(u.title[profile.lang], n + 1)}: ${
                st === 'done' ? t.levelAgain : st === 'current' ? t.levelStart : t.levelLocked
              }`;
              return (
                <LevelNode
                  key={n}
                  state={st}
                  label={label}
                  startText={t.start}
                  number={n + 1}
                  onPress={() => startLevel(u.unit, n)}
                />
              );
            })}
            {u.story ? (
              <LevelNode
                state={!up?.completed ? 'locked' : up.storyDone ? 'done' : 'current'}
                label={`${t.storyLabel(u.story.title[profile.lang])}: ${!up?.completed ? t.levelLocked : up.storyDone ? t.levelAgain : t.levelStart}`}
                startText={t.start}
                story
                onPress={() => startStory(u.unit)}
              />
            ) : null}
            </View>
            ) : null}
          </View>
        );
      })}

      <View style={{ alignItems: 'center', gap: 4, paddingVertical: 12 }}>
        <Pic of="🌱" size={44} />
        <T bold style={{ color: colors.muted, fontSize: size.md }}>{t.comingSoon}</T>
      </View>
    </Page>
  );
}

function WeekStrip({ t, week, count }: { t: KidsStrings; week: ReturnType<typeof learnedThisWeek>; count: number }) {
  return (
    <View style={s.week}>
      <T bold style={{ fontSize: size.md }} accessibilityRole="header">
        {t.weekTitle}
      </T>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {week.map((d, i) => (
          <View
            key={d.day}
            style={{ flex: 1, alignItems: 'center', gap: 4 }}
            accessible
            accessibilityLabel={`${(d.learned ? t.dayLearned : t.dayNotYet)(t.dayLong[i])}${d.today ? `, ${t.today}` : ''}`}>
            <View style={[s.day, d.learned && s.dayOn, d.today && s.dayToday, d.future && { opacity: 0.45 }]}>
              {d.learned ? <Icon name="check" size={20} color={colors.bg} stroke={3} /> : null}
            </View>
            <T bold={d.today} style={{ fontSize: size.xs, color: d.today ? colors.ink : colors.muted }}>
              {t.dayShort[i]}
            </T>
          </View>
        ))}
      </View>
      <T>{t.weekCount(count)}</T>
    </View>
  );
}

function LevelNode({
  state,
  label,
  startText,
  number,
  story,
  onPress,
}: {
  state: NodeState;
  label: string;
  startText: string;
  number?: number;
  /** The picture book at the end of a unit. */
  story?: boolean;
  onPress: () => void;
}) {
  const scale = usePulse(state === 'current');
  const locked = state === 'locked';
  const look =
    state === 'done'
      ? { backgroundColor: kidColors.goldLight, borderColor: kidColors.gold }
      : state === 'current'
        ? { backgroundColor: colors.primary, borderColor: colors.primary }
        : { backgroundColor: kidColors.locked, borderColor: kidColors.locked };
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ disabled: locked }}
          disabled={locked}
          onPress={onPress}
          style={({ pressed }) => [s.node, look, pressed && { opacity: 0.7 }]}>
          {story ? <Pic of="📖" size={48} faded={locked} /> : state === 'done' ? <Pic of="⭐" size={48} /> : <Icon name={state === 'current' ? 'play' : 'lock'} size={36} color={state === 'current' ? colors.onPrimary : colors.muted} />}
        </Pressable>
      </Animated.View>
      <T bold={state === 'current'} style={{ color: state === 'current' ? colors.primaryDark : colors.muted }} aria-hidden>
        {state === 'current' ? startText : (number ?? '')}
      </T>
    </View>
  );
}

/** A gentle "breathing" scale on the current node; still when the OS asks for reduced motion. */
function usePulse(active: boolean): Animated.Value {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let loop: Animated.CompositeAnimation | null = null;
    const useNativeDriver = Platform.OS !== 'web';
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled || reduce) return;
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(scale, { toValue: 1.07, duration: 700, useNativeDriver }),
            Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver }),
          ]),
        );
        loop.start();
      });
    return () => {
      cancelled = true;
      loop?.stop();
      scale.setValue(1);
    };
  }, [active, scale]);
  return scale;
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grownUps: {
    minHeight: KID_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  parrotRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bubble: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 2,
  },
  twoUp: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  week: { backgroundColor: colors.bg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 12 },
  day: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOn: { backgroundColor: colors.leaf, borderColor: colors.leaf },
  dayToday: { borderColor: kidColors.gold },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, padding: 16, marginTop: 8 },
  bannerLocked: { paddingVertical: 8, marginTop: 0 },
  emojiLocked: { width: 44, height: 44 },
  bannerEmoji: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levels: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 40, rowGap: 16 },
  node: { width: 88, height: 88, borderRadius: radius.full, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
});
