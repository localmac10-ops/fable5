// First run (and "add a profile"): instruction language → who is learning →
//   me: name → reads Devanagari? (yes → main course; no → Akṣara, and
//   which script to show reading help in) → daily goal → Learn tab;
//   my child: name + animal avatar → Kids World.

import { Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Place, Shuka } from '@/components/art';
import { H, IconButton, MAX_W, Muted, OptionCard, Page, Segmented, Splash } from '@/components/screens/kit';
import { DAILY_GOAL_OPTIONS, fmt, sT } from '@/components/screens/strings';
import { Button, colors, font, IconText, Pic, radius, size } from '@/components/ui';
import { useApp } from '@/lib/progress/store';
import { HELP_SCRIPT_NAMES, HELP_SCRIPTS, type HelpScript, readingOf } from '@/lib/translit';
import type { Lang } from '@/lib/types';

type Step = 'lang' | 'who' | 'name' | 'reads' | 'help' | 'goal' | 'child';
const ADULT_STEPS: Step[] = ['lang', 'who', 'name', 'reads', 'help', 'goal'];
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
  const [help, setHelp] = useState<HelpScript>('iast');
  const [goal, setGoal] = useState<number>(20);
  const [avatar, setAvatar] = useState(KID_AVATARS[0]);
  const finishing = useRef(false);
  const t = sT(lang);

  // Reading help is only for those who do not read Devanagari yet.
  const steps = who === 'child' ? CHILD_STEPS : reads === false ? ADULT_STEPS : ADULT_STEPS.filter((x) => x !== 'help');
  const at = steps.indexOf(step);
  const trimmed = name.trim();
  const canExit = state.profiles.length > 0 || router.canGoBack();
  const ok = { lang: true, who: who !== null, name: !!trimmed, reads: reads !== null, help: true, goal: true, child: !!trimmed }[step];

  const back = () => {
    if (at > 0) setStep(steps[at - 1]);
    else if (router.canGoBack()) router.back();
  };
  const next = () => {
    if (!ok) return;
    if (at < steps.length - 1) return setStep(steps[at + 1]);
    finishing.current = true;
    if (step === 'child') {
      createProfile({ kind: 'kid', name: trimmed, avatar, lang });
      router.replace('/kids');
    } else {
      createProfile({ kind: 'adult', name: trimmed, lang, readsDevanagari: !!reads, romanize: !reads, helpScript: help, course: reads ? 'adult' : 'akshara', dailyGoalXp: goal });
      router.replace('/learn');
    }
  };

  // Wait for stored profiles: a profile created before they load would be replaced by them.
  if (!ready) return <Splash />;
  // First run only. Later profiles are added from the profile switcher, which a child can only
  // reach through the parent gate (a deep link here must not let a child make a grown-up profile).
  if (state.profiles.length > 0 && !finishing.current) return <Redirect href="/" />;

  const last = at === steps.length - 1 && who !== null;
  return (
    <Page
      edges={['top', 'left', 'right', 'bottom']}
      header={
        <View style={st.top}>
          {at > 0 || canExit ? <IconButton icon="arrow-left" label={t.back} onPress={back} /> : <View style={st.side} />}
          <View style={st.dots} accessible accessibilityLabel={fmt(t.obStep, { n: at + 1, m: steps.length })}>
            {steps.map((x, i) => (
              <View key={x} style={[st.dot, i <= at && st.dotOn]} />
            ))}
          </View>
          <View style={st.side} />
        </View>
      }
      footer={<Button label={last ? t.obStart : t.next} disabled={!ok} onPress={next} />}
      contentStyle={{ gap: 24 }}>
      {step === 'lang' ? (
        <>
          <Place id="varanasi" height={128} style={{ borderRadius: radius.lg }} />
          <Mascot text={t.obHello} sub={t.obHelloSub} />
          <View style={st.group}>
            <H size={size.lg}>{t.obLangTitle}</H>
            <View style={st.languages}>
              <OptionCard icon="A" title="English" sub="Explanations in English" selected={lang === 'en'} onPress={() => setLang('en')} style={st.language} />
              <OptionCard icon="अ" title="हिन्दी" sub="हिन्दी में समझाया जाएगा" selected={lang === 'hi'} onPress={() => setLang('hi')} style={st.language} />
            </View>
          </View>
        </>
      ) : null}

      {step === 'who' ? (
        <>
          <Mascot text={t.obWhoTitle} />
          <View style={st.group}>
            <OptionCard icon="🙋" title={t.obMe} sub={t.obMeSub} selected={who === 'me'} onPress={() => setWho('me')} />
            <OptionCard icon="🧒" title={t.obChild} sub={t.obChildSub} selected={who === 'child'} onPress={() => setWho('child')} />
          </View>
        </>
      ) : null}

      {step === 'name' ? (
        <>
          <Mascot text={t.obNameTitle} />
          <NameInput value={name} onChange={setName} placeholder={t.obNamePh} onSubmit={next} />
        </>
      ) : null}

      {step === 'reads' ? (
        <>
          <Mascot text={t.obReadsTitle} sub="नमस्ते · संस्कृतम्" />
          <View style={st.group}>
            <OptionCard icon="book-open-text" title={t.obReadsYes} sub={t.obReadsYesSub} selected={reads === true} onPress={() => setReads(true)} />
            <OptionCard icon="languages" title={t.obReadsNo} sub={t.obReadsNoSub} selected={reads === false} onPress={() => setReads(false)} />
          </View>
        </>
      ) : null}

      {step === 'help' ? (
        <>
          <Mascot text={t.obHelpTitle} sub={t.obHelpSub} />
          <Segmented<HelpScript>
            label={t.obHelpTitle}
            value={help}
            onChange={setHelp}
            options={HELP_SCRIPTS.map((x) => ({ value: x, label: HELP_SCRIPT_NAMES[x], sub: readingOf('नमस्ते', x) }))}
            columns={3}
          />
        </>
      ) : null}

      {step === 'goal' ? (
        <>
          <Mascot text={t.obGoalTitle} sub={t.obGoalSub} />
          <Segmented<number>
            label={t.obGoalTitle}
            value={goal}
            onChange={setGoal}
            options={DAILY_GOAL_OPTIONS.map((g) => ({ value: g, label: t.goalNames[g], sub: fmt(t.goalXp, { n: g }) }))}
            columns={2}
          />
          <View style={st.note}>
            <IconText icon="info" small>
              {t.earlyVersion}
            </IconText>
          </View>
        </>
      ) : null}

      {step === 'child' ? (
        <>
          <Mascot text={t.obChildNameTitle} sub={t.obChildNameSub} />
          <NameInput value={name} onChange={setName} placeholder={t.obChildNamePh} onSubmit={next} />
          <View style={st.group}>
            <H size={size.lg}>{t.obAvatarTitle}</H>
            <View style={st.avatars} accessibilityRole="radiogroup" accessibilityLabel={t.obAvatarTitle}>
              {KID_AVATARS.map((a) => (
                <AvatarButton key={a} emoji={a} selected={a === avatar} onPress={() => setAvatar(a)} />
              ))}
            </View>
          </View>
        </>
      ) : null}
    </Page>
  );
}

function Mascot({ text, sub }: { text: string; sub?: string }) {
  return (
    <View style={st.mascot}>
      <Shuka size={96} />
      <View style={st.speech}>
        <H size={size.lg}>{text}</H>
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
      <Pic of={emoji} size={44} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: MAX_W, alignSelf: 'center', paddingHorizontal: 8, paddingVertical: 4 },
  side: { width: 44, height: 44 },
  languages: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  /** Side by side when there is room. */
  language: { flexGrow: 1, flexBasis: 240 },
  group: { gap: 12 },
  note: { backgroundColor: colors.marigoldLight, borderRadius: radius.md, padding: 16 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 24, height: 8, borderRadius: radius.sm, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.primary },
  mascot: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  speech: { flex: 1, gap: 4, padding: 16, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  input: {
    minHeight: 56,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    fontSize: size.lg,
    fontFamily: font.regular,
    color: colors.ink,
    backgroundColor: colors.card,
    maxWidth: MAX_W,
  },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  avatar: { width: 64, height: 64, borderRadius: radius.full, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  avatarOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
});
