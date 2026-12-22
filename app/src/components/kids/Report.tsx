// Parent dashboard pieces: time per day this week, totals, recent mistakes. Read-only.

import { StyleSheet, View } from 'react-native';

import { colors, radius, size } from '@/components/ui';
import type { Lang } from '@/lib/types';

import { Muted, Stat, T } from './kit';
import { fmtMinutes, type ItemText, type ProfileReport } from './logic';
import { kidsT } from './strings';

const BAR_MAX = 72;
const SCALE_MIN_SECONDS = 10 * 60; // bars are drawn against at least 10 minutes

export function WeekBars({ week, lang, today }: { week: ProfileReport['week']; lang: Lang; today: string }) {
  const t = kidsT(lang);
  const top = Math.max(SCALE_MIN_SECONDS, ...week.map((d) => d.seconds));
  return (
    <View style={s.bars}>
      {week.map((d, i) => {
        const m = fmtMinutes(d.seconds);
        const h = d.seconds > 0 ? Math.max(6, Math.round((d.seconds / top) * BAR_MAX)) : 0;
        const isToday = d.day === today;
        return (
          <View key={d.day} style={s.barCol} accessible accessibilityLabel={t.dayMinutes(t.dayLong[i], m)}>
            <T style={{ fontSize: size.xs, color: colors.muted }}>{m}</T>
            <View style={s.barTrack}>
              <View style={[s.bar, { height: h }]} />
            </View>
            <T bold={isToday} style={{ fontSize: size.xs, color: isToday ? colors.ink : colors.muted }}>
              {t.dayShort[i]}
            </T>
          </View>
        );
      })}
    </View>
  );
}

export function ReportStats({ report, lang, compact }: { report: ProfileReport; lang: Lang; compact?: boolean }) {
  const t = kidsT(lang);
  return (
    <View style={s.stats}>
      <Stat value={String(report.words)} label={t.words} />
      <Stat value={String(report.letters)} label={t.letters} />
      <Stat value={String(report.stickers)} label={t.stickers} />
      {compact ? null : (
        <>
          <Stat value={t.outOf(report.unitsDone, report.unitsTotal)} label={t.units} />
          <Stat value={t.outOf(report.levelsDone, report.levelsTotal)} label={t.levels} />
        </>
      )}
    </View>
  );
}

export function MistakesList({ items, lang, romanize }: { items: (ItemText & { id: string })[]; lang: Lang; romanize: boolean }) {
  const t = kidsT(lang);
  if (items.length === 0) return <Muted>{t.noMistakes}</Muted>;
  return (
    <View style={{ gap: 8 }}>
      {items.map((m) => (
        <View key={m.id} style={s.mistake} accessible accessibilityLabel={`${m.sa}: ${m.meaning}`}>
          <View style={{ flexShrink: 1 }}>
            <T sa style={{ fontSize: size.lg }}>{m.sa}</T>
            {romanize && m.iast ? <Muted style={{ fontSize: size.xs }}>{m.iast}</Muted> : null}
          </View>
          <T style={{ color: colors.muted, flexShrink: 1, textAlign: 'right' }}>{m.meaning}</T>
        </View>
      ))}
      <Muted style={{ fontSize: size.xs }}>{t.mistakesNote}</Muted>
    </View>
  );
}

const s = StyleSheet.create({
  bars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 4 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barTrack: {
    width: '70%',
    maxWidth: 28,
    height: BAR_MAX,
    justifyContent: 'flex-end',
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  bar: { width: '100%', backgroundColor: colors.primary, borderRadius: radius.sm },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mistake: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
  },
});
