// One profile in the parent area. For a child: the private report (time per day this week,
// words, letters, units and levels, stickers, recent mistakes) and their settings (instruction
// language, romanization, daily goal). For any profile: switch to it, or delete it after an
// in-page confirmation. The page speaks the language of the profile being viewed.

import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { backOr, homeFor, ITEM_INDEX, resetTo, UNITS } from '@/components/kids/content';
import { Avatar, Card, Muted, Page, SectionTitle, Segmented, Splash, T, TopBar } from '@/components/kids/kit';
import { fmtMinutes, profileReport, recentMistakes } from '@/components/kids/logic';
import { GrownUpGate } from '@/components/kids/ParentGate';
import { goalOptions, useProfileAdmin } from '@/components/kids/ProfileForms';
import { MistakesList, ReportStats, WeekBars } from '@/components/kids/Report';
import { kidsT, LANG_NAMES } from '@/components/kids/strings';
import { Button, colors, Pill } from '@/components/ui';
import { localDay, newProfileProgress } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';
import type { Lang } from '@/lib/types';

export default function ParentProfile() {
  const { ready, profile } = useApp();
  if (!ready) return <Splash />;
  return (
    <GrownUpGate lang={profile?.lang ?? 'en'} onCancel={() => backOr(homeFor(profile))}>
      <ProfileDetail />
    </GrownUpGate>
  );
}

function ProfileDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, profile: active, switchProfile, deleteProfile } = useApp();
  const { updateProfileById } = useProfileAdmin();
  const [confirming, setConfirming] = useState(false);
  const target = state.profiles.find((p) => p.id === id) ?? null;
  const lang: Lang = target?.lang ?? active?.lang ?? 'en';
  const t = kidsT(lang);
  const back = () => backOr('/parent');

  if (!target) {
    return (
      <Page header={<TopBar title={t.parentTitle} backLabel={t.back} onBack={back} />}>
        <Muted>{t.notFound}</Muted>
        <Button label={t.back} onPress={back} />
      </Page>
    );
  }

  const isActive = target.id === state.activeId;
  const kid = target.kind === 'kid';
  const now = new Date();
  const progress = state.progress[target.id] ?? newProfileProgress();
  const report = profileReport(progress, target.course, UNITS, now);
  const mistakes = recentMistakes(progress, ITEM_INDEX, lang);

  const remove = () => {
    const remaining = state.profiles.filter((p) => p.id !== target.id);
    deleteProfile(target.id);
    if (remaining.length === 0) return resetTo('/');
    back();
  };

  return (
    <Page header={<TopBar title={`${target.avatar} ${target.name}`} backLabel={t.back} onBack={back} />}>
      <Card>
        <View style={s.head}>
          <Avatar emoji={target.avatar} size={64} />
          <View style={{ flex: 1, gap: 4 }}>
            <T bold style={{ fontSize: 20 }}>{target.name}</T>
            <Muted>{kid ? t.kindKid : t.kindAdult}</Muted>
          </View>
          {isActive ? <Pill label={`✓ ${t.active}`} color={colors.greenDark} bg={colors.greenLight} /> : null}
        </View>
        {isActive ? null : (
          <Button
            label={t.switchTo(target.name)}
            onPress={() => {
              switchProfile(target.id);
              resetTo(homeFor(target));
            }}
          />
        )}
      </Card>

      {kid ? (
        <>
          <SectionTitle>{t.thisWeek}</SectionTitle>
          <Card>
            <T bold style={{ fontSize: 22 }}>{t.minutes(fmtMinutes(report.weekSeconds))}</T>
            <WeekBars week={report.week} lang={lang} today={localDay(now)} />
          </Card>
          <ReportStats report={report} lang={lang} />

          <SectionTitle>{t.mistakes}</SectionTitle>
          <Card>
            <MistakesList items={mistakes} lang={lang} romanize />
          </Card>

          <SectionTitle>{t.settings}</SectionTitle>
          <Card style={{ gap: 14 }}>
            <View style={{ gap: 8 }}>
              <T bold>{t.instructionLang}</T>
              <Segmented
                options={(['en', 'hi'] as Lang[]).map((l) => ({ value: l, label: LANG_NAMES[l] }))}
                value={target.lang}
                onChange={(l) => updateProfileById(target.id, { lang: l })}
              />
            </View>
            {/* The whole row is the switch: the web <Switch> alone is a 40 × 20 px target. */}
            <Pressable
              accessibilityRole="switch"
              accessibilityLabel={t.romanize}
              accessibilityState={{ checked: target.romanize }}
              aria-checked={target.romanize}
              onPress={() => updateProfileById(target.id, { romanize: !target.romanize })}
              style={({ pressed }) => [s.switchRow, pressed && { opacity: 0.7 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <T bold>{t.romanize}</T>
                <Muted style={{ fontSize: 13 }}>{t.romanizeHint}</Muted>
              </View>
              <View style={[s.track, target.romanize && s.trackOn]}>
                <View style={[s.knob, target.romanize && s.knobOn]} />
              </View>
            </Pressable>
            <View style={{ gap: 8 }}>
              <T bold>{t.dailyGoal}</T>
              <Segmented options={goalOptions(lang)} value={target.dailyGoalXp} onChange={(g) => updateProfileById(target.id, { dailyGoalXp: g })} />
            </View>
          </Card>
        </>
      ) : null}

      <SectionTitle>{t.deleteProfile}</SectionTitle>
      {confirming ? (
        <Card style={{ borderColor: colors.red, backgroundColor: colors.redLight }}>
          <T bold accessibilityRole="alert">
            ⚠️ {t.deleteConfirm(target.name)}
          </T>
          <View style={s.confirmRow}>
            <Button label={t.cancel} tone="plain" onPress={() => setConfirming(false)} style={{ flex: 1 }} />
            <Button label={t.yesDelete} tone="red" onPress={remove} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : (
        <Button label={`🗑️ ${t.deleteProfile}`} tone="plain" onPress={() => setConfirming(true)} />
      )}

      <Button label={`👪 ${t.parentTitle}`} tone="plain" onPress={back} />
    </Page>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  track: { width: 52, height: 30, borderRadius: 15, backgroundColor: colors.line, padding: 3, justifyContent: 'center' },
  trackOn: { backgroundColor: colors.green },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  knobOn: { alignSelf: 'flex-end' },
  confirmRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
});
