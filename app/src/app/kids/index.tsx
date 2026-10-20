// Kids World home (PRD §8): the child's avatar and a parrot greeting, a playful path of the kids
// units, a practice bubble, a "days I learned" strip (✓ marks, never a streak number), the
// sticker book, and a small Grown-ups button behind the parent gate. No settings, no links, no
// free text for the child.

import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, View } from 'react-native';

import { KIDS_UNITS, UNITS } from '@/components/kids/content';
import { lockGrownUps } from '@/components/kids/grownups';
import { Avatar, KID_TARGET, kidColors, KidButton, Page, Splash, T } from '@/components/kids/kit';
import { BREAK_AFTER_SECONDS, learnedThisWeek, secondsToday, unitEmoji } from '@/components/kids/logic';
import { kidsT, type KidsStrings } from '@/components/kids/strings';
import { colors } from '@/components/ui';
import { levelCount } from '@/lib/plan';
import { isUnitUnlocked, levelState, practicedToday, wordsLearned } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';

type NodeState = 'done' | 'current' | 'locked';

// Stepping-stone offsets for level nodes along the path.
const OFFSETS = [0, 56, 0, -56];

const startLevel = (unit: string, level: number) =>
  router.push({ pathname: '/session', params: { kind: 'level', unit, level: String(level) } });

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
  const canPractice = wordsLearned(progress) > 0 || progress.mistakes.length > 0;
  const bubble =
    secondsToday(progress, now) >= BREAK_AFTER_SECONDS
      ? `${t.parrotBreak} 🧃`
      : practicedToday(progress, now)
        ? `${t.parrotAgain} 🌟`
        : t.parrotStart;
  let stone = 0;

  return (
    <Page bg={kidColors.bg}>
      <View style={s.header}>
        <Avatar emoji={profile.avatar} size={64} bg="#fff" />
        <T bold style={{ fontSize: 24, flex: 1 }} numberOfLines={1} accessibilityRole="header">
          {profile.name}
        </T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.grownUps}
          onPress={() => router.push('/parent')}
          style={({ pressed }) => [s.grownUps, pressed && { opacity: 0.6 }]}>
          <T style={{ fontSize: 14, color: colors.muted }}>🔒 {t.grownUps}</T>
        </Pressable>
      </View>

      <View style={s.parrotRow}>
        <T style={{ fontSize: 52, lineHeight: 68 }} importantForAccessibility="no" accessibilityElementsHidden>
          🦜
        </T>
        <View style={s.bubble} accessible accessibilityLiveRegion="polite">
          <T bold style={{ fontSize: 20 }}>{t.hello(profile.name)}</T>
          <T style={{ fontSize: 17 }}>{bubble}</T>
        </View>
      </View>

      <View style={s.twoUp}>
        <KidButton
          emoji="📒"
          label={t.stickerBook}
          onPress={() => router.push('/kids/stickers')}
          color="#FBBF24"
          edge={kidColors.goldDark}
          textColor={colors.ink}
          style={{ flex: 1, minWidth: 220 }}
        />
        {canPractice ? (
          <KidButton
            emoji="🦜"
            label={t.practiceTitle}
            sub={t.practiceSub}
            onPress={startReview}
            color="#1D4ED8"
            edge="#1E3A8A"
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
        const color = unlocked ? kidColors.units[ui % kidColors.units.length] : '#6B7280';
        const status = up?.completed ? `🏆 ${t.unitDone}` : unlocked ? `⭐ ${t.unitStars(done, count)}` : '🔒';
        const a11yStatus = unlocked ? status : t.unitLockedHint;
        return (
          <View key={u.unit} style={{ gap: 18 }}>
            <View
              style={[s.banner, { backgroundColor: color }]}
              accessible
              accessibilityRole="header"
              accessibilityLabel={`${u.title[profile.lang]}. ${a11yStatus}`}>
              <View style={s.bannerEmoji}>
                <T style={{ fontSize: 36, lineHeight: 48, opacity: unlocked ? 1 : 0.6 }}>{unitEmoji(u)}</T>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T bold style={{ color: '#fff', fontSize: 22 }}>{u.title[profile.lang]}</T>
                <T style={{ color: '#fff', fontSize: 15 }}>{status}</T>
              </View>
            </View>
            {Array.from({ length: count }, (_, n) => {
              const st: NodeState = unlocked ? levelState(progress, u, n) : 'locked';
              const offset = OFFSETS[stone++ % OFFSETS.length];
              const label = `${t.levelLabel(u.title[profile.lang], n + 1)}: ${
                st === 'done' ? t.levelAgain : st === 'current' ? t.levelStart : t.levelLocked
              }`;
              return (
                <LevelNode
                  key={n}
                  state={st}
                  offset={offset}
                  label={label}
                  startText={t.start}
                  onPress={() => startLevel(u.unit, n)}
                />
              );
            })}
          </View>
        );
      })}

      <View style={{ alignItems: 'center', gap: 4, paddingVertical: 12 }}>
        <T style={{ fontSize: 36 }} importantForAccessibility="no" accessibilityElementsHidden>
          🌱
        </T>
        <T bold style={{ color: colors.muted, fontSize: 17 }}>{t.comingSoon}</T>
      </View>
    </Page>
  );
}

function WeekStrip({ t, week, count }: { t: KidsStrings; week: ReturnType<typeof learnedThisWeek>; count: number }) {
  return (
    <View style={s.week}>
      <T bold style={{ fontSize: 17 }} accessibilityRole="header">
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
              {d.learned ? <T bold style={{ color: '#fff', fontSize: 18 }}>✓</T> : null}
            </View>
            <T bold={d.today} style={{ fontSize: 12, color: d.today ? colors.ink : colors.muted }}>
              {t.dayShort[i]}
            </T>
          </View>
        ))}
      </View>
      <T style={{ fontSize: 16 }}>
        {t.weekCount(count)}
        {count > 0 ? ' 🌟' : ''}
      </T>
    </View>
  );
}

function LevelNode({
  state,
  offset,
  label,
  startText,
  onPress,
}: {
  state: NodeState;
  offset: number;
  label: string;
  startText: string;
  onPress: () => void;
}) {
  const scale = usePulse(state === 'current');
  const locked = state === 'locked';
  const look =
    state === 'done'
      ? { backgroundColor: kidColors.gold, borderColor: kidColors.goldDark }
      : state === 'current'
        ? { backgroundColor: colors.green, borderColor: colors.greenDark }
        : { backgroundColor: kidColors.locked, borderColor: kidColors.lockedDark };
  return (
    <View style={{ alignItems: 'center', transform: [{ translateX: offset }], gap: 6 }}>
      {state === 'current' ? (
        <View style={s.startTag} importantForAccessibility="no" accessibilityElementsHidden>
          <T bold style={{ color: colors.greenDark, fontSize: 16 }}>{startText}</T>
        </View>
      ) : null}
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ disabled: locked }}
          disabled={locked}
          onPress={onPress}
          style={({ pressed }) => [s.node, look, { borderBottomWidth: pressed ? 3 : 8, marginTop: pressed ? 5 : 0 }]}>
          <T style={{ fontSize: 36, lineHeight: 48, color: '#fff' }}>{state === 'done' ? '⭐' : state === 'current' ? '▶' : '🔒'}</T>
        </Pressable>
      </Animated.View>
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
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: '#fff',
  },
  parrotRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bubble: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 2,
  },
  twoUp: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  week: { backgroundColor: '#fff', borderRadius: 20, borderWidth: 2, borderColor: colors.line, padding: 14, gap: 10 },
  day: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOn: { backgroundColor: colors.green, borderColor: colors.greenDark },
  dayToday: { borderWidth: 3, borderColor: kidColors.gold },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, padding: 14, marginTop: 8 },
  bannerEmoji: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  node: { width: 84, height: 84, borderRadius: 42, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  startTag: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.green,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
});
