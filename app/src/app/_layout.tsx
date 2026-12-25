import { TiroDevanagariSanskrit_400Regular } from '@expo-google-fonts/tiro-devanagari-sanskrit/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingView } from 'react-native';

import { colors } from '@/components/ui';
import { AppProvider } from '@/lib/progress/store';

export default function RootLayout() {
  // Bundled fonts: conjuncts, mātrās and Roman letters with marks render the same on every device
  // (PRD §11). If a font fails to load, render anyway with the system font rather than a blank screen.
  const [loaded, error] = useFonts({
    ShukaText_Regular: require('../../assets/fonts/ShukaText-Regular.ttf'),
    ShukaText_Bold: require('../../assets/fonts/ShukaText-Bold.ttf'),
    TiroDevanagariSanskrit_400Regular,
  });
  if (!loaded && !error) return null;
  return (
    <AppProvider>
      <StatusBar style="dark" />
      {/* Android no longer shrinks the window for the keyboard, which would cover the button under a text box. */}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.bg }}>
        <Stack screenOptions={{ headerShown: false, title: 'Shuka', contentStyle: { backgroundColor: colors.bg } }} />
      </KeyboardAvoidingView>
    </AppProvider>
  );
}
