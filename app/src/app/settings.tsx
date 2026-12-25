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
import { Button, colors, IconText, radius, size, T } from '@/components/ui';
import { LANG_NOTES, LANG_OPTIONS } from '@/lib/langs';
import { lessonT } from '@/lib/lesson';
import { useApp } from '@/lib/progress/store';
import { HELP_SCRIPT_NAMES, HELP_SCRIPTS, type HelpScript, readingOf } from '@/lib/translit';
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
        <H size={size.lg}>{t.language}</H>
        <Segmented<Lang>
          label={t.language}
          value={profile.lang}
          onChange={(lang) => updateProfile({ lang })}
          columns={2}
          options={LANG_OPTIONS}
        />
        {LANG_NOTES[profile.lang] ? <IconText icon="info">{LANG_NOTES[profile.lang]}</IconText> : null}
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
            <Muted style={{ fontSize: size.xs }}>{t.romanizationSub}</Muted>
          </View>
          <View style={[st.track, profile.romanize && st.trackOn]}>
            <View style={[st.knob, profile.romanize && st.knobOn]} />
          </View>
          <T bold style={{ width: 40, color: profile.romanize ? colors.primaryDark : colors.muted }}>
            {profile.romanize ? t.on : t.off}
          </T>
        </Pressable>
        {profile.romanize ? (
          <>
            <T bold>{t.helpScript}</T>
            <Segmented<HelpScript>
              label={t.helpScript}
              value={profile.helpScript}
              onChange={(helpScript) => updateProfile({ helpScript })}
              options={HELP_SCRIPTS.map((x) => ({ value: x, label: HELP_SCRIPT_NAMES[x], sub: readingOf('नमस्ते', x) }))}
              columns={3}
            />
          </>
        ) : null}
      </Card>

      <Card>
        <H size={size.lg}>{t.dailyGoal}</H>
        <Segmented<number>
          label={t.dailyGoal}
          value={profile.dailyGoalXp}
          onChange={(dailyGoalXp) => updateProfile({ dailyGoalXp })}
          options={DAILY_GOAL_OPTIONS.map((g) => ({ value: g, label: t.goalNames[g], sub: `${g} XP` }))}
          columns={2}
        />
      </Card>

      <SyncCard lang={profile.lang} />

      <Card>
        <H size={size.lg}>{t.reports}</H>
        {reports.length === 0 ? (
          <Muted>{t.reportsEmpty}</Muted>
        ) : (
          <>
            <Muted style={{ fontSize: size.xs }}>{t.reportsNote}</Muted>
            {reports.map((r, i) => {
              const item = reportedItem(r.itemId, profile.lang);
              const when = new Date(r.at);
              return (
                <View key={`${r.at}-${i}`} style={st.report}>
                  <T bold style={{ fontSize: size.lg }}>{item.text}</T>
                  <T>{reasons[r.reason] ?? r.reason}</T>
                  {r.note ? <Muted style={{ fontSize: size.xs }}>“{r.note}”</Muted> : null}
                  <Muted style={{ fontSize: size.xs }}>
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
        <H size={size.lg}>{t.reset}</H>
        {resetDone ? (
          <View accessibilityLiveRegion="polite">
            <IconText icon="check" color={colors.leafDark}>{t.resetDone}</IconText>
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
        <H size={size.lg}>{t.about}</H>
        <T>{t.aboutFree}</T>
        <IconText icon="info">{t.earlyVersion}</IconText>
        <Muted>{t.privacy}</Muted>
        <Button label={t.privacyPolicy} tone="plain" onPress={() => router.push('/privacy')} />
        <T bold>{t.licenses}</T>
        <T>{t.licenseCode}</T>
        <T>{t.licenseContent}</T>
        <T>{t.licenseArt}</T>
        <T bold>{t.sources}</T>
        <T>{t.sourcesBody}</T>
        <Muted style={{ fontSize: size.xs }}>{fmt(t.version, { v: version })}</Muted>
      </Card>
    </Page>
  );
}

const st = StyleSheet.create({
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  track: { width: 52, height: 30, borderRadius: radius.md, backgroundColor: colors.line, padding: 4, justifyContent: 'center' },
  trackOn: { backgroundColor: colors.primary },
  knob: { width: 24, height: 24, borderRadius: radius.md, backgroundColor: colors.bg },
  knobOn: { alignSelf: 'flex-end' },
  report: { gap: 2, paddingVertical: 12, borderTopWidth: 1, borderColor: colors.line },
});
