// Building blocks shared by the exercise components.

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font, Icon, leading, radius, size, T } from '@/components/ui';
import { grammar, meaning, sentenceWords } from '@/lib/explain';
import type { Answer, ExerciseKind, ExerciseOf, LessonStrings } from '@/lib/lesson';
import { type HelpScript, readingOf } from '@/lib/translit';
import type { Joined, Lang, SentenceItem } from '@/lib/types';

export type ExerciseProps<K extends ExerciseKind> = {
  ex: ExerciseOf<K>;
  lang: Lang;
  /** The script of the reading help under Sanskrit, or false for none (kids never get it). */
  romanize: HelpScript | false;
  kid: boolean;
  t: LessonStrings;
  /** True once the answer is checked: inputs freeze. */
  locked: boolean;
  onAnswer(a: Answer | null): void;
  /** Enter pressed in a text field. */
  onSubmit(): void;
};

/** Minimum touch target: 44 px for adults, 56 px for kids (PRD §8, §11). */
export const target = (kid: boolean) => (kid ? 56 : 48);

const COMBINING = /^[ऀ-ःऺ-ॏ॑-ॗॢॣ]/;

/** Shows a lone vowel sign or virāma on a dotted circle (◌ा) so it is visible. */
export function showSign(part: string): string {
  return COMBINING.test(part) ? `◌${part}` : part;
}

export function Prompt({ children, kid }: { children: ReactNode; kid?: boolean }) {
  return (
    <Text accessibilityRole="header" style={[s.prompt, kid && { textAlign: 'center' }]}>
      {children}
    </Text>
  );
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  return <T style={[{ color: colors.muted }, style]}>{children}</T>;
}

export type ChoiceState = 'idle' | 'selected' | 'right' | 'wrong';

/** A large selectable card (letters, pictures, forms). State is shown by border, fill and an icon. */
export function Choice({
  label,
  state,
  onPress,
  disabled,
  kid,
  children,
  wide,
}: {
  label: string;
  state: ChoiceState;
  onPress(): void;
  disabled?: boolean;
  kid: boolean;
  children: ReactNode;
  wide?: boolean;
}) {
  const st = state === 'right' ? s.right : state === 'wrong' ? s.wrong : state === 'selected' ? s.selected : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-selected={state === 'selected'}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.choice,
        wide ? s.choiceWide : s.choiceHalf,
        { minHeight: kid ? 120 : 96 },
        st,
        pressed && s.selected,
      ]}>
      {children}
      {(state === 'right' || state === 'wrong') && (
        <View style={s.badge}>
          <Icon name={state === 'right' ? 'check' : 'x'} color={state === 'right' ? colors.leaf : colors.red} stroke={3} />
        </View>
      )}
    </Pressable>
  );
}

/** The state a choice should show, before and after checking. */
export function choiceState(value: string, picked: string | null, correct: string, locked: boolean): ChoiceState {
  if (!locked) return picked === value ? 'selected' : 'idle';
  if (value === correct) return 'right';
  return picked === value ? 'wrong' : 'idle';
}

export function Grid({ children }: { children: ReactNode }) {
  return <View style={s.grid}>{children}</View>;
}

/** A word tile (word bank). */
export function LessonTile({
  label,
  sub,
  onPress,
  used,
  kid,
  sanskrit,
  a11y,
}: {
  label: string;
  sub?: string;
  onPress(): void;
  used?: boolean;
  kid: boolean;
  sanskrit?: boolean;
  a11y?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      aria-disabled={!!used}
      onPress={onPress}
      disabled={used}
      style={({ pressed }) => [
        s.tile,
        { minHeight: target(kid), minWidth: target(kid) },
        used && s.tileUsed,
        pressed && s.selected,
      ]}>
      <T sa={sanskrit} style={{ fontSize: sanskrit ? (kid ? size.xl : size.lg) : kid ? size.lg : size.lg, color: used ? colors.line : colors.ink }}>{label}</T>
      {sub ? <T style={{ fontSize: size.xs, color: used ? colors.line : colors.muted }}>{sub}</T> : null}
    </Pressable>
  );
}

/** Answer line + word bank. Reports the chosen tiles (in order) through `onChange`. */
export function TileBoard({
  tiles,
  subs,
  locked,
  kid,
  sanskrit,
  t,
  onChange,
}: {
  tiles: string[];
  subs?: string[];
  locked: boolean;
  kid: boolean;
  sanskrit?: boolean;
  t: LessonStrings;
  onChange(picked: string[]): void;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const update = (next: number[]) => {
    setPicked(next);
    onChange(next.map((i) => tiles[i]));
  };
  return (
    <View style={{ gap: 16 }}>
      <View accessibilityLabel={t.answerArea} style={[s.answerLine, { minHeight: target(kid) + 18 }]}>
        {picked.map((i, n) => (
          <LessonTile
            key={`${i}-${n}`}
            label={tiles[i]}
            sub={subs?.[i]}
            kid={kid}
            sanskrit={sanskrit}
            a11y={`${t.remove}: ${tiles[i]}`}
            onPress={() => !locked && update(picked.filter((_, k) => k !== n))}
          />
        ))}
      </View>
      <View accessibilityLabel={t.bank} style={s.bank}>
        {tiles.map((tile, i) => (
          <LessonTile
            key={i}
            label={tile}
            sub={subs?.[i]}
            kid={kid}
            sanskrit={sanskrit}
            used={picked.includes(i)}
            onPress={() => !locked && update([...picked, i])}
          />
        ))}
      </View>
    </View>
  );
}

/**
 * A Sanskrit sentence whose words can be tapped for meaning and grammar. `blank` hides one word
 * (fill the ending) and shows `fill` in its place. Where the course joins words, the line is shown
 * as books print it; a tap opens the words inside.
 */
export function SanskritLine({
  item,
  lang,
  romanize,
  kid,
  t,
  blank,
  fill,
  fillState,
  compact,
  hint = !compact,
}: {
  item: Pick<SentenceItem, 'sa' | 'sa_iast' | 'words'> & Joined;
  lang: Lang;
  romanize: HelpScript | false;
  kid: boolean;
  t: LessonStrings;
  blank?: number;
  fill?: string | null;
  fillState?: ChoiceState;
  /** Smaller, without the "tap a word" line (many sentences on one screen). */
  compact?: boolean;
  /** The "tap a word" line. */
  hint?: boolean;
}) {
  const [tip, setTip] = useState<number | null>(null);
  const joined = !!item.joined && blank === undefined;
  const words = sentenceWords(item, joined);
  const tipWords = tip !== null ? words[tip].words : [];
  // A very long joined word brings the line down a step, so it fits a small phone with enlarged text.
  const long = words.some((w) => w.text.length > 15);
  const fontSize = compact ? (long ? size.lg : size.xl) : long ? size.xl : kid ? size.xxxl : size.xxl;
  const big = { fontSize, lineHeight: leading(fontSize) };
  return (
    <View style={{ gap: 8 }}>
      <View style={[s.sentence, kid && { justifyContent: 'center' }]}>
        {words.map((w, i) => {
          if (i === blank) {
            const color = fillState === 'right' ? colors.leafDark : fillState === 'wrong' ? colors.red : colors.ink;
            return (
              <View key={i} style={[s.blank, { marginHorizontal: WORD_GAP / 2, minWidth: fontSize * 2.6 }]} accessibilityLabel={fill ?? '_____'}>
                <T sa style={[big, { color }]}>{fill ?? ' '}</T>
              </View>
            );
          }
          if (!w.words.length) {
            return (
              <T key={i} sa style={[big, { marginHorizontal: WORD_GAP / 2 }]}>
                {w.text + w.after}
              </T>
            );
          }
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={w.text}
              accessibilityHint={t.tapWord}
              aria-expanded={tip === i}
              onPress={() => setTip(tip === i ? null : i)}
              style={{ minHeight: target(kid), paddingHorizontal: WORD_GAP / 2, flexDirection: 'row', alignItems: 'center' }}>
              <T sa style={[s.saWord, big, tip === i && { backgroundColor: colors.primaryLight }]}>
                {w.text}
              </T>
              {w.after ? <T sa style={[big, { marginLeft: 3 }]}>{w.after}</T> : null}
            </Pressable>
          );
        })}
      </View>
      {romanize && blank === undefined && <Muted style={{ fontSize: compact ? size.sm : size.md, textAlign: kid ? 'center' : 'left' }}>{joined ? readingOf(item.joined!, romanize, item.joined_iast) : readingOf(item.sa, romanize, item.sa_iast)}</Muted>}
      {tipWords.length ? (
        <View style={s.wordTip} accessibilityLiveRegion="polite">
          {tipWords.length > 1 ? <T bold sa style={{ color: colors.primaryDark }}>{tipWords.map((w) => w.w).join(' + ')}</T> : null}
          {tipWords.map((w, i) => (
            <View key={i} style={{ gap: 2 }}>
              <T bold>
                {w.w}
                {romanize ? ` (${readingOf(w.w, romanize, w.iast)})` : ''} · {meaning(w, lang)}
              </T>
              {!kid && grammar(w, lang) ? <Muted>{grammar(w, lang)}</Muted> : null}
            </View>
          ))}
        </View>
      ) : !hint ? null : (
        <Muted style={{ fontSize: size.xs, textAlign: kid ? 'center' : 'left' }}>{joined ? t.tapJoined : t.tapWord}</Muted>
      )}
    </View>
  );
}

/**
 * One text size for a set of Sanskrit words in half-width cards. A long compound brings the whole
 * set down, so it fits a small phone with enlarged text and the cards still match.
 */
export const cardSize = (words: string[], base: number) => (words.some((w) => w.length > 11) ? Math.min(base, size.lg) : base);

const WORD_GAP = 14;

export const s = StyleSheet.create({
  prompt: { fontFamily: font.bold, fontSize: size.xl, lineHeight: leading(size.xl), color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  choice: {
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  choiceHalf: { flexGrow: 1, flexBasis: '40%', maxWidth: '48.5%' },
  choiceWide: { width: '100%' },
  selected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  right: { borderColor: colors.leaf, backgroundColor: colors.leafLight },
  wrong: { borderColor: colors.red, backgroundColor: colors.redLight },
  badge: { position: 'absolute', top: 8, right: 8 },
  tile: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileUsed: { backgroundColor: colors.line, borderColor: colors.line },
  answerLine: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, borderBottomWidth: 2, borderColor: colors.lineDark, paddingBottom: 8 },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // Every word carries half the gap on each side as part of its touch area: even spacing, and no
  // extra room around short words.
  sentence: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginHorizontal: -WORD_GAP / 2 },
  saWord: { borderBottomWidth: 2, borderColor: colors.muted, borderStyle: 'dashed' },
  blank: { borderBottomWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  wordTip: { backgroundColor: colors.card, borderRadius: radius.md, padding: 12, borderWidth: 1, borderColor: colors.line, gap: 2 },
  card: { padding: 12, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, minWidth: 120, alignItems: 'center' },
  input: {
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 16,
    fontFamily: font.regular,
    fontSize: size.lg,
    color: colors.ink,
    backgroundColor: colors.card,
    minHeight: 56,
  },
});
