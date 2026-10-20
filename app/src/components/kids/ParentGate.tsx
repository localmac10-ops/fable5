// The parent gate (PRD §8): blocks until a grown-up passes it. With a parent PIN set, it asks
// for the 4-digit PIN; otherwise a times-table question (beyond a young child) answered on a
// number pad. "Forgot the PIN?" falls back to a harder two-digit question. No alert/prompt:
// everything is in-page, so it works in the web preview too.

import { useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, colors } from '@/components/ui';
import { useApp } from '@/lib/progress/store';
import type { Lang } from '@/lib/types';

import { grownUpsUnlocked, unlockGrownUps } from './grownups';
import { Center, kidColors, Muted, T } from './kit';
import { appendDigit, gateQuestion, type GateQuestion } from './logic';
import { NumPad } from './NumPad';
import { kidsT } from './strings';

type Mode = 'pin' | 'question' | 'hard';

export type ParentGateProps = {
  lang: Lang;
  onPass: () => void;
  onCancel: () => void;
};

export function ParentGate({ lang, onPass, onCancel }: ParentGateProps) {
  const { state } = useApp();
  const t = kidsT(lang);
  const pin = state.parentPin;
  const [chosen, setChosen] = useState<Mode>(pin ? 'pin' : 'question');
  // The PIN may be cleared or set while the gate is open: fall back sensibly.
  const mode: Mode = pin ? chosen : chosen === 'pin' ? 'question' : chosen;
  const [q, setQ] = useState<GateQuestion>(() => gateQuestion(Math.random, mode === 'hard'));
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const pass = () => {
    unlockGrownUps();
    onPass();
  };

  const switchMode = (m: Mode) => {
    setChosen(m);
    setValue('');
    setError(null);
    if (m !== 'pin') setQ(gateQuestion(Math.random, m === 'hard'));
  };

  const onDigit = (d: string) => {
    setError(null);
    if (mode === 'pin') {
      const next = appendDigit(value, d, 4);
      if (next.length < 4) return setValue(next);
      if (next === pin) return pass();
      setValue('');
      setError(t.gateWrongPin);
      return;
    }
    setValue(appendDigit(value, d, 4));
  };

  const onSubmit = () => {
    if (!value) return;
    if (Number(value) === q.answer) return pass();
    setValue('');
    setError(t.gateWrongAnswer);
    setQ(gateQuestion(Math.random, mode === 'hard', q));
  };

  return (
    <Center bg={kidColors.bg}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <T style={{ fontSize: 48, lineHeight: 64 }} accessibilityElementsHidden importantForAccessibility="no">
          🔐
        </T>
        <T bold style={{ fontSize: 26, textAlign: 'center' }} accessibilityRole="header">
          {t.gateTitle}
        </T>
        <Muted style={{ textAlign: 'center', fontSize: 16 }}>{t.gateKid}</Muted>
      </View>

      {mode === 'pin' ? (
        <View style={{ alignItems: 'center', gap: 12 }}>
          <T bold style={{ fontSize: 18 }}>{t.gatePin}</T>
          <View style={s.dots} accessible accessibilityLabel={t.pinDots(value.length)}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={[s.dot, i < value.length && s.dotOn]} />
            ))}
          </View>
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 10 }}>
          <T bold style={{ fontSize: 18, textAlign: 'center' }}>{t.gateQuestion}</T>
          <T bold style={{ fontSize: 40 }} accessibilityLabel={`${q.a} × ${q.b}`}>
            {q.a} × {q.b} = ?
          </T>
          <View style={s.answer} accessible accessibilityLabel={t.answerBox(value)} accessibilityLiveRegion="polite">
            <T bold style={{ fontSize: 30, color: value ? colors.ink : colors.muted }}>{value || ' '}</T>
          </View>
        </View>
      )}

      <View style={{ minHeight: 24 }} accessibilityLiveRegion="polite">
        {error ? (
          <T bold style={{ color: colors.red, textAlign: 'center' }} accessibilityRole="alert">
            ✗ {error}
          </T>
        ) : null}
      </View>

      <NumPad
        t={t}
        onDigit={onDigit}
        onDelete={() => setValue((v) => v.slice(0, -1))}
        onSubmit={mode === 'pin' ? undefined : onSubmit}
        submitDisabled={!value}
      />

      {pin ? (
        <LinkButton
          label={mode === 'pin' ? t.gateForgot : t.gateUsePin}
          onPress={() => switchMode(mode === 'pin' ? 'hard' : 'pin')}
        />
      ) : null}

      <Button label={t.back} tone="plain" onPress={onCancel} style={{ alignSelf: 'stretch', minHeight: 56 }} />
    </Center>
  );
}

function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [{ minHeight: 48, justifyContent: 'center', alignSelf: 'center', paddingHorizontal: 12 }, pressed && { opacity: 0.6 }]}>
      <T bold style={{ color: colors.greenDark, textDecorationLine: 'underline' }}>{label}</T>
    </Pressable>
  );
}

/**
 * Renders `children` only once grown-up mode is unlocked (the gate was passed in the last few
 * minutes and Kids World has not been shown since); otherwise the gate. Re-checks every time
 * the screen regains focus, so "back" from Kids World lands on the gate again.
 */
export function GrownUpGate({
  lang,
  onCancel,
  required = true,
  children,
}: {
  lang: Lang;
  onCancel: () => void;
  required?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(() => grownUpsUnlocked());
  useFocusEffect(
    useCallback(() => {
      const ok = grownUpsUnlocked();
      if (ok) unlockGrownUps(); // keep the window open while a parent is using these screens
      setOpen(ok);
    }, []),
  );
  if (required && !open) return <ParentGate lang={lang} onPass={() => setOpen(true)} onCancel={onCancel} />;
  return <>{children}</>;
}

const s = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 18, paddingVertical: 8 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: colors.ink },
  dotOn: { backgroundColor: colors.ink },
  answer: {
    minWidth: 140,
    minHeight: 60,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
});
