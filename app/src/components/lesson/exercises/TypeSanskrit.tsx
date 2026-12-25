import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, radius, size, T } from '@/components/ui';
import { detectScheme, type InputScheme, ROMAN_SCHEMES, SCHEME_NAMES, toDevanagari } from '@/lib/translit';

import { SanskritKeyboard } from '../SanskritKeyboard';
import { type ExerciseProps, Muted, Prompt, s as kit } from '../kit';

type Mode = 'deva' | 'roman';
type SchemeChoice = 'auto' | InputScheme;

// The learner's last choice, kept for the rest of the app session.
let lastMode: Mode | null = null;

/**
 * Type Sanskrit: on the on-screen Devanagari keyboard, or in Roman (IAST / ITRANS /
 * Harvard-Kyoto) with the system keyboard and a live Devanagari preview. Letters and syllables
 * are always typed in Devanagari (typing their Roman name would give the answer away).
 */
export function TypeSanskrit({ ex, lang, t, locked, onAnswer, onSubmit }: ExerciseProps<'type_sanskrit'>) {
  const item = ex.item;
  const single = item.type === 'letter' || item.type === 'syllable';
  const [mode, setMode] = useState<Mode>(single ? 'deva' : (lastMode ?? (lang === 'en' ? 'roman' : 'deva')));
  const [deva, setDeva] = useState('');
  const [roman, setRoman] = useState('');
  const [scheme, setScheme] = useState<SchemeChoice>('auto');

  const reading: InputScheme = scheme === 'auto' ? detectScheme(roman) : scheme;
  const preview = roman.trim() ? toDevanagari(roman, reading) : '';

  const send = (v: string) => onAnswer(v.trim() ? { type: 'text', value: v } : null);
  // Auto: the checker tries every scheme. A chosen scheme: check exactly what the preview shows.
  const sendRoman = (text: string, sc: SchemeChoice) => send(sc === 'auto' ? text : text.trim() ? toDevanagari(text, sc) : '');

  const switchTo = (m: Mode) => {
    if (m === mode || locked) return;
    lastMode = m;
    setMode(m);
    if (m === 'deva') {
      setDeva(preview);
      send(preview);
    } else {
      setRoman(deva);
      sendRoman(deva, scheme);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      {item.type === 'letter' || item.type === 'syllable' ? (
        <>
          <Prompt>{t.typeLetter}</Prompt>
          <T bold style={{ fontSize: size.xxl }}>{item.iast}</T>
          {item.type === 'letter' && !item[lang].includes(item.letter) && <Muted>{item[lang]}</Muted>}
        </>
      ) : (
        <>
          <Prompt>{t.typeSanskrit}</Prompt>
          <T style={{ fontSize: size.xl }}>{item[lang][0]}</T>
        </>
      )}

      {!single && (
        <View style={s.toggle} accessibilityRole="tablist">
          {(['deva', 'roman'] as Mode[]).map((m) => (
            <Pressable
              key={m}
              accessibilityRole="tab"
              aria-selected={mode === m}
              accessibilityLabel={m === 'deva' ? t.devaKeyboard : t.romanKeyboard}
              onPress={() => switchTo(m)}
              style={[s.toggleBtn, mode === m && s.toggleOn]}>
              <T bold style={{ color: mode === m ? colors.bg : colors.ink, fontSize: size.sm, textAlign: 'center' }}>
                {m === 'deva' ? t.devaKeyboard : t.romanKeyboard}
              </T>
            </Pressable>
          ))}
        </View>
      )}

      {mode === 'deva' ? (
        <>
          <View style={[kit.input, s.devaBox]} accessibilityLabel={`${t.answerArea}: ${deva}`} accessibilityLiveRegion="polite">
            <T sa style={{ fontSize: size.xl }}>
              {deva}
              <T style={{ color: colors.primary, fontSize: size.xl }}>|</T>
            </T>
          </View>
          {locked ? null : (
            <SanskritKeyboard
              value={deva}
              digits={/[०-९]/.test(ex.answer)}
              t={t}
              onChange={(v) => {
                setDeva(v);
                send(v);
              }}
            />
          )}
        </>
      ) : (
        <>
          <TextInput
            accessibilityLabel={t.typeHere}
            accessibilityHint={t.romanHelp}
            placeholder={t.typeHere}
            placeholderTextColor={colors.muted}
            value={roman}
            editable={!locked}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            autoComplete="off"
            returnKeyType="done"
            onChangeText={(v) => {
              setRoman(v);
              sendRoman(v, scheme);
            }}
            onSubmitEditing={onSubmit}
            style={kit.input}
          />
          <Muted style={{ fontSize: size.xs }}>{t.romanHelp}</Muted>
          {preview ? (
            <View style={s.preview} accessibilityLiveRegion="polite">
              <T sa style={{ fontSize: size.xl }}>{preview}</T>
            </View>
          ) : null}
          {roman.trim() && !locked ? <View style={s.schemes}>
            <Muted style={{ fontSize: size.xs }}>
              {t.scheme}: {SCHEME_NAMES[reading]}
            </Muted>
            {(['auto', ...ROMAN_SCHEMES] as SchemeChoice[]).map((sc) => (
              <Pressable
                key={sc}
                accessibilityRole="button"
                aria-selected={scheme === sc}
                accessibilityLabel={sc === 'auto' ? t.auto : SCHEME_NAMES[sc]}
                disabled={locked}
                onPress={() => {
                  setScheme(sc);
                  sendRoman(roman, sc);
                }}
                style={[s.chip, scheme === sc && s.chipOn]}>
                <T style={{ fontSize: size.xs, color: scheme === sc ? colors.primaryDark : colors.ink }}>
                  {sc === 'auto' ? t.auto : sc === 'hk' ? 'HK' : SCHEME_NAMES[sc]}
                </T>
              </Pressable>
            ))}
          </View> : null}
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  toggle: { flexDirection: 'row', gap: 8 },
  toggleBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  toggleOn: { backgroundColor: colors.primary, borderColor: colors.primaryDark },
  devaBox: { justifyContent: 'center', paddingVertical: 8 },
  preview: { backgroundColor: colors.primaryLight, borderRadius: radius.md, padding: 12 },
  schemes: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  chip: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
});
