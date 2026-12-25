// Adding profiles (a child: name + avatar + language; a grown-up: name → language → reads
// Devanagari? → daily goal), and editing any profile from the parent area.

import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button, colors, font, Pic, radius, size } from '@/components/ui';
import { LANG_NOTES, LANG_OPTIONS } from '@/lib/langs';
import { DAILY_GOALS } from '@/lib/progress/profiles';
import { useApp, type NewProfile } from '@/lib/progress/store';
import type { Profile } from '@/lib/progress/model';
import type { Lang } from '@/lib/types';

import { Muted, Segmented, T } from './kit';
import { kidsT } from './strings';

export const KID_AVATARS = ['🐘', '🦁', '🐯', '🐼', '🐵', '🦊', '🐰', '🐸', '🦄', '🐢', '🐬', '🦋', '🐨', '🐧', '🦉', '🐞'];

const NAME_MAX = 24;

/** Profile admin for the parent area: edits never change which profile is active. */
export function useProfileAdmin() {
  const app = useApp();
  return {
    /** Patch any profile; the active profile stays active. */
    updateProfileById: (id: string, patch: Partial<Profile>) => app.updateProfileById(id, patch),
    /** Create a profile without changing the active one (unless there was none). */
    addProfileKeepActive: (input: NewProfile): string => app.createProfile(input, { activate: false }),
  };
}

export function goalOptions(lang: Lang) {
  const t = kidsT(lang);
  return DAILY_GOALS.map((g) => ({ value: g as number, label: t.goalName[g] ?? String(g), sub: t.xp(g) }));
}

function NameInput({ value, onChange, label, onSubmit }: { value: string; onChange: (v: string) => void; label: string; onSubmit?: () => void }) {
  return (
    <View style={{ gap: 8 }}>
      <T bold>{label}</T>
      <TextInput
        value={value}
        onChangeText={(v) => onChange(v.slice(0, NAME_MAX))}
        accessibilityLabel={label}
        maxLength={NAME_MAX}
        autoCorrect={false}
        autoComplete="off"
        autoCapitalize="words"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        style={s.input}
      />
    </View>
  );
}

/** Name, animal avatar and instruction language. Only a first name or nickname is asked (PRD §8). */
export function AddChildForm({
  lang,
  onCreate,
  onCancel,
}: {
  lang: Lang;
  onCreate: (input: NewProfile) => void;
  onCancel: () => void;
}) {
  const t = kidsT(lang);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(KID_AVATARS[0]);
  const [childLang, setChildLang] = useState<Lang>(lang);
  const ok = name.trim().length > 0;
  const submit = () => {
    if (ok) onCreate({ name: name.trim(), kind: 'kid', lang: childLang, avatar, romanize: false });
  };
  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 4 }}>
        <NameInput value={name} onChange={setName} label={t.childName} />
        <Muted style={{ fontSize: size.sm }}>{t.childNameHint}</Muted>
      </View>
      <View style={{ gap: 8 }}>
        <T bold>{t.avatar}</T>
        <View style={s.avatars} accessibilityRole="radiogroup">
          {KID_AVATARS.map((a) => {
            const on = a === avatar;
            return (
              <Pressable
                key={a}
                accessibilityRole="radio"
                accessibilityLabel={t.avatarLabel(a)}
                accessibilityState={{ checked: on, selected: on }}
                aria-checked={on}
                onPress={() => setAvatar(a)}
                style={({ pressed }) => [s.avatar, on && s.avatarOn, pressed && { opacity: 0.7 }]}>
                <Pic of={a} size={36} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <T bold>{t.instructionLang}</T>
        <Segmented columns={2} options={LANG_OPTIONS} value={childLang} onChange={setChildLang} />
        {LANG_NOTES[childLang] ? <Muted style={{ fontSize: size.sm }}>{LANG_NOTES[childLang]}</Muted> : null}
      </View>
      <Button label={t.create} onPress={submit} disabled={!ok} />
      <Button label={t.cancel} tone="plain" onPress={onCancel} />
    </View>
  );
}

/** A grown-up's profile, one question per step: name → language → reads Devanagari? → goal. */
export function AddAdultFlow({
  lang,
  onCreate,
  onCancel,
}: {
  lang: Lang;
  onCreate: (input: NewProfile) => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [adultLang, setAdultLang] = useState<Lang>(lang);
  const [reads, setReads] = useState<boolean | null>(null);
  const [goal, setGoal] = useState<number>(20);
  // The flow speaks the language being chosen as soon as it is chosen.
  const t = kidsT(step >= 1 ? adultLang : lang);
  const STEPS = 4;
  const canNext = step === 0 ? name.trim().length > 0 : step === 2 ? reads !== null : true;
  const next = () => {
    if (!canNext) return;
    if (step < STEPS - 1) return setStep(step + 1);
    onCreate({ name: name.trim(), kind: 'adult', lang: adultLang, readsDevanagari: !!reads, dailyGoalXp: goal });
  };
  const back = () => (step === 0 ? onCancel() : setStep(step - 1));

  return (
    <View style={{ gap: 16 }}>
      <Muted>{t.step(step + 1, STEPS)}</Muted>
      {step === 0 ? <NameInput value={name} onChange={setName} label={t.yourName} onSubmit={next} /> : null}
      {step === 1 ? (
        <View style={{ gap: 8 }}>
          <T bold style={{ fontSize: size.lg }}>{t.langQuestion}</T>
          <Segmented columns={2} options={LANG_OPTIONS} value={adultLang} onChange={setAdultLang} minHeight={56} />
          {LANG_NOTES[adultLang] ? <Muted style={{ fontSize: size.sm }}>{LANG_NOTES[adultLang]}</Muted> : null}
        </View>
      ) : null}
      {step === 2 ? (
        <View style={{ gap: 8 }}>
          <T bold style={{ fontSize: size.lg }}>{t.readsQuestion}</T>
          <Segmented
            options={[
              { value: 'yes', label: t.yes, sub: 'अ आ इ' },
              { value: 'no', label: t.notYet },
            ]}
            value={reads === null ? null : reads ? 'yes' : 'no'}
            onChange={(v) => setReads(v === 'yes')}
            minHeight={56}
          />
        </View>
      ) : null}
      {step === 3 ? (
        <View style={{ gap: 8 }}>
          <T bold style={{ fontSize: size.lg }}>{t.goalQuestion}</T>
          <Segmented options={goalOptions(adultLang)} value={goal} onChange={setGoal} minHeight={64} />
        </View>
      ) : null}
      <Button label={step < STEPS - 1 ? t.next : t.startLearning} onPress={next} disabled={!canNext} />
      <Button label={step === 0 ? t.cancel : t.back} tone="plain" onPress={back} />
    </View>
  );
}

const s = StyleSheet.create({
  input: {
    minHeight: 52,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 16,
    fontSize: size.lg,
    fontFamily: font.regular,
    color: colors.ink,
    backgroundColor: colors.bg,
  },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  avatarOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
});
