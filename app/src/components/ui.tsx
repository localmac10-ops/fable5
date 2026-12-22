// The smallest building blocks: text, icons, pictures, buttons and pills.

import { memo, type ReactNode } from 'react';
import { Pressable, type StyleProp, StyleSheet, Text, type TextProps, type TextStyle, View, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { ICONS } from './art/icons';
import { PICTURES } from './art/pictures';
import { SHUKA_HEAD } from './art/shuka';
import { colors, font, leading, radius, size } from './theme';

export { colors, font, leading, radius, size, width } from './theme';

/** Text in the app font. `sa`: Sanskrit on show, in the face drawn for it. The line height follows the size. */
export function T({ bold, sa, style, children, ...rest }: TextProps & { bold?: boolean; sa?: boolean }) {
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  const fontSize = flat?.fontSize ?? size.md;
  return (
    <Text
      {...rest}
      style={[{ fontFamily: sa ? font.sanskrit : bold ? font.bold : font.regular, color: colors.ink, fontSize, lineHeight: leading(fontSize) }, style]}>
      {children}
    </Text>
  );
}

export type IconName = keyof typeof ICONS;

/** A line icon for controls and states. Decorative: the control around it carries the name. */
export const Icon = memo(function Icon({ name, size: px = 24, color = colors.ink, stroke = 2 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const body = ICONS[name].replaceAll('currentColor', color).replaceAll('stroke-width="2"', `stroke-width="${stroke}"`);
  return <SvgXml xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`} width={px} height={px} aria-hidden />;
});

/** A picture for an emoji used in content, badges, stickers or avatars: the same drawing on every device. */
export const Pic = memo(function Pic({ of, size: px = 32, faded }: { of: string; size?: number; faded?: boolean }) {
  const parts = splitPictures(of);
  if (parts.length === 0) return <T style={{ fontSize: px * 0.75, lineHeight: px }}>{of}</T>;
  return (
    <View style={{ flexDirection: 'row', opacity: faded ? 0.35 : 1 }} aria-hidden>
      {parts.map((xml, i) => (
        // Two or three pictures (e.g. "two boys") share the space of one, slightly overlapped.
        <View key={i} style={{ marginLeft: i ? -px * 0.12 : 0 }}>
          <SvgXml xml={xml} width={parts.length > 1 ? px * 0.72 : px} height={parts.length > 1 ? px * 0.72 : px} />
        </View>
      ))}
    </View>
  );
});

const pictureCache = new Map<string, string[]>();

/** The SVGs of a string of emoji, longest match first; empty when any part has no picture. */
export function splitPictures(emoji: string): string[] {
  const cached = pictureCache.get(emoji);
  if (cached) return cached;
  const out: string[] = [];
  let rest = emoji.replace(/\uFE0F/g, '');
  while (rest) {
    if (rest.startsWith('🦜')) {
      out.push(SHUKA_HEAD);
      rest = rest.slice('🦜'.length);
      continue;
    }
    let key = '';
    for (let n = Math.min(rest.length, 8); n > 0 && !key; n--) if (PICTURES[rest.slice(0, n)]) key = rest.slice(0, n);
    if (!key) {
      out.length = 0;
      break;
    }
    out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${PICTURES[key]}</svg>`);
    rest = rest.slice(key.length);
  }
  pictureCache.set(emoji, out);
  return out;
}

/** An icon by name, a picture by emoji, or a letter: whichever `of` is. For lists that mix them. */
export function Mark({ of, size: px = 24, color = colors.ink }: { of: string; size?: number; color?: string }) {
  if (of in ICONS) return <Icon name={of as IconName} size={px} color={color} />;
  if (splitPictures(of).length > 0) return <Pic of={of} size={px} />;
  return (
    <T sa style={{ fontSize: px, lineHeight: px * 1.3, color }} aria-hidden>
      {of}
    </T>
  );
}

export type ButtonTone = 'primary' | 'red' | 'leaf' | 'plain';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: ButtonTone;
  /** Before the label, or after it with `iconAfter`. */
  icon?: IconName;
  iconAfter?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Screen-reader name; defaults to the label. */
  accessibilityLabel?: string;
};

const BUTTON: Record<ButtonTone, { bg: string; pressed: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, pressed: colors.primaryDark, fg: colors.onPrimary, border: colors.primary },
  red: { bg: colors.red, pressed: colors.redDark, fg: colors.onPrimary, border: colors.red },
  leaf: { bg: colors.leaf, pressed: colors.leafDark, fg: colors.onPrimary, border: colors.leaf },
  plain: { bg: colors.bg, pressed: colors.primaryLight, fg: colors.primary, border: colors.lineDark },
};

export function Button({ label, onPress, disabled, tone = 'primary', icon, iconAfter, style, accessibilityLabel }: ButtonProps) {
  const c = BUTTON[tone];
  const fg = disabled ? colors.muted : c.fg;
  const mark = icon ? <Icon name={icon} size={20} color={fg} /> : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        disabled ? { backgroundColor: colors.line, borderColor: colors.line } : { backgroundColor: pressed ? c.pressed : c.bg, borderColor: c.border },
        style,
      ]}>
      {iconAfter ? null : mark}
      <T bold style={{ color: fg, textAlign: 'center', flexShrink: 1 }}>
        {label}
      </T>
      {iconAfter ? mark : null}
    </Pressable>
  );
}

export function Pill({ label, icon, color = colors.primary, bg = colors.primaryLight }: { label: string; icon?: IconName; color?: string; bg?: string }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      {icon ? <Icon name={icon} size={14} color={color} stroke={3} /> : null}
      <T bold style={{ color, fontSize: size.xs }}>
        {label}
      </T>
    </View>
  );
}

/** An icon and a line of text side by side (states, notes, list points). */
export function IconText({ icon, children, color = colors.ink, bold, small }: { icon: IconName; children: ReactNode; color?: string; bold?: boolean; small?: boolean }) {
  const fontSize = small ? size.sm : size.md;
  return (
    <View style={s.iconText}>
      <View style={{ height: leading(fontSize), justifyContent: 'center' }}>
        <Icon name={icon} size={small ? 16 : 20} color={color} />
      </View>
      <T bold={bold} style={{ color, fontSize, flexShrink: 1 }}>
        {children}
      </T>
    </View>
  );
}

const s = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 4, alignSelf: 'flex-start' },
  iconText: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
});
