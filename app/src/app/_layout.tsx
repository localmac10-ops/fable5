import { NotoSansDevanagari_400Regular, NotoSansDevanagari_700Bold, useFonts } from '@expo-google-fonts/noto-sans-devanagari';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/components/ui';
import { AppProvider } from '@/lib/progress/store';

export default function RootLayout() {
  // Bundled Noto Sans Devanagari: conjuncts and mātrās render the same on every device (PRD §11).
  // If the font fails to load, render anyway with the system font rather than a blank screen.
  const [loaded, error] = useFonts({ NotoSansDevanagari_400Regular, NotoSansDevanagari_700Bold });
  if (!loaded && !error) return null;
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, title: 'Shuka', contentStyle: { backgroundColor: colors.bg } }} />
    </AppProvider>
  );
}
