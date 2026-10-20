import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, colors, T } from '@/components/ui';
import { content, useStore } from '@/lib/store';
import type { Course } from '@/lib/types';

// Zig-zag offsets for the path, like stepping stones.
const OFFSETS = [0, 50, 70, 50, 0, -50, -70, -50];

export default function CoursePath() {
  const { course } = useLocalSearchParams<{ course: Course }>();
  const { t, lang, done } = useStore();
  const units = content.units.filter((u) => u.course === course);
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={s.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} hitSlop={12}>
          <T bold style={{ fontSize: 24 }}>←</T>
        </Pressable>
        <T bold style={{ fontSize: 20 }}>{t.courses[course]?.title}</T>
      </View>
      <ScrollView contentContainerStyle={s.page}>
        {units.map((u, i) => (
          <View key={u.unit} style={{ alignItems: 'center', gap: 10 }}>
            <View style={s.unitBanner}>
              <T bold style={{ color: '#fff', fontSize: 18 }}>{u.title[lang]}</T>
              <T style={{ color: '#fff' }}>{u.goal[lang]}</T>
            </View>
            <View style={s.tip}>
              <T bold style={{ color: colors.greenDark }}>{t.guide}</T>
              <T>{u.tip[lang]}</T>
            </View>
            <View style={{ transform: [{ translateX: OFFSETS[i % OFFSETS.length] }], alignItems: 'center', gap: 6 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${u.title[lang]} – ${t.start}`}
                onPress={() => router.push(`/lesson/${u.unit}`)}
                style={({ pressed }) => [s.node, done.has(u.unit) && s.nodeDone, pressed && { borderBottomWidth: 2 }]}>
                <T style={{ fontSize: 30 }}>{done.has(u.unit) ? '✓' : '★'}</T>
              </Pressable>
            </View>
            <Button label={done.has(u.unit) ? t.again : t.start} onPress={() => router.push(`/lesson/${u.unit}`)} style={{ alignSelf: 'stretch' }} />
          </View>
        ))}
        <View style={[s.node, s.nodeLocked, { alignSelf: 'center' }]}>
          <T style={{ fontSize: 26 }}>🔒</T>
        </View>
        <T style={{ color: colors.muted, textAlign: 'center' }}>{t.more}</T>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderBottomWidth: 2, borderColor: colors.line },
  page: { padding: 16, gap: 24, maxWidth: 560, width: '100%', alignSelf: 'center' },
  unitBanner: { alignSelf: 'stretch', backgroundColor: colors.green, borderRadius: 16, padding: 16, gap: 2 },
  tip: { alignSelf: 'stretch', backgroundColor: colors.greenLight, borderRadius: 16, padding: 14, gap: 4 },
  node: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.green,
    borderBottomWidth: 6,
    borderColor: colors.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeDone: { backgroundColor: colors.saffron, borderColor: '#B45309' },
  nodeLocked: { backgroundColor: colors.line, borderColor: '#D1D5DB' },
});
