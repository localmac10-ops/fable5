// A phone-style number pad (no keyboard, works the same on web and native).

import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/components/ui';

import { T } from './kit';
import type { KidsStrings } from './strings';

type Props = {
  t: KidsStrings;
  onDigit: (d: string) => void;
  onDelete: () => void;
  /** Shows a ✓ key bottom-right (answers of any length); without it, that key is blank (PIN). */
  onSubmit?: () => void;
  submitDisabled?: boolean;
};

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function NumPad({ t, onDigit, onDelete, onSubmit, submitDisabled }: Props) {
  return (
    <View style={s.pad}>
      {ROWS.map((row) => (
        <View key={row[0]} style={s.row}>
          {row.map((d) => (
            <Key key={d} label={d} a11y={t.digit(d)} onPress={() => onDigit(d)} />
          ))}
        </View>
      ))}
      <View style={s.row}>
        <Key label="⌫" a11y={t.delete} onPress={onDelete} tone="plain" />
        <Key label="0" a11y={t.digit('0')} onPress={() => onDigit('0')} />
        {onSubmit ? (
          <Key label="✓" a11y={t.check} onPress={onSubmit} tone="green" disabled={submitDisabled} />
        ) : (
          <View style={[s.key, { borderColor: 'transparent', backgroundColor: 'transparent' }]} />
        )}
      </View>
    </View>
  );
}

function Key({
  label,
  a11y,
  onPress,
  tone,
  disabled,
}: {
  label: string;
  a11y: string;
  onPress: () => void;
  tone?: 'plain' | 'green';
  disabled?: boolean;
}) {
  const green = tone === 'green' && !disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.key,
        green && { backgroundColor: colors.green, borderColor: colors.greenDark },
        tone === 'plain' && { backgroundColor: colors.card },
        disabled && { backgroundColor: colors.line, borderColor: colors.line },
        { borderBottomWidth: pressed ? 2 : 4, marginTop: pressed ? 2 : 0 },
      ]}>
      <T bold style={{ fontSize: 26, color: green ? '#fff' : disabled ? colors.muted : colors.ink }}>{label}</T>
    </Pressable>
  );
}

const s = StyleSheet.create({
  pad: { gap: 10, alignSelf: 'center', width: '100%', maxWidth: 320 },
  row: { flexDirection: 'row', gap: 10 },
  key: {
    flex: 1,
    height: 64,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
