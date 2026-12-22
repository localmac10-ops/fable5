// Building blocks for the learner screens: a phone-width page, headings, cards, a progress bar,
// a bottom sheet (drawn in the page: alert/confirm do not work in the web preview), and choices.

import type { ReactNode, Ref } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Shuka } from '@/components/art';
import { colors, font, Icon, type IconName, leading, Mark, radius, size, T, width } from '@/components/ui';

export const MAX_W = width.column;

/** A full screen with a centred, phone-width scrolling column. */
export function Page({
  children,
  header,
  footer,
  scrollRef,
  onScroll,
  tab,
  contentStyle,
}: {
  children: ReactNode;
  header?: ReactNode;
  /** Stays at the bottom of the screen (the page's main button). */
  footer?: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
  /** The scroll offset, at most ten times a second. */
  onScroll?(y: number): void;
  /** A page inside the tabs: the tab bar already keeps clear of the phone's own bar. */
  tab?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView edges={tab ? ['top', 'left', 'right'] : undefined} style={s.fill}>
      {header}
      <ScrollView
        ref={scrollRef}
        onScroll={onScroll && ((e) => onScroll(e.nativeEvent.contentOffset.y))}
        scrollEventThrottle={100}
        style={s.fill}
        contentContainerStyle={[s.content, contentStyle]}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

/** A heading (announced as one by screen readers). */
export function H({ children, size: fontSize = size.xl, style }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[{ fontFamily: font.bold, fontSize, lineHeight: leading(fontSize), color: colors.ink }, style]}>
      {children}
    </Text>
  );
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <T style={[{ color: colors.muted, fontSize: size.sm }, style]}>{children}</T>;
}

/** A back button and a title, for pages pushed on top of the tabs. */
export function TopBar({ title, onBack, backLabel, right }: { title: string; onBack(): void; backLabel: string; right?: ReactNode }) {
  return (
    <View style={s.topBar}>
      <View style={s.topBarInner}>
        <IconButton icon="arrow-left" label={backLabel} onPress={onBack} />
        <H size={size.lg} style={{ flex: 1 }}>
          {title}
        </H>
        {right}
      </View>
    </View>
  );
}

export function IconButton({ icon, label, onPress, color = colors.muted }: { icon: IconName; label: string; onPress(): void; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} color={color} />
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

/** A labelled horizontal progress bar. */
export function ProgressBar({
  value,
  max,
  label,
  color = colors.leaf,
  height = 12,
}: {
  value: number;
  max: number;
  label: string;
  color?: string;
  height?: number;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((100 * value) / max))) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      style={[s.bar, { height, borderRadius: height / 2 }]}>
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: height / 2 }} />
    </View>
  );
}

/** A big selectable card: icon, title and a line of explanation. */
export function OptionCard({
  icon,
  title,
  sub,
  selected,
  onPress,
  a11y,
  style,
}: {
  icon?: string;
  title: string;
  sub?: string;
  selected?: boolean;
  onPress(): void;
  a11y?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? (sub ? `${title}. ${sub}` : title)}
      accessibilityState={{ selected: !!selected }}
      aria-selected={!!selected}
      aria-pressed={selected === undefined ? undefined : selected}
      onPress={onPress}
      style={({ pressed }) => [s.option, (selected || pressed) && s.optionSelected, style]}>
      {icon ? (
        <View style={[s.optionIcon, selected && { backgroundColor: colors.bg }]}>
          <Mark of={icon} size={28} color={colors.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <T bold style={{ fontSize: size.lg, color: selected ? colors.primaryDark : colors.ink }}>
          {title}
        </T>
        {sub ? <Muted>{sub}</Muted> : null}
      </View>
      {selected ? <Icon name="check" color={colors.primary} stroke={3} /> : null}
    </Pressable>
  );
}

/** A row of mutually exclusive options (segmented control). */
export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
  label,
  columns,
}: {
  options: { value: V; label: string; sub?: string }[];
  value: V;
  onChange(v: V): void;
  label: string;
  /** Lay the options out in rows of this many (default: one row). */
  columns?: number;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={s.segments}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityLabel={o.sub ? `${o.label}, ${o.sub}` : o.label}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            onPress={() => onChange(o.value)}
            style={[s.segment, columns ? { flexBasis: `${Math.floor(100 / columns) - 4}%` } : null, on && s.segmentOn]}>
            <T bold style={{ color: on ? colors.primaryDark : colors.ink, fontSize: size.sm, textAlign: 'center' }}>
              {o.label}
            </T>
            {o.sub ? <T style={{ color: on ? colors.primaryDark : colors.muted, fontSize: size.xs, textAlign: 'center' }}>{o.sub}</T> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** A small round stat: icon, value and label. */
export function Stat({ icon, value, label }: { icon: string; value: string | number; label: string }) {
  return (
    <View style={s.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Mark of={icon} size={28} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <T bold style={{ fontSize: size.lg }}>
          {value}
        </T>
        <Muted style={{ fontSize: size.xs }}>{label}</Muted>
      </View>
    </View>
  );
}

/** A bottom sheet over everything, with a dimmed backdrop that closes it. */
export function Sheet({
  visible,
  onClose,
  closeLabel,
  children,
}: {
  visible: boolean;
  onClose(): void;
  closeLabel: string;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.overlay}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} />
        <SafeAreaView edges={['bottom']} style={s.sheet} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }} style={{ maxHeight: '100%' }}>
            {children}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/** Shown while stored progress loads. */
export function Splash() {
  return (
    <View style={[s.fill, { alignItems: 'center', justifyContent: 'center', gap: 8 }]} accessibilityLabel="Shuka" accessible>
      <Shuka size={140} />
      <T bold style={{ fontSize: size.xl, color: colors.primaryDark }}>
        Shuka · शुकः
      </T>
    </View>
  );
}

export const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, maxWidth: MAX_W, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  footer: { padding: 16, gap: 12, maxWidth: MAX_W, width: '100%', alignSelf: 'center' },
  topBar: { borderBottomWidth: 1, borderColor: colors.line, backgroundColor: colors.bg },
  topBarInner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 8, maxWidth: MAX_W, width: '100%', alignSelf: 'center' },
  iconBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 16, gap: 12, backgroundColor: colors.bg },
  bar: { width: '100%', backgroundColor: colors.line, overflow: 'hidden' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    minHeight: 64,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  optionIcon: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  segment: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 72,
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: '85%',
    maxWidth: MAX_W,
    width: '100%',
    alignSelf: 'center',
  },
});
