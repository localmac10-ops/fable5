// On-screen Devanagari keyboard for typing Sanskrit (no system Sanskrit keyboard needed).
// Vowel keys are "smart" (see lib/lesson/keyboard.ts): after a consonant they add the vowel
// sign, and each key shows what it will add.

import { Pressable, StyleSheet, View } from 'react-native';

import { colors, Icon, radius, size, T } from '@/components/ui';
import type { LessonStrings } from '@/lib/lesson';
import { backspace, CONSONANT_ROWS, DIGITS, keyContext, pressKey, SIGNS, vowelLabel, VOWELS } from '@/lib/lesson/keyboard';

export function SanskritKeyboard({
  value,
  onChange,
  disabled,
  digits,
  t,
}: {
  value: string;
  onChange(v: string): void;
  disabled?: boolean;
  /** Show the numerals row (०–९). */
  digits?: boolean;
  t: LessonStrings;
}) {
  const ctx = keyContext(value);
  const press = (k: string) => !disabled && onChange(pressKey(value, k));
  return (
    <View style={s.board} accessibilityLabel={t.devaKeyboard}>
      <T style={s.heading}>{t.vowels}</T>
      <View style={s.row}>
        {VOWELS.map((v) => {
          const sign = vowelLabel(v, ctx);
          const noop = ctx === 'consonant' && v === 'अ'; // the consonant already includes a
          return (
            <Key
              key={v}
              label={sign}
              a11y={noop ? `${v}: ${t.inherentA}` : v}
              disabled={disabled || noop}
              onPress={() => press(v)}
            />
          );
        })}
      </View>
      <T style={s.heading}>{t.signs}</T>
      <View style={s.row}>
        {SIGNS.map(({ key, name }) => (
          <Key key={key} label={key === 'ऽ' ? key : `◌${key}`} a11y={name} disabled={disabled} onPress={() => press(key)} />
        ))}
      </View>
      <T style={s.heading}>{t.consonants}</T>
      <View style={s.vargas}>
        {CONSONANT_ROWS.map((row, i) => (
          <View key={i} style={s.varga}>
            {row.map((c) => (
              <Key key={c} label={c} a11y={c} disabled={disabled} onPress={() => press(c)} />
            ))}
          </View>
        ))}
      </View>
      {digits ? (
        <>
          <T style={s.heading}>{t.numerals}</T>
          <View style={s.row}>
            {DIGITS.map((d) => (
              <Key key={d} label={d} a11y={d} disabled={disabled} onPress={() => press(d)} />
            ))}
          </View>
        </>
      ) : null}
      <View style={[s.row, { marginTop: 4 }]}>
        <Key label={t.space} a11y={t.space} wide disabled={disabled} onPress={() => press(' ')} />
        <Key icon a11y={t.backspace} disabled={disabled || !value} onPress={() => !disabled && onChange(backspace(value))} />
        <Key label={t.clear} a11y={t.clear} disabled={disabled || !value} onPress={() => !disabled && onChange('')} />
      </View>
    </View>
  );
}

function Key({ label = '', icon, a11y, onPress, disabled, wide }: { label?: string; /** The delete key. */ icon?: boolean; a11y: string; onPress(): void; disabled?: boolean; wide?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.key, wide && { flexGrow: 1 }, disabled && { opacity: 0.4 }, pressed && { backgroundColor: colors.primaryLight }]}>
      {icon ? <Icon name="delete" /> : <T style={{ fontSize: label.length > 3 ? size.sm : size.lg }}>{label}</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  board: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 8, gap: 4 },
  heading: { fontSize: size.xs, color: colors.muted, marginLeft: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  vargas: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 4 },
  varga: { flexDirection: 'row', gap: 4 },
  key: {
    minWidth: 46,
    minHeight: 48,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
