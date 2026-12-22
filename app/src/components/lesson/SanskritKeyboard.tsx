// On-screen Devanagari keyboard for typing Sanskrit (no system Sanskrit keyboard needed).
// Vowel keys are "smart" (see lib/lesson/keyboard.ts): after a consonant they add the vowel
// sign, and each key shows what it will add.

import { Pressable, StyleSheet, View } from 'react-native';

import { colors, Icon, radius, size, T } from '@/components/ui';
import type { LessonStrings } from '@/lib/lesson';
import { backspace, CONSONANT_ROWS, DIGITS, keyContext, pressKey, SIGN_ROW, SIGNS, vowelLabel, VOWEL_ROW, VOWELS } from '@/lib/lesson/keyboard';

export function SanskritKeyboard({
  value,
  onChange,
  digits,
  t,
}: {
  value: string;
  onChange(v: string): void;
  /** Show the numerals row (०–९). */
  digits?: boolean;
  t: LessonStrings;
}) {
  const ctx = keyContext(value);
  const key = (k: string) => {
    const press = () => onChange(pressKey(value, k));
    if (VOWELS.includes(k)) {
      const noop = ctx === 'consonant' && k === 'अ'; // the consonant already includes a
      return <Key key={k} label={vowelLabel(k, ctx)} a11y={noop ? `${k}: ${t.inherentA}` : k} disabled={noop} onPress={press} />;
    }
    const sign = SIGNS.find((x) => x.key === k);
    return <Key key={k} label={sign && k !== 'ऽ' ? `◌${k}` : k} a11y={sign?.name ?? k} onPress={press} />;
  };
  const last = CONSONANT_ROWS.length - 1;
  return (
    <View style={s.board} accessibilityLabel={t.devaKeyboard}>
      {digits ? <View style={s.row}>{DIGITS.map(key)}</View> : null}
      <View style={s.row}>{VOWEL_ROW.map(key)}</View>
      <View style={s.row}>
        {SIGN_ROW.map(key)}
        <Key icon a11y={t.backspace} span={2} disabled={!value} onPress={() => onChange(backspace(value))} />
      </View>
      {CONSONANT_ROWS.map((row, i) => (
        <View key={i} style={s.row}>
          {row.map(key)}
          {i === last ? <Key label={t.space} a11y={t.space} span={3} onPress={() => onChange(pressKey(value, ' '))} /> : null}
        </View>
      ))}
    </View>
  );
}

const GAP = 4;

function Key({ label = '', icon, a11y, onPress, disabled, span = 1 }: { label?: string; /** The delete key. */ icon?: boolean; a11y: string; onPress(): void; disabled?: boolean; /** Columns it takes. */ span?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      // A wide key also covers the gaps between the columns it takes, so every column lines up.
      style={({ pressed }) => [s.key, { flexGrow: span, flexBasis: (span - 1) * GAP }, disabled && { opacity: 0.4 }, pressed && { backgroundColor: colors.primaryLight }]}>
      {icon ? <Icon name="delete" /> : <T style={{ fontSize: span > 1 ? size.sm : size.lg }}>{label}</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  // Reaches into the page margin, so ten keys stay wide enough on a small phone.
  board: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 4, gap: GAP, marginHorizontal: -8 },
  row: { flexDirection: 'row', gap: GAP },
  key: {
    flexShrink: 1,
    minWidth: 0,
    height: 46,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
