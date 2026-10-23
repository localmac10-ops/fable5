// Settings for adult profiles: instruction language, romanization, daily goal, problem reports,
// cloud sync, reset progress (confirmed in the page: alert/confirm do not work in the web preview), about.
// Kid profiles have their settings behind the parent gate in Kids World.

import Constants from 'expo-constants';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { reportedItem } from '@/components/screens/content';
import { SyncCard } from '@/components/screens/SyncCard';
import { Card, H, Muted, Page, Segmented, Splash, TopBar } from '@/components/screens/kit';
import { goBack } from '@/components/screens/nav';
import { DAILY_GOAL_OPTIONS, fmt, sT } from '@/components/screens/strings';
import { Button, colors, T } from '@/components/ui';
import { lessonT } from '@/lib/lesson';
import { useApp } from '@/lib/progress/store';
import type { Lang } from '@/lib/types';

export default function Settings() {
  const { ready, profile, progress, updateProfile, resetProgress } = useApp();
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  if (!ready) return <Splash />;
  if (!profile || !progress) return <Redirect href="/" />;
  if (profile.kind === 'kid') return <Redirect href="/kids" />;

  const t = sT(profile.lang);
  const reasons = lessonT(profile.lang).reasons;
  const version = Constants.expoConfig?.version ?? '0.1.0';
  const reports = [...progress.reports].reverse();

  return (
    <Page header={<TopBar title={t.settingsTitle} backLabel={t.back} onBack={() => goBack('/profile')} />}>
      <Card>
        <H size={18}>{t.language}</H>
        <Segmented<Lang>
          label={t.language}
          value={profile.lang}
          onChange={(lang) => updateProfile({ lang })}
          options={[
            { value: 'en', label: 'English' },
            { value: 'hi', label: 'हिन्दी' },
          ]}
        />
      </Card>

      <Card>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={t.romanization}
          accessibilityState={{ checked: profile.romanize }}
          aria-checked={profile.romanize}
          onPress={() => updateProfile({ romanize: !profile.romanize })}
          style={st.toggleRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <T bold>{t.romanization}</T>
            <Muted style={{ fontSize: 13 }}>{t.romanizationSub}</Muted>
          </View>
          <View style={[st.track, profile.romanize && st.trackOn]}>
            <View style={[st.knob, profile.romanize && st.knobOn]} />
          </View>
          <T bold style={{ width: 40, color: profile.romanize ? colors.greenDark : colors.muted }}>
            {profile.romanize ? t.on : t.off}
          </T>
        </Pressable>
      </Card>

      <Card>
        <H size={18}>{t.dailyGoal}</H>
        <Segmented<number>
          label={t.dailyGoal}
          value={profile.dailyGoalXp}
          onChange={(dailyGoalXp) => updateProfile({ dailyGoalXp })}
          options={DAILY_GOAL_OPTIONS.map((g) => ({ value: g, label: t.goalNames[g], sub: `${g} XP` }))}
        />
      </Card>

      <SyncCard lang={profile.lang} />

      <Card>
        <H size={18}>⚑ {t.reports}</H>
        {reports.length === 0 ? (
          <Muted>{t.reportsEmpty}</Muted>
        ) : (
          <>
            <Muted style={{ fontSize: 13 }}>{t.reportsNote}</Muted>
            {reports.map((r, i) => {
              const item = reportedItem(r.itemId, profile.lang);
              const when = new Date(r.at);
              return (
                <View key={`${r.at}-${i}`} style={st.report}>
                  <T bold style={{ fontSize: 18 }}>{item.text}</T>
                  <T>{reasons[r.reason] ?? r.reason}</T>
                  {r.note ? <Muted style={{ fontSize: 13 }}>“{r.note}”</Muted> : null}
                  <Muted style={{ fontSize: 12 }}>
                    {item.unit ? `${item.unit} · ` : ''}
                    {when.getDate()} {t.months[when.getMonth()]} {when.getFullYear()}
                  </Muted>
                </View>
              );
            })}
          </>
        )}
      </Card>

      <Card style={confirming ? { borderColor: colors.red, backgroundColor: colors.redLight } : undefined}>
        <H size={18}>{t.reset}</H>
        {resetDone ? (
          <View accessibilityLiveRegion="polite">
            <T style={{ color: colors.greenDark }}>✓ {t.resetDone}</T>
          </View>
        ) : confirming ? (
          <>
            <T>{fmt(t.resetBody, { name: profile.name })}</T>
            <Button
              label={t.resetConfirm}
              tone="red"
              onPress={() => {
                resetProgress();
                setConfirming(false);
                setResetDone(true);
              }}
            />
            <Button label={t.cancel} tone="plain" onPress={() => setConfirming(false)} />
          </>
        ) : (
          <>
            <Muted>{t.resetIntro}</Muted>
            <Button label={t.reset} tone="plain" onPress={() => setConfirming(true)} />
          </>
        )}
      </Card>

      <Card>
        <H size={18}>🦜 {t.about}</H>
        <T>{t.aboutFree}</T>
        <Muted>{t.privacy}</Muted>
        <Button label={t.privacyPolicy} tone="plain" onPress={() => router.push('/privacy')} />
        <T bold>{t.licenses}</T>
        <T>• {t.licenseCode}</T>
        <T>• {t.licenseContent}</T>
        <T bold>{t.sources}</T>
        <T>{t.sourcesBody}</T>
        <Muted style={{ fontSize: 13 }}>{fmt(t.version, { v: version })}</Muted>
      </Card>
    </Page>
  );
}

const st = StyleSheet.create({
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  track: { width: 52, height: 30, borderRadius: 15, backgroundColor: colors.line, padding: 3, justifyContent: 'center' },
  trackOn: { backgroundColor: colors.green },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  knobOn: { alignSelf: 'flex-end' },
  report: { gap: 2, paddingVertical: 10, borderTopWidth: 1, borderColor: colors.line },
});
