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
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, font, T } from '@/components/ui';

export const MAX_W = 560;

export const tone = {
  saffronDark: '#B45309',
  saffronText: '#92400E',
  lockedBg: '#E5E7EB',
  lockedEdge: '#C4C9D1',
  blue: '#2563EB',
  blueLight: '#DBEAFE',
};

/** A full screen with a centred, phone-width scrolling column. */
export function Page({
  children,
  header,
  scrollRef,
  edges = ['top', 'left', 'right'],
  contentStyle,
}: {
  children: ReactNode;
  header?: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView edges={edges} style={s.fill}>
      {header}
      <ScrollView ref={scrollRef} style={s.fill} contentContainerStyle={[s.content, contentStyle]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** A heading (announced as one by screen readers). */
export function H({ children, size = 22, style }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[{ fontFamily: font.bold, fontSize: size, color: colors.ink }, style]}>
      {children}
    </Text>
  );
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <T style={[{ color: colors.muted, fontSize: 15 }, style]}>{children}</T>;
}

/** A back button and a title, for pages pushed on top of the tabs. */
export function TopBar({ title, onBack, backLabel, right }: { title: string; onBack(): void; backLabel: string; right?: ReactNode }) {
  return (
    <View style={s.topBar}>
      <View style={s.topBarInner}>
        <IconButton icon="←" label={backLabel} onPress={onBack} />
        <H size={20} style={{ flex: 1 }}>
          {title}
        </H>
        {right}
      </View>
    </View>
  );
}

export function IconButton({ icon, label, onPress, size = 24 }: { icon: string; label: string; onPress(): void; size?: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.6 }]}>
      <T bold style={{ fontSize: size, color: colors.muted }}>
        {icon}
      </T>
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
  color = colors.green,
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
}: {
  icon?: string;
  title: string;
  sub?: string;
  selected?: boolean;
  onPress(): void;
  a11y?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? (sub ? `${title}. ${sub}` : title)}
      accessibilityState={{ selected: !!selected }}
      aria-pressed={selected === undefined ? undefined : selected}
      onPress={onPress}
      style={({ pressed }) => [s.option, selected && s.optionSelected, pressed && { borderBottomWidth: 2, marginTop: 2 }]}>
      {icon ? (
        <View style={[s.optionIcon, selected && { backgroundColor: colors.bg }]}>
          <T bold style={{ fontSize: 26 }}>
            {icon}
          </T>
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <T bold style={{ fontSize: 18, color: selected ? colors.greenDark : colors.ink }}>
          {title}
        </T>
        {sub ? <Muted>{sub}</Muted> : null}
      </View>
      {selected ? (
        <T bold style={{ fontSize: 20, color: colors.greenDark }}>
          ✓
        </T>
      ) : null}
    </Pressable>
  );
}

/** A row of mutually exclusive options (segmented control). */
export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: V; label: string; sub?: string }[];
  value: V;
  onChange(v: V): void;
  label: string;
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
            style={[s.segment, on && s.segmentOn]}>
            <T bold style={{ color: on ? colors.greenDark : colors.ink, fontSize: 15, textAlign: 'center' }}>
              {o.label}
            </T>
            {o.sub ? <T style={{ color: on ? colors.greenDark : colors.muted, fontSize: 12, textAlign: 'center' }}>{o.sub}</T> : null}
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
      <T style={{ fontSize: 22 }}>{icon}</T>
      <View style={{ flex: 1 }}>
        <T bold style={{ fontSize: 20 }}>
          {value}
        </T>
        <Muted style={{ fontSize: 13 }}>{label}</Muted>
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
      <T style={{ fontSize: 80 }}>🦜</T>
      <T bold style={{ fontSize: 28, color: colors.greenDark }}>
        Shuka · शुकः
      </T>
    </View>
  );
}

export const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, maxWidth: MAX_W, width: '100%', alignSelf: 'center', paddingBottom: 40 },
  topBar: { borderBottomWidth: 2, borderColor: colors.line, backgroundColor: colors.bg },
  topBarInner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6, maxWidth: MAX_W, width: '100%', alignSelf: 'center' },
  iconBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  card: { borderWidth: 2, borderColor: colors.line, borderRadius: 16, padding: 16, gap: 10, backgroundColor: colors.bg },
  bar: { width: '100%', backgroundColor: colors.line, overflow: 'hidden' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    minHeight: 64,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  optionSelected: { borderColor: colors.green, backgroundColor: colors.greenLight },
  optionIcon: { width: 52, height: 52, borderRadius: 14, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  segment: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 72,
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentOn: { borderColor: colors.green, backgroundColor: colors.greenLight },
  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.line,
  },
  overlay: { flex: 1, backgroundColor: 'rgba(17,24,39,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    maxWidth: MAX_W,
    width: '100%',
    alignSelf: 'center',
  },
});
