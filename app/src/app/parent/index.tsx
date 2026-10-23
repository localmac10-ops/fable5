// Parent area (behind the parent gate, PRD §8): a private, read-only dashboard for each child,
// and profile management — switch to any profile (the only way out of Kids World into a grown-up
// profile), add a child, the parent PIN, cloud sync, and a privacy note.

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { backOr, homeFor, resetTo, UNITS } from '@/components/kids/content';
import { Avatar, Card, Muted, Page, RowButton, SectionTitle, Splash, T, TopBar } from '@/components/kids/kit';
import { kidProfiles, profileReport, fmtMinutes } from '@/components/kids/logic';
import { GrownUpGate } from '@/components/kids/ParentGate';
import { ReportStats, WeekBars } from '@/components/kids/Report';
import { kidsT } from '@/components/kids/strings';
import { SyncCard } from '@/components/screens/SyncCard';
import { Button, colors, Pill } from '@/components/ui';
import { localDay, newProfileProgress } from '@/lib/progress/engine';
import type { Profile } from '@/lib/progress/model';
import { useApp } from '@/lib/progress/store';

export default function ParentHome() {
  const { ready, profile } = useApp();
  if (!ready) return <Splash />;
  return (
    <GrownUpGate lang={profile?.lang ?? 'en'} onCancel={() => backOr(homeFor(profile))}>
      <ParentDashboard />
    </GrownUpGate>
  );
}

function ParentDashboard() {
  const { state, profile, switchProfile } = useApp();
  const lang = profile?.lang ?? 'en';
  const t = kidsT(lang);
  const now = new Date();
  const today = localDay(now);
  const kids = kidProfiles(state.profiles);
  const done = () => backOr(homeFor(profile));

  const switchTo = (p: Profile) => {
    switchProfile(p.id);
    resetTo(homeFor(p));
  };

  return (
    <Page header={<TopBar title={`👪 ${t.parentTitle}`} backLabel={t.done} onBack={done} />}>
      {profile ? (
        <Muted>
          {profile.avatar} {t.learning(profile.name)}
        </Muted>
      ) : null}

      <SectionTitle>{t.children}</SectionTitle>
      {kids.length === 0 ? <Muted>{t.noKids}</Muted> : null}
      {kids.map((k) => {
        const p = state.progress[k.id] ?? newProfileProgress();
        const r = profileReport(p, k.course, UNITS, now);
        return (
          <Card key={k.id}>
            <View style={s.kidHead}>
              <Avatar emoji={k.avatar} size={52} />
              <View style={{ flex: 1, gap: 2 }}>
                <T bold style={{ fontSize: 18 }}>{k.name}</T>
                {k.id === state.activeId ? <Pill label={`✓ ${t.active}`} color={colors.greenDark} bg={colors.greenLight} /> : null}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <T bold style={{ fontSize: 18 }}>{t.minutes(fmtMinutes(r.weekSeconds))}</T>
                <Muted style={{ fontSize: 13 }}>{t.thisWeek}</Muted>
              </View>
            </View>
            <WeekBars week={r.week} lang={lang} today={today} />
            <ReportStats report={r} lang={lang} compact />
            <RowButton label={t.details} emoji="📊" onPress={() => router.push({ pathname: '/parent/[id]', params: { id: k.id } })} a11y={`${k.name}: ${t.details}`} />
          </Card>
        );
      })}
      <Button label={`＋ ${t.addChild}`} tone="plain" onPress={() => router.push('/parent/add')} />

      <SectionTitle>{t.profilesTitle}</SectionTitle>
      <Card style={{ gap: 4, paddingVertical: 6 }}>
        {state.profiles.map((p) => {
          const active = p.id === state.activeId;
          return (
            <View key={p.id} style={s.profileRow}>
              <Avatar emoji={p.avatar} size={44} />
              <View style={{ flex: 1 }}>
                <T bold>{p.name}</T>
                <Muted style={{ fontSize: 13 }}>{p.kind === 'kid' ? t.kindKid : t.kindAdult}</Muted>
              </View>
              {active ? (
                <Pill label={`✓ ${t.active}`} color={colors.greenDark} bg={colors.greenLight} />
              ) : (
                <Button label={t.switchTo(p.name)} tone="plain" onPress={() => switchTo(p)} style={{ minHeight: 48, paddingHorizontal: 12 }} />
              )}
            </View>
          );
        })}
        <RowButton label={t.addProfile} emoji="👥" onPress={() => router.push('/profiles')} />
      </Card>

      <SectionTitle>{t.pinTitle}</SectionTitle>
      <Card>
        <T>{state.parentPin ? `🔐 ${t.pinOn}` : `🧮 ${t.pinOff}`}</T>
        <RowButton label={state.parentPin ? t.pinChange : t.pinSet} emoji="🔢" onPress={() => router.push('/parent/pin')} />
      </Card>

      <SyncCard lang={lang} />

      <SectionTitle>{t.privacyTitle}</SectionTitle>
      <Card style={{ backgroundColor: colors.greenLight, borderColor: colors.greenLight }}>
        <T>🛡️ {t.privacy}</T>
        <RowButton label={t.privacyPolicy} emoji="📄" onPress={() => router.push('/privacy')} />
      </Card>

      <Button label={t.done} onPress={done} />
    </Page>
  );
}

const s = StyleSheet.create({
  kidHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 4 },
});
