// Entry: sends the learner where they belong once stored progress has loaded.

import { Redirect } from 'expo-router';

import { Splash } from '@/components/screens/kit';
import { useApp } from '@/lib/progress/store';

export default function Index() {
  const { ready, state, profile } = useApp();
  if (!ready) return <Splash />;
  if (state.profiles.length === 0) return <Redirect href="/onboarding" />;
  if (!profile) return <Redirect href="/profiles" />;
  if (profile.kind === 'kid') return <Redirect href="/kids" />;
  return <Redirect href="/learn" />;
}
