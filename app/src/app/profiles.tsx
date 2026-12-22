// Profile switcher: everyone on this device, switch (child → Kids World, grown-up → the learner
// app) or add a profile. While a child's profile is active the whole screen is behind the
// parent gate, so a child cannot switch into a grown-up's profile.

import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { backOr, homeFor, resetTo } from '@/components/kids/content';
import { Avatar, Muted, Page, RowButton, Segmented, Splash, T, TopBar } from '@/components/kids/kit';
import { GrownUpGate } from '@/components/kids/ParentGate';
import { AddAdultFlow, AddChildForm } from '@/components/kids/ProfileForms';
import { kidsT } from '@/components/kids/strings';
import { Button, colors, Icon, Pill, radius, size } from '@/components/ui';
import type { Profile, ProfileKind } from '@/lib/progress/model';
import { useApp, type NewProfile } from '@/lib/progress/store';

export default function Profiles() {
  const { ready, profile } = useApp();
  if (!ready) return <Splash />;
  const leave = () => backOr(homeFor(profile));
  return (
    <GrownUpGate lang={profile?.lang ?? 'en'} required={profile?.kind === 'kid'} onCancel={leave}>
      <ProfileList />
    </GrownUpGate>
  );
}

type Adding = null | 'choose' | ProfileKind;

function ProfileList() {
  const { state, profile, switchProfile, createProfile } = useApp();
  const [adding, setAdding] = useState<Adding>(null);
  const [kind, setKind] = useState<ProfileKind | null>(null);
  const lang = profile?.lang ?? 'en';
  const t = kidsT(lang);
  const leave = () => backOr(homeFor(profile));

  const choose = (p: Profile) => {
    switchProfile(p.id);
    resetTo(homeFor(p));
  };

  const create = (input: NewProfile) => {
    createProfile(input); // becomes the active profile
    resetTo(homeFor(input));
  };

  const title = adding === 'kid' ? t.addChild : adding ? t.addProfile : t.profilesHeading;

  return (
    <Page
      header={
        <TopBar
          title={title}
          backLabel={adding ? t.back : t.close}
          onBack={adding ? () => setAdding(adding === 'choose' ? null : 'choose') : leave}
        />
      }>
      {adding === null ? (
        <>
          <View style={{ gap: 12 }}>
            {state.profiles.map((p) => {
              const active = p.id === state.activeId;
              const kindLabel = p.kind === 'kid' ? t.kindKid : t.kindAdult;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${p.name}, ${kindLabel}${active ? `, ${t.active}` : ''}`}
                  accessibilityState={{ selected: active }}
                  aria-selected={active}
                  onPress={() => choose(p)}
                  style={({ pressed }) => [s.card, active && s.cardActive, pressed && { opacity: 0.7 }]}>
                  <Avatar emoji={p.avatar} size={56} bg={p.kind === 'kid' ? colors.marigoldLight : colors.primaryLight} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <T bold style={{ fontSize: size.lg }}>{p.name}</T>
                    <Muted style={{ fontSize: size.sm }}>{kindLabel}</Muted>
                  </View>
                  {active ? <Pill icon="check" label={t.active} /> : <Icon name="chevron-right" size={20} color={colors.muted} />}
                </Pressable>
              );
            })}
          </View>
          <Button label={t.addProfile} icon="plus" tone="plain" onPress={() => setAdding('choose')} />
          {state.profiles.length > 0 ? <RowButton label={t.parentArea} icon="users" onPress={() => router.push('/parent')} /> : null}
        </>
      ) : null}

      {adding === 'choose' ? (
        <View style={{ gap: 16 }}>
          <T bold style={{ fontSize: size.lg }}>{t.whoFor}</T>
          <Segmented
            options={[
              { value: 'adult', icon: '🧑', label: t.forAdult },
              { value: 'kid', icon: '🧒', label: t.forKid },
            ]}
            value={kind}
            onChange={setKind}
            minHeight={64}
          />
          <Button label={t.next} disabled={!kind} onPress={() => kind && setAdding(kind)} />
          <Button label={t.cancel} tone="plain" onPress={() => setAdding(null)} />
        </View>
      ) : null}

      {adding === 'kid' ? <AddChildForm lang={lang} onCreate={create} onCancel={() => setAdding('choose')} /> : null}
      {adding === 'adult' ? <AddAdultFlow lang={lang} onCreate={create} onCancel={() => setAdding('choose')} /> : null}
    </Page>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 76,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  cardActive: { borderColor: colors.primary },
});
