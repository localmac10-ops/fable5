// Building blocks for Kids World, the parent area and the profile switcher.

import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Shuka } from '@/components/art';
import { colors, Icon, type IconName, Pic, radius, size, T } from '@/components/ui';

export { T };

/** Kids World palette: warm background, deep unit colours that keep white text readable (≥ 4.5:1). */
export const kidColors = {
  bg: '#FFFBF0',
  sky: '#E0F2FE',
  gold: '#F59E0B',
  goldDark: '#B45309',
  goldLight: '#FEF3C7',
  locked: '#E5E7EB',
  lockedDark: '#C4C9D1',
  units: ['#157A4B', '#B45309', '#2E3A8C', '#6D28D9', '#BE185D', '#0F766E', '#8A4B08', '#4338CA'],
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
      <View style={{ alignItems: 'center' }} accessible accessibilityLabel="Shuka">
        <Shuka size={140} />
      </View>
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
          <Icon name="arrow-left" color={colors.muted} />
        </Pressable>
      ) : null}
      <T bold style={{ fontSize: size.lg, flex: 1 }} accessibilityRole="header">
        {title}
      </T>
      {right}
    </View>
  );
}

export function Avatar({ emoji, size: px = 56, bg = colors.primaryLight }: { emoji: string; size?: number; bg?: string }) {
  return (
    <View style={{ width: px, height: px, borderRadius: px / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Pic of={emoji} size={px * 0.64} />
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <T bold style={{ fontSize: size.lg, marginTop: 8 }} accessibilityRole="header">
      {children}
    </T>
  );
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <T style={[{ color: colors.muted, fontSize: size.sm }, style]}>{children}</T>;
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <T bold style={{ fontSize: size.xl }}>{value}</T>
      <T style={{ color: colors.muted, fontSize: size.xs, textAlign: 'center' }}>{label}</T>
    </View>
  );
}

/** A row of mutually exclusive choices (language, goal, kind). The selection also shows a check mark. */
export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
  minHeight = 48,
  columns,
}: {
  options: { value: V; label: string; sub?: string; icon?: string }[];
  value: V | null;
  onChange: (v: V) => void;
  minHeight?: number;
  /** Lay the options out in rows of this many (default: one row). */
  columns?: number;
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
              columns ? { flexBasis: `${Math.floor(100 / columns) - 4}%` } : null,
              on && { borderColor: colors.primary, backgroundColor: colors.primaryLight },
              pressed && { opacity: 0.8 },
            ]}>
            {o.icon ? <Pic of={o.icon} size={36} /> : null}
            <T bold style={{ color: on ? colors.primaryDark : colors.ink, textAlign: 'center' }}>
              {o.label}
            </T>
            {on ? (
              <View style={s.segCheck}>
                <Icon name="check" size={16} color={colors.primary} stroke={3} />
              </View>
            ) : null}
            {o.sub ? <T style={{ color: colors.muted, fontSize: size.xs, textAlign: 'center' }}>{o.sub}</T> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** A big kids button with a picture (≥ 64 px tall). */
export function KidButton({
  emoji,
  label,
  sub,
  onPress,
  color = colors.primary,
  textColor = colors.bg,
  style,
}: {
  emoji: string;
  label: string;
  sub?: string;
  onPress: () => void;
  color?: string;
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
        { backgroundColor: color, opacity: pressed ? 0.8 : 1 },
        style,
      ]}>
      <Pic of={emoji} size={44} />
      <View style={{ flexShrink: 1 }}>
        <T bold style={{ color: textColor, fontSize: size.lg }}>{label}</T>
        {sub ? <T style={{ color: textColor, fontSize: size.sm }}>{sub}</T> : null}
      </View>
    </Pressable>
  );
}

/** A plain row button with an optional leading icon (parent area lists). */
export function RowButton({
  label,
  onPress,
  icon,
  right,
  a11y,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  right?: ReactNode;
  a11y?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      onPress={onPress}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: colors.card }]}>
      {icon ? <Icon name={icon} color={colors.primary} /> : null}
      <T bold style={{ flex: 1 }}>{label}</T>
      {right ?? <Icon name="chevron-right" size={20} color={colors.muted} />}
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: 16, paddingBottom: 40, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  headerWrap: { borderBottomWidth: 1, borderColor: colors.line, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    minHeight: 56,
  },
  backBtn: { minWidth: KID_TARGET, minHeight: KID_TARGET, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 16, gap: 12, backgroundColor: colors.bg },
  stat: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 90,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    gap: 2,
  },
  segRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  seg: {
    flexGrow: 1,
    flexBasis: '22%',
    minWidth: 96,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  segCheck: { position: 'absolute', top: 6, right: 6 },
  kidBtn: {
    minHeight: 72,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
});
