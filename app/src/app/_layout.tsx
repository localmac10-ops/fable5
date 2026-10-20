import { NotoSansDevanagari_400Regular, NotoSansDevanagari_700Bold, useFonts } from '@expo-google-fonts/noto-sans-devanagari';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/components/ui';
import { StoreProvider } from '@/lib/store';

export default function RootLayout() {
  // Bundled Noto Sans Devanagari: conjuncts and mātrās render the same on every device (PRD §11).
  const [loaded] = useFonts({ NotoSansDevanagari_400Regular, NotoSansDevanagari_700Bold });
  if (!loaded) return null;
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </StoreProvider>
  );
}
