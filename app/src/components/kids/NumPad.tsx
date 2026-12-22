// A phone-style number pad (no keyboard, works the same on web and native).

import { Pressable, StyleSheet, View } from 'react-native';

import { colors, Icon, type IconName, radius, size } from '@/components/ui';

import { T } from './kit';
import type { KidsStrings } from './strings';

type Props = {
  t: KidsStrings;
  onDigit: (d: string) => void;
  onDelete: () => void;
  /** Shows a check key bottom-right (answers of any length); without it, that key is blank (PIN). */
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
        <Key icon="delete" a11y={t.delete} onPress={onDelete} tone="plain" />
        <Key label="0" a11y={t.digit('0')} onPress={() => onDigit('0')} />
        {onSubmit ? (
          <Key icon="check" a11y={t.check} onPress={onSubmit} tone="primary" disabled={submitDisabled} />
        ) : (
          <View style={[s.key, { borderColor: 'transparent', backgroundColor: 'transparent' }]} />
        )}
      </View>
    </View>
  );
}

function Key({
  label,
  icon,
  a11y,
  onPress,
  tone,
  disabled,
}: {
  label?: string;
  icon?: IconName;
  a11y: string;
  onPress: () => void;
  tone?: 'plain' | 'primary';
  disabled?: boolean;
}) {
  const filled = tone === 'primary' && !disabled;
  const color = filled ? colors.onPrimary : disabled ? colors.muted : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.key,
        filled && { backgroundColor: colors.primary, borderColor: colors.primary },
        tone === 'plain' && { backgroundColor: colors.card },
        disabled && { backgroundColor: colors.line, borderColor: colors.line },
        pressed && { opacity: 0.6 },
      ]}>
      {icon ? <Icon name={icon} color={color} /> : <T bold style={{ fontSize: size.xl, color }}>{label}</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  pad: { gap: 12, alignSelf: 'center', width: '100%', maxWidth: 320 },
  row: { flexDirection: 'row', gap: 12 },
  key: {
    flex: 1,
    height: 64,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
