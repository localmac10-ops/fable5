// First run (and "add a profile"): instruction language → who is learning →
//   me: name → reads Devanagari? (no → Akṣara, yes → adult course) → daily goal → Learn tab;
//   my child: name + animal avatar → Kids World.

import { Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { H, IconButton, MAX_W, Muted, OptionCard, Page, Splash } from '@/components/screens/kit';
import { DAILY_GOAL_OPTIONS, fmt, sT } from '@/components/screens/strings';
import { Button, colors, font, T } from '@/components/ui';
import { useApp } from '@/lib/progress/store';
import type { Lang } from '@/lib/types';

type Step = 'lang' | 'who' | 'name' | 'reads' | 'goal' | 'child';
const ADULT_STEPS: Step[] = ['lang', 'who', 'name', 'reads', 'goal'];
const CHILD_STEPS: Step[] = ['lang', 'who', 'child'];
const KID_AVATARS = ['🐘', '🦁', '🐯', '🐼', '🐰', '🐵', '🦊', '🐢', '🐬', '🦋', '🐥', '🐨'];
const MAX_NAME = 30;

export default function Onboarding() {
  const { ready, state, createProfile } = useApp();
  const [lang, setLang] = useState<Lang>('en');
  const [who, setWho] = useState<'me' | 'child' | null>(null);
  const [step, setStep] = useState<Step>('lang');
  const [name, setName] = useState('');
  const [reads, setReads] = useState<boolean | null>(null);
  const [goal, setGoal] = useState<number>(20);
  const [avatar, setAvatar] = useState(KID_AVATARS[0]);
  const [nameError, setNameError] = useState(false);
  const finishing = useRef(false);
  const t = sT(lang);

  const steps = who === 'child' ? CHILD_STEPS : ADULT_STEPS;
  const at = steps.indexOf(step);
  const trimmed = name.trim();

  const back = () => {
    setNameError(false);
    if (at > 0) setStep(steps[at - 1]);
    else if (router.canGoBack()) router.back();
  };
  const canExit = state.profiles.length > 0 || router.canGoBack();

  const finishAdult = (g: number) => {
    finishing.current = true;
    createProfile({ kind: 'adult', name: trimmed, lang, readsDevanagari: !!reads, course: reads ? 'adult' : 'akshara', dailyGoalXp: g });
    router.replace('/learn');
  };
  const finishChild = () => {
    if (!trimmed) return setNameError(true);
    finishing.current = true;
    createProfile({ kind: 'kid', name: trimmed, avatar, lang });
    router.replace('/kids');
  };
  const submitName = () => {
    if (!trimmed) return setNameError(true);
    setNameError(false);
    setStep('reads');
  };

  // Wait for stored profiles: a profile created before they load would be replaced by them.
  if (!ready) return <Splash />;
  // First run only. Later profiles are added from the profile switcher, which a child can only
  // reach through the parent gate (a deep link here must not let a child make a grown-up profile).
  if (state.profiles.length > 0 && !finishing.current) return <Redirect href="/" />;

  return (
    <Page edges={['top', 'left', 'right', 'bottom']}>
      <View style={st.top}>
        {at > 0 || canExit ? <IconButton icon="←" label={t.back} onPress={back} /> : <View style={{ width: 44 }} />}
        <View style={st.dots} accessible accessibilityLabel={fmt(t.obStep, { n: at + 1, m: steps.length })}>
          {steps.map((x, i) => (
            <View key={x} style={[st.dot, i <= at && st.dotOn]} />
          ))}
        </View>
        <View style={{ width: 44 }} />
      </View>

      {step === 'lang' ? (
        <>
          <Mascot text={t.obHello} sub={t.obHelloSub} />
          <H>{t.obLangTitle}</H>
          <OptionCard icon="Aa" title="English" sub="Explanations in English" selected={lang === 'en'} onPress={() => setLang('en')} />
          <OptionCard icon="अ" title="हिन्दी" sub="हिंदी में समझाया जाएगा" selected={lang === 'hi'} onPress={() => setLang('hi')} />
          <Button label={t.next} onPress={() => setStep('who')} />
        </>
      ) : null}

      {step === 'who' ? (
        <>
          <Mascot text={t.obWhoTitle} />
          <OptionCard
            icon="🙋"
            title={t.obMe}
            sub={t.obMeSub}
            selected={who === 'me'}
            onPress={() => {
              setWho('me');
              setStep('name');
            }}
          />
          <OptionCard
            icon="🧒"
            title={t.obChild}
            sub={t.obChildSub}
            selected={who === 'child'}
            onPress={() => {
              setWho('child');
              setStep('child');
            }}
          />
        </>
      ) : null}

      {step === 'name' ? (
        <>
          <Mascot text={t.obNameTitle} />
          <NameInput value={name} onChange={setName} placeholder={t.obNamePh} onSubmit={submitName} />
          {nameError ? <T style={{ color: colors.red }}>{t.obNameNeeded}</T> : null}
          <Button label={t.next} disabled={!trimmed} onPress={submitName} />
        </>
      ) : null}

      {step === 'reads' ? (
        <>
          <Mascot text={t.obReadsTitle} sub="नमस्ते · संस्कृतम्" />
          <OptionCard
            icon="✅"
            title={t.obReadsYes}
            sub={t.obReadsYesSub}
            selected={reads === true}
            onPress={() => {
              setReads(true);
              setStep('goal');
            }}
          />
          <OptionCard
            icon="✍️"
            title={t.obReadsNo}
            sub={t.obReadsNoSub}
            selected={reads === false}
            onPress={() => {
              setReads(false);
              setStep('goal');
            }}
          />
        </>
      ) : null}

      {step === 'goal' ? (
        <>
          <Mascot text={t.obGoalTitle} sub={t.obGoalSub} />
          {DAILY_GOAL_OPTIONS.map((g) => (
            <OptionCard key={g} title={t.goalNames[g]} sub={fmt(t.goalXp, { n: g })} selected={goal === g} onPress={() => setGoal(g)} />
          ))}
          <Button label={t.obStart} onPress={() => finishAdult(goal)} />
        </>
      ) : null}

      {step === 'child' ? (
        <>
          <Mascot text={t.obChildNameTitle} sub={t.obChildNameSub} />
          <NameInput value={name} onChange={setName} placeholder={t.obChildNamePh} onSubmit={finishChild} />
          {nameError ? <T style={{ color: colors.red }}>{t.obNameNeeded}</T> : null}
          <H size={20}>{t.obAvatarTitle}</H>
          <View style={st.avatars} accessibilityRole="radiogroup" accessibilityLabel={t.obAvatarTitle}>
            {KID_AVATARS.map((a) => (
              <AvatarButton key={a} emoji={a} selected={a === avatar} onPress={() => setAvatar(a)} />
            ))}
          </View>
          <Button label={t.obStart} disabled={!trimmed} onPress={finishChild} />
        </>
      ) : null}
    </Page>
  );
}

function Mascot({ text, sub }: { text: string; sub?: string }) {
  return (
    <View style={st.mascot}>
      <T style={{ fontSize: 64 }}>🦜</T>
      <View style={st.speech}>
        <H size={20}>{text}</H>
        {sub ? <Muted>{sub}</Muted> : null}
      </View>
    </View>
  );
}

function NameInput({ value, onChange, placeholder, onSubmit }: { value: string; onChange(v: string): void; placeholder: string; onSubmit(): void }) {
  return (
    <TextInput
      value={value}
      onChangeText={(v) => onChange(v.slice(0, MAX_NAME))}
      placeholder={placeholder}
      accessibilityLabel={placeholder}
      autoFocus
      autoCapitalize="words"
      autoComplete="given-name"
      maxLength={MAX_NAME}
      returnKeyType="next"
      onSubmitEditing={onSubmit}
      placeholderTextColor={colors.muted}
      style={st.input}
    />
  );
}

function AvatarButton({ emoji, selected, onPress }: { emoji: string; selected: boolean; onPress(): void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={emoji}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [st.avatar, selected && st.avatarOn, pressed && { opacity: 0.7 }]}>
      <T style={{ fontSize: 36 }}>{emoji}</T>
    </Pressable>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 28, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.green },
  mascot: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  speech: { flex: 1, gap: 4, padding: 14, borderRadius: 16, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.card },
  input: {
    minHeight: 56,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 20,
    fontFamily: font.regular,
    color: colors.ink,
    backgroundColor: colors.card,
    maxWidth: MAX_W,
  },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  avatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  avatarOn: { borderColor: colors.green, backgroundColor: colors.greenLight },
});
