// The Learn path for one course: sections → one card per unit. A card shows the place on the
// journey (or the unit's letters), the goal, a straight row of numbered levels, and the one thing
// to do next. Completed units offer their story and a challenge; locked ones, a jump-ahead test.
// All but the latest completed unit fold to one row, so the path stays short and quick to open.
//
// Renders a fragment of blocks that sit directly in the page's ScrollView, so each block's
// onLayout `y` is its offset in the scroll content.

import { Fragment, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type LayoutChangeEvent, Platform, Pressable, type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Person, Place, Shuka } from '@/components/art';
import { UNITS, unitNumber } from '@/components/screens/content';
import { stopOf } from '@/components/screens/journey';
import { H, IconButton, Muted, ProgressBar, Sheet } from '@/components/screens/kit';
import { openSession } from '@/components/screens/nav';
import { fmt, type ScreenStrings } from '@/components/screens/strings';
import { Button, colors, Icon, type IconName, IconText, Pill, radius, size, T } from '@/components/ui';
import { levelCount, sections, sectionUnits } from '@/lib/plan';
import { checkpointKey, checkpointUnlocked, courseUnits, isUnitUnlocked, levelState, pathTarget } from '@/lib/progress/engine';
import type { ProfileProgress } from '@/lib/progress/model';
import type { Course, Lang, LetterItem, Unit } from '@/lib/types';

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
  /** Where the page is scrolled to, roughly. */
  scrollY: number;
};

export function CoursePath(props: PathProps) {
  // On the web, onLayout fires only when a view changes size, not when it moves, so the offsets
  // cached below go stale when blocks above grow or shrink. When the current unit moves (usually
  // while a session covers this screen), remount so every block measures afresh once shown.
  const target = pathTarget(props.progress, UNITS, props.course);
  const seen = useRef(false);
  const animate = seen.current;
  seen.current = true;
  return <PathBlocks key={target ?? 'end'} {...props} target={target} animate={animate} />;
}

function PathBlocks({ course, progress: p, lang, t, scrollRef, scrollY, target, animate }: PathProps & { target: string | null; animate: boolean }) {
  const [sheet, setSheet] = useState<SheetState>(null);
  const blockY = useRef<Record<string, number>>({});
  const scrolled = useRef(false);

  const tryScroll = useCallback(() => {
    if (!target || scrolled.current) return;
    const y = blockY.current[target];
    if (y === undefined) return;
    scrolled.current = true;
    scrollRef.current?.scrollTo({ y: y < 160 ? 0 : y - 16, animated: animate });
  }, [target, scrollRef, animate]);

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

  const close = () => setSheet(null);
  const latest = courseUnits(UNITS, course).findLast((u) => p.units[u.unit]?.completed)?.unit;

  return (
    <>
      {sections(UNITS, course).map((sec) => {
        const units = sectionUnits(UNITS, course, sec);
        const done = units.filter((u) => p.units[u.unit]?.completed).length;
        const cpOpen = checkpointUnlocked(p, UNITS, course, sec);
        const cpPassed = !!p.checkpoints[checkpointKey(course, sec)];
        const count = fmt(t.unitsDone, { n: done, m: units.length });
        return (
          <Fragment key={sec}>
            <View style={{ gap: 8 }}>
              <H>{t.courses[course].title}</H>
              <Muted>
                {fmt(t.section, { n: sec })} · {count}
              </Muted>
              <ProgressBar value={done} max={units.length} label={count} height={8} />
            </View>

            {units.map((u) => (
              <UnitCard
                key={u.unit}
                unit={u}
                p={p}
                lang={lang}
                t={t}
                scrollY={scrollY}
                startOpen={u.unit === latest}
                onLayout={onBlock(u.unit)}
                onGuide={() => setSheet({ kind: 'guide', unit: u })}
                onJump={() => setSheet({ kind: 'jump', unit: u })}
                onLockedLevel={() => setSheet({ kind: 'info', title: t.lockedTitle, body: t.lockedLevel })}
              />
            ))}

            <View style={[st.card, st.body, { alignItems: 'center' }]} onLayout={onBlock(`cp:${sec}`)}>
              <View style={[st.bigRound, cpPassed ? { backgroundColor: colors.leaf } : cpOpen ? { backgroundColor: colors.marigold } : null]}>
                <Icon name={cpPassed ? 'check' : cpOpen ? 'flag' : 'lock'} size={28} color={cpPassed ? colors.bg : cpOpen ? colors.ink : colors.muted} />
              </View>
              <H size={size.lg} style={{ textAlign: 'center' }}>
                {cpPassed ? fmt(t.checkpointPassed, { n: sec }) : `${t.checkpoint} · ${fmt(t.checkpointSub, { n: sec })}`}
              </H>
              {cpOpen || cpPassed ? (
                <Button
                  label={cpPassed ? t.practiseAgain : t.start}
                  tone={cpPassed ? 'plain' : 'primary'}
                  accessibilityLabel={fmt(t.checkpointA11y, { n: sec })}
                  onPress={() => openSession({ kind: 'checkpoint', course, section: sec })}
                  style={{ alignSelf: 'stretch' }}
                />
              ) : (
                <Muted style={{ textAlign: 'center' }}>{t.checkpointLocked}</Muted>
              )}
            </View>
          </Fragment>
        );
      })}

      <View style={{ alignItems: 'center', gap: 8, paddingVertical: 16 }}>
        <Shuka pose="read" size={104} />
        <Muted style={{ textAlign: 'center' }}>{t.moreSoon}</Muted>
      </View>

      <Sheet visible={sheet !== null} onClose={close} closeLabel={t.close}>
        {sheet?.kind === 'guide' ? (
          <>
            <Muted>
              {t.guidebook} · {fmt(t.unitN, { n: unitNumber(sheet.unit) })}
            </Muted>
            <H>{sheet.unit.title[lang]}</H>
            <T>{sheet.unit.goal[lang]}</T>
            <View style={st.tip}>
              <IconText icon="lightbulb" bold color={colors.marigoldDark}>
                {t.tip}
              </IconText>
              <T>{sheet.unit.tip[lang]}</T>
            </View>
            <Button label={t.ok} onPress={close} />
          </>
        ) : sheet?.kind === 'jump' ? (
          <>
            <H size={size.lg}>{fmt(t.jumpTitle, { u: sheet.unit.title[lang] })}</H>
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
            <H size={size.lg}>{sheet.title}</H>
            <T>{sheet.body}</T>
            <Button label={t.ok} onPress={close} />
          </>
        ) : null}
      </Sheet>
    </>
  );
}

function UnitCard({
  unit,
  p,
  lang,
  t,
  scrollY,
  startOpen,
  onLayout,
  onGuide,
  onJump,
  onLockedLevel,
}: {
  unit: Unit;
  p: ProfileProgress;
  lang: Lang;
  t: ScreenStrings;
  scrollY: number;
  startOpen: boolean;
  onLayout(e: LayoutChangeEvent): void;
  onGuide(): void;
  onJump(): void;
  onLockedLevel(): void;
}) {
  const unlocked = isUnitUnlocked(p, UNITS, unit.unit);
  const up = p.units[unit.unit];
  const completed = !!up?.completed;
  const count = levelCount(unit);
  const title = unit.title[lang];
  const stop = stopOf(unit);
  const [open, setOpen] = useState(startOpen);
  // On a phone, draw the scene only within a screen of what is visible: thirty at once freeze it.
  const screen = useWindowDimensions().height;
  const [y, setY] = useState<number | null>(null);
  const near = Platform.OS === 'web' || (y !== null && y > scrollY - screen && y < scrollY + 2 * screen);
  const current = Array.from({ length: count }, (_, k) => k).find((k) => unlocked && levelState(p, unit, k) === 'current');

  const place = `${fmt(t.unitN, { n: unitNumber(unit) })}${stop ? ` · ${stop.name[lang]}` : ''}`;

  if (completed && !open) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${place}. ${title}. ${up?.testedOut ? t.testedOut : t.unitDone}`}
        accessibilityState={{ expanded: false }}
        aria-expanded={false}
        onPress={() => setOpen(true)}
        onLayout={onLayout}
        style={({ pressed }) => [st.card, st.folded, pressed && { backgroundColor: colors.primaryLight }]}>
        <View style={[st.dot, st.dotDone]}>
          <Icon name="check" size={18} color={colors.bg} stroke={3} />
        </View>
        <View style={{ flex: 1 }}>
          <Muted>{place}</Muted>
          <T bold>{title}</T>
        </View>
        <Icon name="chevron-down" size={20} color={colors.muted} />
      </Pressable>
    );
  }

  return (
    <View
      style={[st.card, current !== undefined && { borderColor: colors.primary, borderWidth: 2 }]}
      onLayout={(e) => {
        if (e.nativeEvent.layout.height > 0) setY(e.nativeEvent.layout.y);
        onLayout(e);
      }}>
      <View style={!unlocked && { opacity: 0.45 }}>
        {stop ? <Place id={stop.place} height={148} blank={!near} /> : <Letters unit={unit} />}
        {stop?.host && near ? (
          <View style={st.host}>
            <Person id={stop.host} size={52} />
          </View>
        ) : null}
      </View>

      <View style={st.body}>
        <View style={st.head}>
          <View style={{ flex: 1, gap: 4 }}>
            <Muted>{place}</Muted>
            <H size={size.lg}>{title}</H>
          </View>
          <IconButton icon="book-open" label={fmt(t.guidebookFor, { u: title })} onPress={onGuide} color={colors.primary} />
        </View>
        <T style={{ color: colors.muted, fontSize: size.sm }}>{unit.goal[lang]}</T>
        {completed ? <Pill icon="check" label={up?.testedOut ? t.testedOut : t.unitDone} color={colors.leafDark} bg={colors.leafLight} /> : null}

        {unlocked ? (
          <View style={st.steps}>
            {Array.from({ length: count }, (_, k) => {
              const state = levelState(p, unit, k);
              const label = fmt(state === 'done' ? t.levelDoneA11y : state === 'current' ? t.levelCurrentA11y : t.levelLockedA11y, { n: k + 1, m: count });
              return (
                <Pressable
                  key={k}
                  accessibilityRole="button"
                  accessibilityLabel={`${title}, ${label}`}
                  onPress={() => (state === 'locked' ? onLockedLevel() : openSession({ kind: 'level', unit: unit.unit, level: k }))}
                  style={({ pressed }) => [st.step, pressed && { opacity: 0.6 }]}>
                  <View style={[st.link, { left: 0, right: '50%' }, state !== 'locked' && st.linkDone, k === 0 && st.noLink]} />
                  <View style={[st.link, { left: '50%', right: -1 }, state === 'done' && st.linkDone, k === count - 1 && st.noLink]} />
                  <View style={[st.dot, state === 'done' && st.dotDone, state === 'current' && st.dotCurrent]}>
                    {state === 'done' ? (
                      <Icon name="check" size={18} color={colors.bg} stroke={3} />
                    ) : (
                      <T bold style={{ fontSize: size.sm, color: state === 'current' ? colors.onPrimary : colors.muted }}>
                        {k + 1}
                      </T>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {!unlocked ? (
          <Button label={t.jumpHere} tone="plain" icon="fast-forward" accessibilityLabel={fmt(t.jumpA11y, { u: title })} onPress={onJump} />
        ) : current !== undefined ? (
          <Button label={`${t.start} · ${fmt(t.levelN, { n: current + 1 })}`} onPress={() => openSession({ kind: 'level', unit: unit.unit, level: current })} />
        ) : null}

        {completed ? (
          <View style={st.extras}>
            {unit.story ? (
              <Extra icon="book-open-text" done={up?.storyDone} title={t.story} sub={up?.storyDone ? t.storyAgain : unit.story.title[lang]} onPress={() => openSession({ kind: 'story', unit: unit.unit })} />
            ) : null}
            <Extra
              icon="trophy"
              done={up?.challengeDone}
              title={t.challenge}
              sub={up?.challengeDone ? t.challengeDone : t.challengeSub}
              onPress={() => openSession({ kind: 'challenge', unit: unit.unit })}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Extra({ icon, title, sub, done, onPress }: { icon: IconName; title: string; sub: string; done?: boolean; onPress(): void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      onPress={onPress}
      style={({ pressed }) => [st.extra, pressed && { backgroundColor: colors.primaryLight }]}>
      <Icon name={done ? 'check' : icon} color={done ? colors.leaf : colors.marigoldDark} />
      <View style={{ flex: 1 }}>
        <T bold>{title}</T>
        <Muted>{sub}</Muted>
      </View>
      <Icon name="chevron-right" size={20} color={colors.muted} />
    </Pressable>
  );
}

/** The script course shows what it teaches: the unit's first letters. */
function Letters({ unit }: { unit: Unit }) {
  const letters = unit.items.filter((i): i is LetterItem => i.type === 'letter').slice(0, 5);
  const shown = letters.length ? letters.map((l) => l.letter) : unit.items.flatMap((i) => (i.type === 'syllable' ? [i.sa] : [])).slice(0, 5);
  return (
    <View style={st.letters} aria-hidden>
      {shown.map((l) => (
        <T key={l} sa style={{ fontSize: size.xxxl, color: colors.primary, flex: 1, textAlign: 'center' }}>
          {l}
        </T>
      ))}
    </View>
  );
}

const DOT = 36;

const st = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.lineDark, backgroundColor: colors.bg, overflow: 'hidden' },
  body: { padding: 16, gap: 16 },
  folded: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 16, paddingVertical: 8 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  host: { position: 'absolute', right: 16, bottom: 12, borderRadius: radius.full, borderWidth: 3, borderColor: colors.bg },
  letters: { height: 104, backgroundColor: colors.primaryLight, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  steps: { flexDirection: 'row' },
  step: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  link: { position: 'absolute', top: 20, height: 4, backgroundColor: colors.line },
  linkDone: { backgroundColor: colors.leaf },
  noLink: { backgroundColor: 'transparent' },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.lineDark,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.leaf, borderColor: colors.leaf },
  dotCurrent: { backgroundColor: colors.primary, borderColor: colors.primary, outlineColor: colors.primaryLight, outlineWidth: 4, outlineStyle: 'solid' },
  extras: { gap: 8 },
  extra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.lineDark,
  },
  bigRound: { width: 64, height: 64, borderRadius: radius.full, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  tip: { backgroundColor: colors.marigoldLight, borderRadius: radius.md, padding: 16, gap: 8 },
});
