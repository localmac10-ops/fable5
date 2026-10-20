// The sticker book: every sticker the child has earned (one per finished level), empty spaces
// still to fill, and the kids badges. Tapping a sticker shows its Sanskrit word.

import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { backOr, UNITS } from '@/components/kids/content';
import { kidColors, Muted, Page, Splash, T, TopBar } from '@/components/kids/kit';
import { STICKERS_PER_PAGE, stickerSlots, stickerWord } from '@/components/kids/logic';
import { kidsT } from '@/components/kids/strings';
import { colors } from '@/components/ui';
import { badgesFor } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';

// Badges for finishing a course that children do not take (kid profiles stay on the Kids course).
const ADULT_COURSE_BADGES = new Set(['akshara-complete']);

export default function StickerBook() {
  const { ready, profile, progress } = useApp();
  const [picked, setPicked] = useState<string | null>(null);

  if (!ready) return <Splash />;
  if (!profile || !progress || profile.kind !== 'kid') return <Redirect href="/" />;

  const lang = profile.lang;
  const t = kidsT(lang);
  const slots = stickerSlots(progress.stickers);
  const pages: (string | null)[][] = [];
  for (let i = 0; i < slots.length; i += STICKERS_PER_PAGE) pages.push(slots.slice(i, i + STICKERS_PER_PAGE));
  const word = picked ? stickerWord(picked, UNITS, lang) : null;
  const badges = badgesFor('kid').filter((b) => !ADULT_COURSE_BADGES.has(b.id));

  return (
    <Page bg={kidColors.bg} header={<TopBar title={`📒 ${t.stickerTitle}`} backLabel={t.back} onBack={() => backOr('/kids')} />}>
      <View style={s.hero} accessibilityLiveRegion="polite">
        {picked ? (
          <>
            <T style={{ fontSize: 80, lineHeight: 104 }} importantForAccessibility="no" accessibilityElementsHidden>
              {picked}
            </T>
            {word ? (
              <View style={{ alignItems: 'center' }} accessible accessibilityLabel={`${word.sa}, ${word.meaning}`}>
                <T bold style={{ fontSize: 40, lineHeight: 60 }}>{word.sa}</T>
                {profile.romanize && word.iast ? <Muted style={{ fontSize: 16 }}>{word.iast}</Muted> : null}
                <T style={{ fontSize: 18, color: colors.muted }}>{word.meaning}</T>
              </View>
            ) : (
              <T bold style={{ fontSize: 28 }}>{t.stickerYay}</T>
            )}
          </>
        ) : (
          <>
            <T bold style={{ fontSize: 22, textAlign: 'center' }}>{t.stickerCount(progress.stickers.length)}</T>
            {progress.stickers.length > 0 ? <Muted style={{ textAlign: 'center' }}>{t.stickerTap}</Muted> : null}
          </>
        )}
      </View>

      {pages.map((page, pi) => (
        <View key={pi} style={s.page}>
          {pages.length > 1 ? <Muted style={{ fontSize: 14 }}>{t.stickerPage(pi + 1)}</Muted> : null}
          <View style={s.grid}>
            {page.map((st, i) =>
              st ? (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={stickerLabel(st, lang)}
                  accessibilityState={{ selected: picked === st }}
                  aria-pressed={picked === st}
                  onPress={() => setPicked(picked === st ? null : st)}
                  style={({ pressed }) => [s.cell, s.cellOn, picked === st && s.cellPicked, pressed && { transform: [{ scale: 0.94 }] }]}>
                  <T style={{ fontSize: 36, lineHeight: 48 }}>{st}</T>
                </Pressable>
              ) : (
                <View key={i} style={[s.cell, s.cellEmpty]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden />
              ),
            )}
          </View>
        </View>
      ))}

      <T bold style={{ fontSize: 20, marginTop: 8 }} accessibilityRole="header">
        🏅 {t.badgesTitle}
      </T>
      <View style={{ gap: 10 }}>
        {badges.map((b) => {
          const earned = progress.badges[b.id] !== undefined;
          return (
            <View
              key={b.id}
              style={[s.badge, earned ? s.badgeOn : null]}
              accessible
              accessibilityLabel={`${b.name[lang]}. ${earned ? t.badgeEarned : `${t.badgeNotYet}. ${b.desc[lang]}`}`}>
              <View style={[s.badgeIcon, !earned && { opacity: 0.35 }]}>
                <T style={{ fontSize: 30, lineHeight: 40 }}>{b.icon}</T>
              </View>
              <View style={{ flex: 1 }}>
                <T bold style={{ fontSize: 17 }}>{b.name[lang]}</T>
                <Muted style={{ fontSize: 14 }}>{b.desc[lang]}</Muted>
              </View>
              <T bold style={{ color: earned ? colors.greenDark : colors.muted, fontSize: 14 }}>
                {earned ? `✓ ${t.badgeEarned}` : t.badgeNotYet}
              </T>
            </View>
          );
        })}
      </View>
    </Page>
  );
}

function stickerLabel(sticker: string, lang: 'en' | 'hi'): string {
  const w = stickerWord(sticker, UNITS, lang);
  return w ? `${sticker} ${w.sa}, ${w.meaning}` : sticker;
}

const s = StyleSheet.create({
  hero: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 16,
    gap: 4,
  },
  page: { backgroundColor: kidColors.goldLight, borderRadius: 24, padding: 12, gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  cell: {
    width: '23%',
    aspectRatio: 1,
    minHeight: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellOn: { backgroundColor: '#fff', borderWidth: 2, borderBottomWidth: 5, borderColor: '#FCD34D' },
  cellPicked: { borderColor: colors.green, backgroundColor: colors.greenLight },
  cellEmpty: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#F5C451', backgroundColor: 'rgba(255,255,255,0.5)' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: '#fff',
  },
  badgeOn: { borderColor: kidColors.gold, backgroundColor: kidColors.goldLight },
  badgeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
