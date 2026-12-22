import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, Icon, Pic, radius, size, T } from '@/components/ui';

import { readingOf } from '@/lib/translit';

import { cardSize, type ExerciseProps, Prompt } from '../kit';

type Cell = 'idle' | 'selected' | 'done' | 'wrong';

/**
 * Tap a Sanskrit word, then its partner (meaning, picture or romanization), in either order.
 * A wrong pairing flashes red and is noted (not first-try); the exercise ends when all match.
 */
export function MatchPairs({ ex, romanize, kid, t, locked, onAnswer }: ExerciseProps<'match_pairs'>) {
  const [left, setLeft] = useState<number | null>(null);
  const [right, setRight] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [wrong, setWrong] = useState<[number, number] | null>(null);
  const miss = useRef<{ missed: boolean; itemId?: string }>({ missed: false });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const attempt = (l: number, r: number) => {
    setLeft(null);
    setRight(null);
    if (l === r) {
      const next = [...done, l];
      setDone(next);
      if (next.length === ex.pairs.length) {
        onAnswer({ type: 'match', missed: miss.current.missed, missedItemId: miss.current.itemId });
      }
      return;
    }
    if (!miss.current.missed) miss.current = { missed: true, itemId: ex.pairs[l].itemId };
    setWrong([l, r]);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setWrong(null), 700);
  };

  const tapLeft = (i: number) => {
    if (locked || done.includes(i)) return;
    if (right !== null) attempt(i, right);
    else setLeft(left === i ? null : i);
  };
  const tapRight = (i: number) => {
    if (locked || done.includes(i)) return;
    if (left !== null) attempt(left, i);
    else setRight(right === i ? null : i);
  };

  const cell = (i: number, side: 'l' | 'r'): Cell => {
    if (done.includes(i)) return 'done';
    if (wrong && wrong[side === 'l' ? 0 : 1] === i) return 'wrong';
    return (side === 'l' ? left : right) === i ? 'selected' : 'idle';
  };
  const leftSize = cardSize(ex.pairs.map((p) => p.sa), kid ? size.xxl : size.xl);
  const help = ex.right !== 'roman' && romanize;

  return (
    <View style={{ gap: 16 }}>
      <Prompt kid={kid}>{t.matchPairs}</Prompt>
      {/* Rows, not columns: the two cards of a row always share one height, whatever is in them. */}
      <View style={s.rows}>
        {ex.pairs.map((p, i) => {
          const j = ex.order[i];
          const q = ex.pairs[j];
          return (
            <View key={p.sa} style={s.row}>
              <PairCell state={cell(i, 'l')} label={p.sa} t={t} kid={kid} onPress={() => tapLeft(i)}>
                <T sa style={{ fontSize: leftSize, lineHeight: kid ? 42 : 34, textAlign: 'center' }}>{p.sa}</T>
                {help ? <T style={{ fontSize: size.xs, color: colors.muted, textAlign: 'center' }}>{readingOf(p.sa, help, p.iast)}</T> : null}
              </PairCell>
              <PairCell state={cell(j, 'r')} label={q.right} t={t} kid={kid} onPress={() => tapRight(j)}>
                {ex.right === 'picture' ? (
                  <Pic of={q.right} size={48} />
                ) : (
                  <T style={{ fontSize: ex.right === 'roman' ? size.lg : size.md, textAlign: 'center' }}>{q.right}</T>
                )}
              </PairCell>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function PairCell({
  state,
  label,
  t,
  kid,
  onPress,
  children,
}: {
  state: Cell;
  label: string;
  t: { matched: string; selected: string };
  kid: boolean;
  onPress(): void;
  children: ReactNode;
}) {
  const style =
    state === 'done' ? s.done : state === 'wrong' ? s.wrong : state === 'selected' ? s.selected : null;
  const a11y = state === 'done' ? `${label}, ${t.matched}` : state === 'selected' ? `${label}, ${t.selected}` : label;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      aria-selected={state === 'selected'}
      aria-disabled={state === 'done'}
      disabled={state === 'done'}
      onPress={onPress}
      style={[s.cell, { minHeight: kid ? 72 : 64 }, style]}>
      {children}
      {state === 'done' || state === 'wrong' ? (
        <View style={s.mark}>
          <Icon name={state === 'done' ? 'check' : 'x'} size={16} color={state === 'done' ? colors.leaf : colors.red} stroke={3} />
        </View>
      ) : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  rows: { gap: 8 },
  row: { flexDirection: 'row', gap: 12 },
  cell: {
    flex: 1,
    minWidth: 0,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  wrong: { borderColor: colors.red, backgroundColor: colors.redLight },
  done: { borderColor: colors.leafLight, backgroundColor: colors.leafLight, opacity: 0.7 },
  mark: { position: 'absolute', top: 8, right: 8 },
});
