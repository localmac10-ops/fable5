import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, T } from '@/components/ui';
import { useStore } from '@/lib/store';
import type { Course, Lang } from '@/lib/types';

const COURSES: { id: Course; icon: string }[] = [
  { id: 'adult', icon: '🗣️' },
  { id: 'akshara', icon: 'अ' },
  { id: 'kids', icon: '🧒' },
];

export default function Home() {
  const { t, lang, setLang, romanize, setRomanize, xp, done } = useStore();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.topRow}>
          <T bold style={{ fontSize: 16 }}>🔥 {done.size > 0 ? 1 : 0}   ⭐ {xp} {t.xp}</T>
          <View style={s.langSwitch}>
            {(['en', 'hi'] as Lang[]).map((l) => (
              <Pressable
                key={l}
                accessibilityRole="button"
                accessibilityState={{ selected: lang === l }}
                onPress={() => setLang(l)}
                style={[s.langBtn, lang === l && { backgroundColor: colors.green }]}>
                <T bold style={{ color: lang === l ? '#fff' : colors.ink }}>{l === 'en' ? 'EN' : 'हिं'}</T>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={s.hero}>
          <T style={{ fontSize: 72 }}>🦜</T>
          <T bold style={{ fontSize: 34 }}>Shuka · शुकः</T>
          <T style={{ color: colors.muted, fontSize: 17 }}>{t.tagline}</T>
        </View>

        {COURSES.map(({ id, icon }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            onPress={() => router.push(`/course/${id}`)}
            style={({ pressed }) => [s.card, pressed && { borderBottomWidth: 2, marginTop: 2 }]}>
            <View style={s.cardIcon}>
              <T bold style={{ fontSize: 28 }}>{icon}</T>
            </View>
            <View style={{ flex: 1 }}>
              <T bold style={{ fontSize: 18 }}>{t.courses[id].title}</T>
              <T style={{ color: colors.muted }}>{t.courses[id].sub}</T>
            </View>
          </Pressable>
        ))}

        <View style={s.setting}>
          <T style={{ flex: 1 }}>{t.romanize}</T>
          <Switch value={romanize} onValueChange={setRomanize} trackColor={{ true: colors.green }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { padding: 16, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  langSwitch: { flexDirection: 'row', borderWidth: 2, borderColor: colors.line, borderRadius: 12, overflow: 'hidden' },
  langBtn: { paddingHorizontal: 14, paddingVertical: 6 },
  hero: { alignItems: 'center', paddingVertical: 12, gap: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setting: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
});
