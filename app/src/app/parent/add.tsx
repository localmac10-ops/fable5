// Add a child profile from the parent area. The active profile stays active; the new child's
// page opens so the parent can check settings or switch to it.

import { router } from 'expo-router';

import { backOr, homeFor } from '@/components/kids/content';
import { Page, Splash, TopBar } from '@/components/kids/kit';
import { GrownUpGate } from '@/components/kids/ParentGate';
import { AddChildForm, useProfileAdmin } from '@/components/kids/ProfileForms';
import { kidsT } from '@/components/kids/strings';
import { useApp } from '@/lib/progress/store';

export default function AddChild() {
  const { ready, profile } = useApp();
  if (!ready) return <Splash />;
  return (
    <GrownUpGate lang={profile?.lang ?? 'en'} onCancel={() => backOr(homeFor(profile))}>
      <AddChildScreen />
    </GrownUpGate>
  );
}

function AddChildScreen() {
  const { profile } = useApp();
  const { addProfileKeepActive } = useProfileAdmin();
  const lang = profile?.lang ?? 'en';
  const t = kidsT(lang);
  const back = () => backOr('/parent');
  return (
    <Page header={<TopBar title={`🧒 ${t.addChild}`} backLabel={t.back} onBack={back} />}>
      <AddChildForm
        lang={lang}
        onCancel={back}
        onCreate={(input) => {
          const id = addProfileKeepActive(input);
          router.replace({ pathname: '/parent/[id]', params: { id } });
        }}
      />
    </Page>
  );
}
