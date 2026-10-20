// Small charts built from Views: a 7-day XP bar chart and a month calendar of days learned.

import { StyleSheet, View } from 'react-native';

import { Muted } from '@/components/screens/kit';
import { fmt, type ScreenStrings } from '@/components/screens/strings';
import { colors, T } from '@/components/ui';
import { localDay } from '@/lib/progress/engine';

/** Monday-first weekday index (0 = Monday) of a YYYY-MM-DD day. */
function weekdayOf(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return (new Date(y, m - 1, d).getDay() + 6) % 7;
}

const BAR_H = 120;

export function WeekChart({ days, goal, today, t }: { days: { day: string; xp: number }[]; goal: number; today: string; t: ScreenStrings }) {
  const max = Math.max(goal, ...days.map((d) => d.xp), 1);
  const goalY = Math.round((goal / max) * BAR_H);
  const summary = days.map((d) => `${t.weekdays[weekdayOf(d.day)]} ${d.xp} XP`).join(', ');
  return (
    <View accessible accessibilityLabel={`${t.weekA11y}: ${summary}`} style={{ gap: 6 }}>
      <View style={[s.plot, { height: BAR_H + 22 }]}>
        <View style={[s.goal, { bottom: goalY }]}>
          <T style={s.goalLabel}>{t.goalLine}</T>
        </View>
        {days.map((d) => {
          const h = d.xp > 0 ? Math.max(6, Math.round((d.xp / max) * BAR_H)) : 3;
          return (
            <View key={d.day} style={s.col}>
              <T style={{ fontSize: 11, color: colors.muted }}>{d.xp > 0 ? d.xp : ''}</T>
              <View style={[s.bar, { height: h, backgroundColor: d.xp >= goal ? colors.green : d.xp > 0 ? colors.saffron : colors.line }]} />
            </View>
          );
        })}
      </View>
      <View style={s.labels}>
        {days.map((d) => {
          const isToday = d.day === today;
          return (
            <T key={d.day} bold={isToday} style={[s.dayLabel, isToday && { color: colors.greenDark }]}>
              {isToday ? t.today : t.weekdays[weekdayOf(d.day)]}
            </T>
          );
        })}
      </View>
    </View>
  );
}

export function MonthCalendar({ xpByDay, now, t }: { xpByDay: Record<string, number>; now: Date; t: ScreenStrings }) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const today = localDay(now);
  const cells: (string | null)[] = [...Array<null>(first).fill(null)];
  for (let d = 1; d <= count; d++) cells.push(localDay(new Date(y, m, d)));
  while (cells.length % 7) cells.push(null);
  const learned = cells.filter((c) => c && (xpByDay[c] ?? 0) > 0).length;
  const monthName = `${t.months[m]} ${y}`;

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <T bold>{monthName}</T>
        <Muted style={{ fontSize: 13 }}>{learned === 1 ? t.calendarCount1 : fmt(t.calendarCount, { n: learned })}</Muted>
      </View>
      <View style={s.week}>
        {t.weekdaysNarrow.map((w, i) => (
          <T key={i} style={s.weekday}>
            {w}
          </T>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, row) => (
        <View key={row} style={s.week}>
          {cells.slice(row * 7, row * 7 + 7).map((c, i) => {
            if (!c) return <View key={i} style={s.cell} />;
            const on = (xpByDay[c] ?? 0) > 0;
            const isToday = c === today;
            const date = Number(c.slice(8));
            return (
              <View
                key={c}
                style={[s.cell, on && s.cellOn, isToday && s.cellToday]}
                accessible
                accessibilityLabel={`${date} ${t.months[m]}${on ? `, ${t.learnedOn}` : ''}${isToday ? `, ${t.today}` : ''}`}>
                <T bold={on || isToday} style={{ fontSize: 13, color: on ? '#fff' : colors.ink }}>
                  {date}
                </T>
                {on ? <T style={{ fontSize: 9, color: '#fff', lineHeight: 10 }}>✓</T> : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, position: 'relative' },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 2 },
  bar: { width: '70%', maxWidth: 36, borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  goal: { position: 'absolute', left: 0, right: 0, borderTopWidth: 2, borderStyle: 'dashed', borderColor: colors.green, zIndex: 1 },
  goalLabel: { position: 'absolute', left: 0, top: -18, fontSize: 11, color: colors.greenDark, backgroundColor: colors.bg, paddingRight: 4 },
  labels: { flexDirection: 'row', gap: 6 },
  dayLabel: { flex: 1, textAlign: 'center', fontSize: 11, color: colors.muted },
  week: { flexDirection: 'row', gap: 4 },
  weekday: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.muted },
  cell: { flex: 1, aspectRatio: 1, maxHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  cellOn: { backgroundColor: colors.green },
  cellToday: { borderWidth: 2, borderColor: colors.saffron },
});
