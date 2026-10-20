// The Learn path for one course: sections → units (banner, guidebook) → zig-zag level nodes
// (done / current / locked), "Jump here?" on locked units, an optional unit challenge on
// completed ones, and a checkpoint after each section. Scrolls to the current level.
//
// Renders a fragment of blocks that sit directly in the page's ScrollView, so each block's
// onLayout `y` is its offset in the scroll content.

import { Fragment, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type LayoutChangeEvent, Pressable, type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';

import { UNITS, unitNumber } from '@/components/screens/content';
import { Button, colors, T } from '@/components/ui';
import { H, Muted, ProgressBar, Sheet, tone } from '@/components/screens/kit';
import { openSession } from '@/components/screens/nav';
import { fmt, type ScreenStrings } from '@/components/screens/strings';
import { checkpointKey, checkpointUnlocked, courseUnits, isUnitUnlocked, levelState } from '@/lib/progress/engine';
import type { ProfileProgress } from '@/lib/progress/model';
import { levelCount, sections, sectionUnits } from '@/lib/plan';
import type { Course, Lang, Unit } from '@/lib/types';

// Zig-zag offsets for the level nodes, like stepping stones.
const OFFSETS = [0, 46, 70, 46, 0, -46, -70, -46];
const NODE = 72;

type Target = { block: string; node: string } | null;

/** Where the learner is: the first open, unfinished unit's current level, else an open checkpoint. */
function findTarget(p: ProfileProgress, course: Course): Target {
  const list = courseUnits(UNITS, course);
  for (const u of list) {
    const up = p.units[u.unit];
    if (up?.completed) continue;
    if (!isUnitUnlocked(p, UNITS, u.unit)) break;
    return { block: u.unit, node: `${u.unit}:${up?.levelsDone ?? 0}` };
  }
  for (const sec of sections(UNITS, course)) {
    if (!p.checkpoints[checkpointKey(course, sec)] && checkpointUnlocked(p, UNITS, course, sec)) {
      return { block: `cp:${sec}`, node: `cp:${sec}` };
    }
  }
  return null;
}

type SheetState =
  | { kind: 'guide'; unit: Unit }
  | { kind: 'jump'; unit: Unit }
  | { kind: 'info'; title: string; body: string }
  | null;

type PathProps = {
  course: Course;
  progress: ProfileProgress;
  lang: Lang;
  t: ScreenStrings;
  scrollRef: RefObject<ScrollViewInstance | null>;
};

export function CoursePath(props: PathProps) {
  // On the web, onLayout fires only when a view changes size, not when it moves, so the offsets
  // cached below go stale when blocks above grow or shrink (a unit completed or tested out, a
  // challenge appearing). When the current level moves (usually while a session covers this
  // screen), remount so every block measures afresh once shown, and scroll to the new level.
  const target = findTarget(props.progress, props.course);
  const seen = useRef(false);
  const animate = seen.current;
  seen.current = true;
  return <PathBlocks key={target?.node ?? 'end'} {...props} animate={animate} />;
}

function PathBlocks({ course, progress: p, lang, t, scrollRef, animate }: PathProps & { animate: boolean }) {
  const [sheet, setSheet] = useState<SheetState>(null);
  const { height } = useWindowDimensions();
  const blockY = useRef<Record<string, number>>({});
  const nodeY = useRef<Record<string, number>>({});
  const scrolledTo = useRef<string | null>(null);
  const target = findTarget(p, course);
  const targetKey = target ? `${course}|${target.node}` : null;

  const tryScroll = useCallback(() => {
    if (!target || !targetKey || scrolledTo.current === targetKey) return;
    const base = blockY.current[target.block];
    const off = target.block === target.node ? 0 : nodeY.current[target.node];
    if (base === undefined || off === undefined) return;
    const animated = animate || scrolledTo.current !== null;
    scrolledTo.current = targetKey;
    // Put the current node about a third of the way down; stay at the top when it is already in view there.
    const y = base + off - height * 0.35;
    scrollRef.current?.scrollTo({ y: y < 120 ? 0 : y, animated });
  }, [target, targetKey, scrollRef, height, animate]);

  // After a session the current level moves on: scroll to the new one.
  useEffect(() => {
    tryScroll();
  }, [tryScroll]);

  // A hidden screen (the Learn tab under a running session is display: none on the web) measures
  // as 0 × 0 and cannot scroll: wait until it is shown and measures for real.
  const onBlock = (id: string) => (e: LayoutChangeEvent) => {
    if (e.nativeEvent.layout.height === 0) return;
    blockY.current[id] = e.nativeEvent.layout.y;
    tryScroll();
  };
  const onNode = (id: string) => (e: LayoutChangeEvent) => {
    if (e.nativeEvent.layout.height === 0) return;
    nodeY.current[id] = e.nativeEvent.layout.y;
    tryScroll();
  };

  const close = () => setSheet(null);
  const secs = sections(UNITS, course);

  return (
    <>
      {secs.map((sec) => {
        const units = sectionUnits(UNITS, course, sec);
        const done = units.filter((u) => p.units[u.unit]?.completed).length;
        const cpOpen = checkpointUnlocked(p, UNITS, course, sec);
        const cpPassed = !!p.checkpoints[checkpointKey(course, sec)];
        return (
          <Fragment key={sec}>
            <View style={st.sectionHead}>
              <H size={20}>
                {fmt(t.section, { n: sec })} · {t.courses[course].title}
              </H>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <ProgressBar value={done} max={units.length} label={fmt(t.unitsDone, { n: done, m: units.length })} height={10} />
                </View>
                <Muted style={{ fontSize: 13 }}>{fmt(t.unitsDone, { n: done, m: units.length })}</Muted>
              </View>
            </View>

            {units.map((u) => (
              <UnitBlock
                key={u.unit}
                unit={u}
                p={p}
                lang={lang}
                t={t}
                onLayout={onBlock(u.unit)}
                onNodeLayout={onNode}
                onGuide={() => setSheet({ kind: 'guide', unit: u })}
                onJump={() => setSheet({ kind: 'jump', unit: u })}
                onLockedLevel={() => setSheet({ kind: 'info', title: t.lockedTitle, body: t.lockedLevel })}
              />
            ))}

            <View style={st.checkpoint} onLayout={onBlock(`cp:${sec}`)}>
              <View style={st.divider}>
                <View style={st.rule} />
                <T bold style={{ color: colors.muted, fontSize: 13 }}>
                  {t.checkpoint.toUpperCase()}
                </T>
                <View style={st.rule} />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${fmt(t.checkpointA11y, { n: sec })}. ${cpPassed ? fmt(t.checkpointPassed, { n: sec }) : cpOpen ? t.start : t.checkpointLocked}`}
                onPress={() =>
                  cpOpen || cpPassed
                    ? openSession({ kind: 'checkpoint', course, section: sec })
                    : setSheet({ kind: 'info', title: t.lockedTitle, body: t.checkpointLocked })
                }
                style={({ pressed }) => [
                  st.node,
                  { width: 88, height: 88, borderRadius: 44 },
                  cpPassed ? st.nodeDone : cpOpen ? st.nodeCheckpoint : st.nodeLocked,
                  pressed && st.pressed,
                ]}>
                <T style={{ fontSize: 38, color: '#fff' }}>{cpPassed ? '✓' : cpOpen ? '🏰' : '🔒'}</T>
              </Pressable>
              <T bold style={{ textAlign: 'center' }}>
                {cpPassed ? fmt(t.checkpointPassed, { n: sec }) : `${t.checkpoint} · ${fmt(t.checkpointSub, { n: sec })}`}
              </T>
              {!cpOpen && !cpPassed ? <Muted style={{ textAlign: 'center', fontSize: 13 }}>{t.checkpointLocked}</Muted> : null}
            </View>
          </Fragment>
        );
      })}

      <View style={st.soon}>
        <T style={{ fontSize: 40 }}>🦜</T>
        <Muted style={{ textAlign: 'center' }}>{t.moreSoon}</Muted>
      </View>

      <Sheet visible={sheet !== null} onClose={close} closeLabel={t.close}>
        {sheet?.kind === 'guide' ? (
          <>
            <Muted style={{ fontSize: 13 }}>
              📖 {t.guidebook.toUpperCase()} · {fmt(t.unitN, { n: unitNumber(sheet.unit) })}
            </Muted>
            <H size={24}>{sheet.unit.title[lang]}</H>
            <View style={st.guideBox}>
              <T bold style={{ color: colors.greenDark }}>
                {t.inThisUnit}
              </T>
              <T>{sheet.unit.goal[lang]}</T>
            </View>
            <View style={[st.guideBox, { backgroundColor: colors.saffronLight }]}>
              <T bold style={{ color: tone.saffronText }}>
                💡 {t.tip}
              </T>
              <T style={{ fontSize: 17, lineHeight: 28 }}>{sheet.unit.tip[lang]}</T>
            </View>
            <Button label={t.ok} onPress={close} />
          </>
        ) : sheet?.kind === 'jump' ? (
          <>
            <T style={{ fontSize: 40, textAlign: 'center' }}>🦘</T>
            <H size={22}>{fmt(t.jumpTitle, { u: sheet.unit.title[lang] })}</H>
            <T>{t.jumpBody}</T>
            <Button
              label={t.jumpStart}
              onPress={() => {
                const unit = sheet.unit.unit;
                close();
                openSession({ kind: 'testout', unit });
              }}
            />
            <Button label={t.cancel} tone="plain" onPress={close} />
          </>
        ) : sheet?.kind === 'info' ? (
          <>
            <H size={22}>🔒 {sheet.title}</H>
            <T>{sheet.body}</T>
            <Button label={t.ok} onPress={close} />
          </>
        ) : null}
      </Sheet>
    </>
  );
}

function UnitBlock({
  unit,
  p,
  lang,
  t,
  onLayout,
  onNodeLayout,
  onGuide,
  onJump,
  onLockedLevel,
}: {
  unit: Unit;
  p: ProfileProgress;
  lang: Lang;
  t: ScreenStrings;
  onLayout(e: LayoutChangeEvent): void;
  onNodeLayout(id: string): (e: LayoutChangeEvent) => void;
  onGuide(): void;
  onJump(): void;
  onLockedLevel(): void;
}) {
  const unlocked = isUnitUnlocked(p, UNITS, unit.unit);
  const up = p.units[unit.unit];
  const completed = !!up?.completed;
  const count = levelCount(unit);
  const n = unitNumber(unit);
  const title = unit.title[lang];

  return (
    <View style={st.unit} onLayout={onLayout}>
      <View style={[st.banner, !unlocked && st.bannerLocked]}>
        <View style={{ flex: 1, gap: 2 }}>
          <T bold style={[st.bannerKicker, !unlocked && { color: colors.muted }]}>
            {fmt(t.unitN, { n }).toUpperCase()}
            {completed ? ` · ✓ ${up?.testedOut ? t.testedOut : t.unitDone}` : ''}
            {!unlocked ? ' · 🔒' : ''}
          </T>
          <H size={20} style={{ color: unlocked ? '#fff' : colors.ink }}>
            {title}
          </H>
          <T style={{ color: unlocked ? '#F0FDF4' : colors.muted, fontSize: 14 }}>{unit.goal[lang]}</T>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={fmt(t.guidebookFor, { u: title })}
          onPress={onGuide}
          style={({ pressed }) => [st.guideBtn, !unlocked && { borderColor: colors.line, backgroundColor: colors.bg }, pressed && { opacity: 0.7 }]}>
          <T style={{ fontSize: 20 }}>📖</T>
          <T bold style={{ fontSize: 11, color: unlocked ? '#fff' : colors.muted }}>
            {t.guidebook}
          </T>
        </Pressable>
      </View>

      {!unlocked ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={fmt(t.jumpA11y, { u: title })}
          onPress={onJump}
          style={({ pressed }) => [st.jump, pressed && st.pressed]}>
          <T bold style={{ color: tone.saffronText }}>🦘 {t.jumpHere}</T>
        </Pressable>
      ) : null}

      {Array.from({ length: count }, (_, k) => {
        const state = unlocked ? levelState(p, unit, k) : 'locked';
        const id = `${unit.unit}:${k}`;
        const label = fmt(state === 'done' ? t.levelDoneA11y : state === 'current' ? t.levelCurrentA11y : t.levelLockedA11y, {
          n: k + 1,
          m: count,
        });
        return (
          <View key={id} style={[st.nodeWrap, { transform: [{ translateX: OFFSETS[k % OFFSETS.length] }] }]} onLayout={onNodeLayout(id)}>
            {state === 'current' ? (
              <View style={st.bubble}>
                <T bold style={{ color: colors.greenDark, fontSize: 13 }}>
                  {t.start.toUpperCase()} · {fmt(t.levelN, { n: k + 1 })}
                </T>
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${title}, ${label}`}
              onPress={() => {
                if (state === 'locked') return unlocked ? onLockedLevel() : onJump();
                openSession({ kind: 'level', unit: unit.unit, level: k });
              }}
              style={({ pressed }) => [
                st.node,
                state === 'done' ? st.nodeDone : state === 'current' ? st.nodeCurrent : st.nodeLocked,
                pressed && st.pressed,
              ]}>
              <T bold style={{ fontSize: state === 'locked' ? 24 : 30, color: '#fff', opacity: state === 'locked' ? 0.7 : 1 }}>
                {state === 'done' ? '✓' : state === 'current' ? '★' : '🔒'}
              </T>
            </Pressable>
          </View>
        );
      })}

      {completed ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${fmt(t.challengeA11y, { u: title })} ${up?.challengeDone ? t.challengeDone : t.challengeSub}`}
          onPress={() => openSession({ kind: 'challenge', unit: unit.unit })}
          style={({ pressed }) => [st.challenge, up?.challengeDone && { borderColor: colors.saffron }, pressed && st.pressed]}>
          <T style={{ fontSize: 26 }}>{up?.challengeDone ? '🏅' : '🏆'}</T>
          <View>
            <T bold>{t.challenge}</T>
            <Muted style={{ fontSize: 13 }}>{up?.challengeDone ? t.challengeDone : t.challengeSub}</Muted>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  sectionHead: { gap: 8, paddingTop: 4 },
  unit: { gap: 14, alignItems: 'center' },
  banner: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.green,
    borderRadius: 16,
    borderBottomWidth: 4,
    borderColor: colors.greenDark,
    padding: 16,
  },
  bannerLocked: { backgroundColor: colors.card, borderWidth: 2, borderBottomWidth: 4, borderColor: colors.line },
  bannerKicker: { color: '#D1FAE5', fontSize: 12, letterSpacing: 0.5 },
  guideBtn: {
    minWidth: 64,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 6,
  },
  jump: {
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.saffron,
    backgroundColor: colors.saffronLight,
  },
  nodeWrap: { alignItems: 'center', gap: 6 },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 6,
  },
  nodeDone: { backgroundColor: colors.saffron, borderColor: tone.saffronDark },
  nodeCurrent: { backgroundColor: colors.green, borderColor: colors.greenDark, outlineColor: '#A7F3D0', outlineWidth: 5, outlineStyle: 'solid' },
  nodeLocked: { backgroundColor: tone.lockedBg, borderColor: tone.lockedEdge },
  nodeCheckpoint: { backgroundColor: '#7C3AED', borderColor: '#5B21B6' },
  pressed: { borderBottomWidth: 2, marginTop: 4 },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  challenge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  checkpoint: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' },
  rule: { flex: 1, height: 2, backgroundColor: colors.line },
  guideBox: { backgroundColor: colors.greenLight, borderRadius: 14, padding: 14, gap: 6 },
  soon: { alignItems: 'center', gap: 6, paddingVertical: 16 },
});
