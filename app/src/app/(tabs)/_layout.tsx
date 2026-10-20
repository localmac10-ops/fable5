// The four adult tabs. Guards: a splash until storage loads, onboarding without a profile, and
// Kids World for kid profiles. The tab bar is drawn here: emoji icons and labels, no images.

import { Redirect } from 'expo-router';
import Tabs, { type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import { MAX_W, Splash } from '@/components/screens/kit';
import { sT } from '@/components/screens/strings';
import { colors, T } from '@/components/ui';
import { useApp } from '@/lib/progress/store';

const ICONS: Record<string, string> = { learn: '🏠', practice: '🔁', quests: '🏆', profile: '🙂' };

export default function TabsLayout() {
  const { ready, profile } = useApp();
  if (!ready) return <Splash />;
  if (!profile) return <Redirect href="/" />;
  if (profile.kind === 'kid') return <Redirect href="/kids" />;
  const t = sT(profile.lang);
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
      tabBar={(props) => <TabBar {...props} avatar={profile.avatar} />}>
      <Tabs.Screen name="learn" options={{ title: t.tabLearn }} />
      <Tabs.Screen name="practice" options={{ title: t.tabPractice }} />
      <Tabs.Screen name="quests" options={{ title: t.tabQuests }} />
      <Tabs.Screen name="profile" options={{ title: t.tabProfile }} />
    </Tabs>
  );
}

function TabBar({ state, descriptors, emitter, navigateToTab, insets, avatar }: BottomTabBarProps & { avatar: string }) {
  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 6) }]}>
      <View style={s.inner} accessibilityRole="tablist">
        {state.routes.map((route, i) => {
          const focused = i === state.index;
          const label = descriptors[route.key]?.options.title ?? route.name;
          const icon = route.name === 'profile' ? avatar || ICONS.profile : (ICONS[route.name] ?? '•');
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              aria-selected={focused}
              onPress={onPress}
              style={({ pressed }) => [s.tab, focused && s.tabOn, pressed && { opacity: 0.7 }]}>
              <T style={{ fontSize: 24, opacity: focused ? 1 : 0.75 }}>{icon}</T>
              <T bold={focused} style={{ fontSize: 12, color: focused ? colors.greenDark : colors.muted }}>
                {label}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { borderTopWidth: 2, borderColor: colors.line, backgroundColor: colors.bg, paddingTop: 6 },
  inner: { flexDirection: 'row', maxWidth: MAX_W, width: '100%', alignSelf: 'center', paddingHorizontal: 8, gap: 4 },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  tabOn: { backgroundColor: colors.greenLight, borderColor: '#BFE6D1' },
});
