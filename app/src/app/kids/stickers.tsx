// The sticker book: every sticker the child has earned (one per finished level), empty spaces
// still to fill, and the kids badges. Tapping a sticker shows its Sanskrit word.

import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { backOr, UNITS } from '@/components/kids/content';
import { kidColors, Muted, Page, Splash, T, TopBar } from '@/components/kids/kit';
import { STICKERS_PER_PAGE, stickerSlots, stickerWord } from '@/components/kids/logic';
import { kidsT } from '@/components/kids/strings';
import { colors, Icon, Pic, radius, size } from '@/components/ui';
import { badgesFor } from '@/lib/progress/engine';
import { useApp } from '@/lib/progress/store';
import type { Lang } from '@/lib/types';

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
    <Page bg={kidColors.bg} header={<TopBar title={t.stickerTitle} backLabel={t.back} onBack={() => backOr('/kids')} />}>
      <View style={s.hero} accessibilityLiveRegion="polite">
        {picked ? (
          <>
            <Pic of={picked} size={96} />
            {word ? (
              <View style={{ alignItems: 'center' }} accessible accessibilityLabel={`${word.sa}, ${word.meaning}`}>
                <T sa style={{ fontSize: size.xxxl }}>{word.sa}</T>
                {profile.romanize && word.iast ? <Muted style={{ fontSize: size.md }}>{word.iast}</Muted> : null}
                <T style={{ fontSize: size.lg, color: colors.muted }}>{word.meaning}</T>
              </View>
            ) : (
              <T bold style={{ fontSize: size.xl }}>{t.stickerYay}</T>
            )}
          </>
        ) : (
          <>
            <T bold style={{ fontSize: size.lg, textAlign: 'center' }}>{t.stickerCount(progress.stickers.length)}</T>
            {progress.stickers.length > 0 ? <Muted style={{ textAlign: 'center' }}>{t.stickerTap}</Muted> : null}
          </>
        )}
      </View>

      {pages.map((page, pi) => (
        <View key={pi} style={s.page}>
          {pages.length > 1 ? <Muted style={{ fontSize: size.sm }}>{t.stickerPage(pi + 1)}</Muted> : null}
          <View style={s.grid}>
            {page.map((st, i) =>
              st ? (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={stickerLabel(st, lang)}
                  accessibilityState={{ selected: picked === st }}
                  aria-selected={picked === st}
                  aria-pressed={picked === st}
                  onPress={() => setPicked(picked === st ? null : st)}
                  style={({ pressed }) => [s.cell, s.cellOn, picked === st && s.cellPicked, pressed && { transform: [{ scale: 0.94 }] }]}>
                  <Pic of={st} size={48} />
                </Pressable>
              ) : (
                <View key={i} style={[s.cell, s.cellEmpty]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden />
              ),
            )}
          </View>
        </View>
      ))}

      <T bold style={{ fontSize: size.lg, marginTop: 8 }} accessibilityRole="header">
        {t.badgesTitle}
      </T>
      <View style={{ gap: 12 }}>
        {badges.map((b) => {
          const earned = progress.badges[b.id] !== undefined;
          return (
            <View
              key={b.id}
              style={[s.badge, earned ? s.badgeOn : null]}
              accessible
              accessibilityLabel={`${b.name[lang]}. ${earned ? t.badgeEarned : `${t.badgeNotYet}. ${b.desc[lang]}`}`}>
              <View style={s.badgeIcon}>
                <Pic of={b.icon} size={36} faded={!earned} />
              </View>
              <View style={{ flex: 1 }}>
                <T bold style={{ fontSize: size.md }}>{b.name[lang]}</T>
                <Muted style={{ fontSize: size.sm }}>{b.desc[lang]}</Muted>
              </View>
              {earned ? <Icon name="check" color={colors.leaf} stroke={3} /> : <T style={{ color: colors.muted, fontSize: size.sm }}>{t.badgeNotYet}</T>}
            </View>
          );
        })}
      </View>
    </Page>
  );
}

function stickerLabel(sticker: string, lang: Lang): string {
  const w = stickerWord(sticker, UNITS, lang);
  return w ? `${sticker} ${w.sa}, ${w.meaning}` : sticker;
}

const s = StyleSheet.create({
  hero: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 4,
  },
  page: { backgroundColor: kidColors.goldLight, borderRadius: radius.lg, padding: 12, gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  cell: {
    width: '23%',
    aspectRatio: 1,
    minHeight: 64,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellOn: { backgroundColor: colors.bg, borderWidth: 2, borderColor: colors.marigold },
  cellPicked: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  cellEmpty: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.marigold, opacity: 0.5 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  badgeOn: { borderColor: kidColors.gold, backgroundColor: kidColors.goldLight },
  badgeIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
