import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, T } from '@/components/ui';

import { type ExerciseProps, Prompt } from '../kit';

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
  const showRoman = romanize && ex.right !== 'roman';
  const minHeight = kid ? 72 : 60;

  return (
    <View style={{ gap: 16 }}>
      <Prompt kid={kid}>{t.matchPairs}</Prompt>
      <View style={s.columns}>
        <View style={s.column}>
          {ex.pairs.map((p, i) => (
            <PairCell key={p.sa} state={cell(i, 'l')} label={p.sa} t={t} minHeight={minHeight} onPress={() => tapLeft(i)}>
              <T style={{ fontSize: kid ? 30 : 24, lineHeight: kid ? 46 : 38 }}>{p.sa}</T>
              {showRoman ? <T style={{ fontSize: 12, color: colors.muted }}>{p.iast}</T> : null}
            </PairCell>
          ))}
        </View>
        <View style={s.column}>
          {ex.order.map((i) => {
            const p = ex.pairs[i];
            return (
              <PairCell key={p.right} state={cell(i, 'r')} label={p.right} t={t} minHeight={minHeight} onPress={() => tapRight(i)}>
                <T style={ex.right === 'picture' ? { fontSize: kid ? 48 : 40, lineHeight: kid ? 66 : 56 } : { fontSize: ex.right === 'roman' ? 20 : 16, textAlign: 'center' }}>
                  {p.right}
                </T>
              </PairCell>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function PairCell({
  state,
  label,
  t,
  minHeight,
  onPress,
  children,
}: {
  state: Cell;
  label: string;
  t: { matched: string; selected: string };
  minHeight: number;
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
      style={[s.cell, { minHeight }, style]}>
      {children}
      {state === 'done' && <T style={s.mark}>✓</T>}
      {state === 'wrong' && <T style={[s.mark, { color: colors.red }]}>✗</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 12 },
  column: { flex: 1, gap: 10 },
  cell: {
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  selected: { borderColor: colors.green, backgroundColor: colors.greenLight },
  wrong: { borderColor: colors.red, backgroundColor: colors.redLight },
  done: { borderColor: colors.line, backgroundColor: colors.card, opacity: 0.55 },
  mark: { position: 'absolute', top: 2, right: 8, fontSize: 14, color: colors.greenDark },
});
