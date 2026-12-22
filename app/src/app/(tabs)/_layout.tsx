// The four adult tabs. Guards: a splash until storage loads, onboarding without a profile, and
// Kids World for kid profiles. The tab bar sits at the bottom on phones and tablets, and becomes
// a side rail on wide windows.

import { Redirect } from 'expo-router';
import Tabs, { type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Shuka } from '@/components/art';
import { MAX_W, Splash } from '@/components/screens/kit';
import { sT } from '@/components/screens/strings';
import { WIDE } from '@/components/theme';
import { colors, Icon, type IconName, radius, size, T, width } from '@/components/ui';
import { useApp } from '@/lib/progress/store';

const TAB_ICONS: Record<string, IconName> = { learn: 'map', practice: 'repeat', quests: 'trophy', profile: 'user-round' };

export default function TabsLayout() {
  const { ready, profile } = useApp();
  const wide = useWindowDimensions().width >= WIDE;
  if (!ready) return <Splash />;
  if (!profile) return <Redirect href="/" />;
  if (profile.kind === 'kid') return <Redirect href="/kids" />;
  const t = sT(profile.lang);
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg }, tabBarPosition: wide ? 'left' : 'bottom' }}
      tabBar={(props) => <TabBar {...props} rail={wide} />}>
      <Tabs.Screen name="learn" options={{ title: t.tabLearn }} />
      <Tabs.Screen name="practice" options={{ title: t.tabPractice }} />
      <Tabs.Screen name="quests" options={{ title: t.tabQuests }} />
      <Tabs.Screen name="profile" options={{ title: t.tabProfile }} />
    </Tabs>
  );
}

function TabBar({ state, descriptors, emitter, navigateToTab, insets, rail }: BottomTabBarProps & { rail: boolean }) {
  return (
    <View style={rail ? s.rail : [s.bar, { paddingBottom: Math.max(insets.bottom, 4) }]}>
      {rail ? (
        <View style={s.brand}>
          <Shuka size={56} />
          <T bold style={{ fontSize: size.xl, color: colors.primaryDark }}>
            Shuka
          </T>
        </View>
      ) : null}
      <View style={rail ? s.railInner : s.inner} accessibilityRole="tablist">
        {state.routes.map((route, i) => {
          const focused = i === state.index;
          const label = descriptors[route.key]?.options.title ?? route.name;
          const color = focused ? colors.primary : colors.muted;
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
              style={({ pressed }) => [rail ? s.railTab : s.tab, rail && focused && { backgroundColor: colors.primaryLight }, pressed && { opacity: 0.7 }]}>
              <View style={[!rail && s.tabIcon, !rail && focused && { backgroundColor: colors.primaryLight }]}>
                <Icon name={TAB_ICONS[route.name] ?? 'info'} color={color} stroke={focused ? 2.5 : 2} />
              </View>
              <T bold={focused} style={{ fontSize: rail ? size.md : size.xs, color }}>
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
  bar: { borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.bg, paddingTop: 4 },
  inner: { flexDirection: 'row', maxWidth: MAX_W, width: '100%', alignSelf: 'center' },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabIcon: { width: 56, height: 32, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  rail: { width: width.rail, borderRightWidth: 1, borderColor: colors.line, backgroundColor: colors.bg, padding: 16, gap: 16 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 8 },
  railInner: { gap: 4 },
  railTab: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52, paddingHorizontal: 16, borderRadius: radius.md },
});
