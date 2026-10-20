// Building blocks for Kids World, the parent area and the profile switcher.

import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font } from '@/components/ui';

/** Text in the app font that also takes accessibility props. */
export function T({ bold, style, children, ...rest }: TextProps & { bold?: boolean }) {
  return (
    <Text {...rest} style={[{ fontFamily: bold ? font.bold : font.regular, color: colors.ink, fontSize: 16 }, style]}>
      {children}
    </Text>
  );
}

/** Kids World palette: warm background, deep unit colours that keep white text readable (≥ 4.5:1). */
export const kidColors = {
  bg: '#FFFBF0',
  sky: '#E0F2FE',
  gold: '#F59E0B',
  goldDark: '#B45309',
  goldLight: '#FEF3C7',
  locked: '#E5E7EB',
  lockedDark: '#C4C9D1',
  units: ['#157A4B', '#B45309', '#1D4ED8', '#6D28D9', '#BE185D', '#0F766E', '#C2410C', '#4338CA'],
};

/** Kids touch targets (PRD §8): at least 56 px. */
export const KID_TARGET = 56;

export function Page({
  children,
  bg = colors.bg,
  header,
  contentStyle,
}: {
  children: ReactNode;
  bg?: string;
  header?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      {header ? <View style={s.headerWrap}>{header}</View> : null}
      <ScrollView contentContainerStyle={[s.page, contentStyle]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** A centred column with no scroll (gate, splash). */
export function Center({ children, bg = colors.bg }: { children: ReactNode; bg?: string }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView contentContainerStyle={[s.page, { flexGrow: 1, justifyContent: 'center' }]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Splash() {
  return (
    <Center bg={kidColors.bg}>
      <T style={{ fontSize: 64, textAlign: 'center' }} accessibilityLabel="Shuka">🦜</T>
    </Center>
  );
}

export function TopBar({ title, onBack, backLabel, right }: { title: string; onBack?: () => void; backLabel: string; right?: ReactNode }) {
  return (
    <View style={s.topBar}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          onPress={onBack}
          hitSlop={8}
          style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.6 }]}>
          <T bold style={{ fontSize: 24 }}>←</T>
        </Pressable>
      ) : null}
      <T bold style={{ fontSize: 20, flex: 1 }} accessibilityRole="header">
        {title}
      </T>
      {right}
    </View>
  );
}

export function Avatar({ emoji, size = 56, bg = colors.greenLight }: { emoji: string; size?: number; bg?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <T style={{ fontSize: size * 0.56, lineHeight: size * 0.8 }}>{emoji}</T>
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T bold style={{ fontSize: 18, marginTop: 8 }} accessibilityRole="header">
      {children}
    </T>
  );
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <T style={[{ color: colors.muted, fontSize: 15 }, style]}>{children}</T>;
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <T bold style={{ fontSize: 24 }}>{value}</T>
      <T style={{ color: colors.muted, fontSize: 13, textAlign: 'center' }}>{label}</T>
    </View>
  );
}

/** A row of mutually exclusive choices (language, goal, kind). The selection also shows a ✓. */
export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
  minHeight = 48,
}: {
  options: { value: V; label: string; sub?: string }[];
  value: V | null;
  onChange: (v: V) => void;
  minHeight?: number;
}) {
  return (
    <View style={s.segRow} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityLabel={o.sub ? `${o.label}, ${o.sub}` : o.label}
            accessibilityState={{ checked: on, selected: on }}
            aria-checked={on}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [
              s.seg,
              { minHeight },
              on && { borderColor: colors.green, backgroundColor: colors.greenLight },
              pressed && { opacity: 0.8 },
            ]}>
            <T bold style={{ color: on ? colors.greenDark : colors.ink, textAlign: 'center' }}>
              {on ? '✓ ' : ''}
              {o.label}
            </T>
            {o.sub ? <T style={{ color: colors.muted, fontSize: 13, textAlign: 'center' }}>{o.sub}</T> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** A big, chunky kids button with an emoji (≥ 64 px tall). */
export function KidButton({
  emoji,
  label,
  sub,
  onPress,
  color = colors.green,
  edge = colors.greenDark,
  textColor = '#fff',
  style,
}: {
  emoji: string;
  label: string;
  sub?: string;
  onPress: () => void;
  color?: string;
  edge?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sub ? `${label}. ${sub}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        s.kidBtn,
        { backgroundColor: color, borderColor: edge, borderBottomWidth: pressed ? 3 : 6, marginTop: pressed ? 3 : 0 },
        style,
      ]}>
      <T style={{ fontSize: 34, lineHeight: 46 }}>{emoji}</T>
      <View style={{ flexShrink: 1 }}>
        <T bold style={{ color: textColor, fontSize: 20 }}>{label}</T>
        {sub ? <T style={{ color: textColor, fontSize: 15, opacity: 0.95 }}>{sub}</T> : null}
      </View>
    </Pressable>
  );
}

/** A plain row button with an optional leading emoji (parent area lists). */
export function RowButton({
  label,
  onPress,
  emoji,
  right,
  a11y,
}: {
  label: string;
  onPress: () => void;
  emoji?: string;
  right?: ReactNode;
  a11y?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      onPress={onPress}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: colors.card }]}>
      {emoji ? <T style={{ fontSize: 22 }}>{emoji}</T> : null}
      <T bold style={{ flex: 1 }}>{label}</T>
      {right ?? <T style={{ color: colors.muted, fontSize: 20 }}>›</T>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: 16, paddingBottom: 40, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  headerWrap: { borderBottomWidth: 2, borderColor: colors.line, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    minHeight: 56,
  },
  backBtn: { minWidth: KID_TARGET, minHeight: KID_TARGET, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 2, borderColor: colors.line, borderRadius: 16, padding: 14, gap: 10, backgroundColor: colors.bg },
  stat: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 90,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: colors.card,
    gap: 2,
  },
  segRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  seg: {
    flexGrow: 1,
    flexBasis: '22%',
    minWidth: 96,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  kidBtn: {
    minHeight: 72,
    borderRadius: 20,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
});
