// Set, change or turn off the 4-digit parent PIN (entered twice; turning it off asks first).

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { backOr, homeFor } from '@/components/kids/content';
import { Card, Muted, Page, Splash, T, TopBar } from '@/components/kids/kit';
import { appendDigit } from '@/components/kids/logic';
import { NumPad } from '@/components/kids/NumPad';
import { GrownUpGate } from '@/components/kids/ParentGate';
import { kidsT } from '@/components/kids/strings';
import { Button, colors, IconText, radius, size } from '@/components/ui';
import { useApp } from '@/lib/progress/store';

export default function ParentPin() {
  const { ready, profile } = useApp();
  if (!ready) return <Splash />;
  return (
    <GrownUpGate lang={profile?.lang ?? 'en'} onCancel={() => backOr(homeFor(profile))}>
      <PinScreen />
    </GrownUpGate>
  );
}

type Step = 'view' | 'choose' | 'again' | 'clear';

function PinScreen() {
  const { state, profile, setParentPin } = useApp();
  const t = kidsT(profile?.lang ?? 'en');
  const [step, setStep] = useState<Step>('view');
  const [first, setFirst] = useState('');
  const [value, setValue] = useState('');
  const [note, setNote] = useState<{ text: string; ok: boolean } | null>(null);
  const pin = state.parentPin;

  const begin = () => {
    setStep('choose');
    setFirst('');
    setValue('');
    setNote(null);
  };

  const onDigit = (d: string) => {
    const next = appendDigit(value, d, 4);
    if (next.length < 4) return setValue(next);
    if (step === 'choose') {
      setFirst(next);
      setValue('');
      setNote(null);
      setStep('again');
      return;
    }
    if (next === first) {
      setParentPin(next);
      setStep('view');
      setValue('');
      setNote({ text: t.pinSaved, ok: true });
    } else {
      setStep('choose');
      setFirst('');
      setValue('');
      setNote({ text: t.pinMismatch, ok: false });
    }
  };

  const entering = step === 'choose' || step === 'again';

  return (
    <Page header={<TopBar title={t.pinTitle} backLabel={t.back} onBack={() => backOr('/parent')} />}>
      {note ? (
        <T bold style={{ color: note.ok ? colors.leafDark : colors.red }} accessibilityRole="alert">
          {note.text}
        </T>
      ) : null}

      {step === 'view' ? (
        <Card>
          <IconText icon={pin ? 'lock' : 'calculator'}>{pin ? t.pinOn : t.pinOff}</IconText>
          <Button label={pin ? t.pinChange : t.pinSet} onPress={begin} />
          {pin ? <Button label={t.pinClear} tone="plain" onPress={() => setStep('clear')} /> : null}
          {pin ? <Muted style={{ fontSize: size.sm }}>{t.pinNote}</Muted> : null}
        </Card>
      ) : null}

      {step === 'clear' ? (
        <Card style={{ borderColor: colors.marigold, backgroundColor: colors.marigoldLight }}>
          <T bold>{t.pinClearConfirm}</T>
          <View style={s.row}>
            <Button label={t.cancel} tone="plain" onPress={() => setStep('view')} style={{ flex: 1 }} />
            <Button
              label={t.pinClear}
              tone="red"
              onPress={() => {
                setParentPin(null);
                setStep('view');
                setNote({ text: t.pinCleared, ok: true });
              }}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ) : null}

      {entering ? (
        <View style={{ gap: 16 }}>
          <T bold style={{ fontSize: size.lg, textAlign: 'center' }} accessibilityRole="header">
            {step === 'choose' ? t.pinChoose : t.pinAgain}
          </T>
          <View style={s.dots} accessible accessibilityLabel={t.pinDots(value.length)}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={[s.dot, i < value.length && s.dotOn]} />
            ))}
          </View>
          <NumPad t={t} onDigit={onDigit} onDelete={() => setValue((v) => v.slice(0, -1))} />
          <Button
            label={t.cancel}
            tone="plain"
            onPress={() => {
              setStep('view');
              setValue('');
              setNote(null);
            }}
          />
        </View>
      ) : null}
    </Page>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  dots: { flexDirection: 'row', gap: 16, justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 22, height: 22, borderRadius: radius.md, borderWidth: 3, borderColor: colors.ink },
  dotOn: { backgroundColor: colors.ink },
});
