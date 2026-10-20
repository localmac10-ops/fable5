import type { ReactNode } from 'react';
import { Pressable, type StyleProp, StyleSheet, Text, type TextStyle, View, type ViewStyle } from 'react-native';

export const colors = {
  green: '#1F9D63',
  greenDark: '#157A4B',
  greenLight: '#E6F6EE',
  saffron: '#F59E0B',
  saffronLight: '#FEF3C7',
  red: '#D93F45',
  redLight: '#FDECEC',
  ink: '#1F2937',
  muted: '#6B7280',
  line: '#E5E7EB',
  card: '#F9FAFB',
  bg: '#FFFFFF',
};

export const font = { regular: 'NotoSansDevanagari_400Regular', bold: 'NotoSansDevanagari_700Bold' };

export function T({ style, bold, children }: { style?: StyleProp<TextStyle>; bold?: boolean; children: ReactNode }) {
  return (
    <Text style={[{ fontFamily: bold ? font.bold : font.regular, color: colors.ink, fontSize: 16 }, style]}>
      {children}
    </Text>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'green' | 'red' | 'plain';
  style?: ViewStyle;
  /** Screen-reader name; defaults to the label. */
  accessibilityLabel?: string;
};

export function Button({ label, onPress, disabled, tone = 'green', style, accessibilityLabel }: ButtonProps) {
  const bg = disabled ? colors.line : tone === 'red' ? colors.red : tone === 'plain' ? colors.bg : colors.green;
  const edge = disabled ? '#D1D5DB' : tone === 'red' ? '#B4282E' : tone === 'plain' ? colors.line : colors.greenDark;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        { backgroundColor: bg, borderColor: edge, borderBottomWidth: pressed ? 2 : 4, marginTop: pressed ? 2 : 0 },
        style,
      ]}>
      <T bold style={{ color: disabled ? colors.muted : tone === 'plain' ? colors.ink : '#fff', fontSize: 17 }}>
        {label}
      </T>
    </Pressable>
  );
}

export function Tile({ label, onPress, used, big }: { label: string; onPress: () => void; used?: boolean; big?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={used}
      style={[s.tile, used && { backgroundColor: colors.line, borderColor: colors.line }]}>
      <T style={{ fontSize: big ? 22 : 18, color: used ? colors.line : colors.ink }}>{label}</T>
    </Pressable>
  );
}

export function Pill({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <T bold style={{ color, fontSize: 13 }}>{label}</T>
    </View>
  );
}

const s = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  tile: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
  },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
});
