// Building blocks shared by the exercise components.

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font, T } from '@/components/ui';
import { grammar, meaning, sentenceWords } from '@/lib/explain';
import type { Answer, ExerciseKind, ExerciseOf, LessonStrings } from '@/lib/lesson';
import type { Lang, SentenceItem } from '@/lib/types';

export type ExerciseProps<K extends ExerciseKind> = {
  ex: ExerciseOf<K>;
  lang: Lang;
  /** Show IAST under Sanskrit (already false for kids). */
  romanize: boolean;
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
    <Text accessibilityRole="header" style={[s.prompt, kid && { fontSize: 26 }]}>
      {children}
    </Text>
  );
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  return <T style={[{ color: colors.muted }, style]}>{children}</T>;
}

export function AudioSoon({ t }: { t: LessonStrings }) {
  return <Muted style={{ fontSize: 14 }}>🔈 {t.audioSoon}</Muted>;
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
        pressed && { borderBottomWidth: 2, marginTop: 3 },
      ]}>
      {children}
      {(state === 'right' || state === 'wrong') && (
        <T bold style={[s.badge, { color: state === 'right' ? colors.greenDark : colors.red }]}>{state === 'right' ? '✓' : '✗'}</T>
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
        pressed && { borderBottomWidth: 2, marginTop: 6 },
      ]}>
      <T style={{ fontSize: sanskrit ? (kid ? 28 : 22) : kid ? 22 : 18, color: used ? colors.line : colors.ink }}>{label}</T>
      {sub ? <T style={{ fontSize: 12, color: used ? colors.line : colors.muted }}>{sub}</T> : null}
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
    <View style={{ gap: 18 }}>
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
 * (fill the ending) and shows `fill` in its place.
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
}: {
  item: SentenceItem;
  lang: Lang;
  romanize: boolean;
  kid: boolean;
  t: LessonStrings;
  blank?: number;
  fill?: string | null;
  fillState?: ChoiceState;
}) {
  const [tip, setTip] = useState<number | null>(null);
  const words = sentenceWords(item);
  const tipWord = tip !== null ? words[tip]?.word : undefined;
  const size = kid ? 36 : 30;
  return (
    <View style={{ gap: 8 }}>
      <View style={s.sentence}>
        {words.map((w, i) => {
          if (i === blank) {
            const color = fillState === 'right' ? colors.greenDark : fillState === 'wrong' ? colors.red : colors.ink;
            return (
              <View key={i} style={[s.blank, { minWidth: size * 2.6 }]} accessibilityLabel={fill ?? '_____'}>
                <T style={{ fontSize: size, lineHeight: size * 1.5, color }}>{fill ?? ' '}</T>
              </View>
            );
          }
          if (!w.word) {
            return (
              <T key={i} style={{ fontSize: size, lineHeight: size * 1.5 }}>
                {w.text}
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
              style={{ minHeight: target(kid), minWidth: target(kid), justifyContent: 'center', alignItems: 'center' }}>
              <T style={[s.saWord, { fontSize: size, lineHeight: size * 1.5 }, tip === i && { backgroundColor: colors.greenLight }]}>
                {w.text}
              </T>
            </Pressable>
          );
        })}
      </View>
      {romanize && blank === undefined && <Muted style={{ fontSize: 16 }}>{item.sa_iast}</Muted>}
      {tipWord ? (
        <View style={s.wordTip} accessibilityLiveRegion="polite">
          <T bold>
            {tipWord.w}
            {romanize ? ` (${tipWord.iast})` : ''} · {meaning(tipWord, lang)}
          </T>
          {!kid && grammar(tipWord, lang) ? <Muted>{grammar(tipWord, lang)}</Muted> : null}
        </View>
      ) : (
        <Muted style={{ fontSize: 13 }}>{t.tapWord}</Muted>
      )}
    </View>
  );
}

export const s = StyleSheet.create({
  prompt: { fontFamily: font.bold, fontSize: 22, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  choice: {
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  choiceHalf: { width: '46%' },
  choiceWide: { width: '100%' },
  selected: { borderColor: colors.green, backgroundColor: colors.greenLight },
  right: { borderColor: colors.green, backgroundColor: colors.greenLight },
  wrong: { borderColor: colors.red, backgroundColor: colors.redLight },
  badge: { position: 'absolute', top: 6, right: 10, fontSize: 18 },
  tile: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
  },
  tileUsed: { backgroundColor: colors.line, borderColor: colors.line },
  answerLine: { flexDirection: 'row', flexWrap: 'wrap', borderBottomWidth: 2, borderColor: colors.line, paddingBottom: 6 },
  bank: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  sentence: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10 },
  saWord: { borderBottomWidth: 2, borderColor: colors.muted, borderStyle: 'dashed', paddingHorizontal: 2 },
  blank: { borderBottomWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  wordTip: { backgroundColor: colors.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.line, gap: 2 },
  card: { padding: 12, borderRadius: 16, borderWidth: 2, borderColor: colors.line, minWidth: 120, alignItems: 'center' },
  input: {
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 14,
    fontFamily: font.regular,
    fontSize: 20,
    color: colors.ink,
    backgroundColor: colors.card,
    minHeight: 56,
  },
});
