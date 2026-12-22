// Words list: every lexeme the learner has reviewed at least once, shown in its dictionary form
// (Devanagari, IAST when romanization is on, meaning in the instruction language) with a
// strength meter from the card's next due date. Weakest first.

import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { learnedWords, startedUnits, type Strength } from '@/components/screens/content';
import { Card, Muted, Page, Splash, TopBar } from '@/components/screens/kit';
import { goBack, openSession } from '@/components/screens/nav';
import { fmt, sT } from '@/components/screens/strings';
import { Shuka } from '@/components/art';
import { Button, colors, radius, size, T } from '@/components/ui';
import { useApp } from '@/lib/progress/store';
import { readingOf } from '@/lib/translit';

const STRENGTH_COLOR: Record<Strength, string> = { 1: colors.red, 2: colors.marigold, 3: colors.leaf, 4: colors.leafDark };

export default function Words() {
  const { ready, profile, progress } = useApp();
  if (!ready) return <Splash />;
  if (!profile || !progress) return <Redirect href="/" />;
  if (profile.kind === 'kid') return <Redirect href="/kids" />;
  const t = sT(profile.lang);
  const words = learnedWords(progress, profile.lang);

  return (
    <Page header={<TopBar title={t.wordsHeader} backLabel={t.back} onBack={() => goBack('/practice')} />}>
      <View style={{ gap: 2 }}>
        <T bold style={{ fontSize: size.lg }}>
          {fmt(t.wordsLearnedN, { n: words.length })}
        </T>
        {words.length > 0 ? <Muted>{t.wordsSort}</Muted> : null}
      </View>

      {words.length === 0 ? (
        <Card style={{ alignItems: 'center' }}>
          <Shuka pose="read" />
          <Muted style={{ textAlign: 'center' }}>{t.wordsEmpty}</Muted>
        </Card>
      ) : (
        <>
          {startedUnits(progress, false).length > 0 ? <Button label={t.practiseWords} icon="repeat" onPress={() => openSession({ kind: 'review' })} /> : null}
          <View style={st.list}>
            {words.map((w) => {
              const label = t.strength[w.strength];
              return (
                <View
                  key={w.kc}
                  style={st.row}
                  accessible
                  accessibilityLabel={`${w.w}${profile.romanize ? `, ${w.iast}` : ''}: ${w.meaning}. ${fmt(t.strengthA11y, { s: label })}`}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T sa style={{ fontSize: size.xl }}>{w.w}</T>
                    {profile.romanize ? <Muted>{readingOf(w.w, profile.helpScript, w.iast)}</Muted> : null}
                  </View>
                  <View style={{ flex: 1.3, gap: 4, alignItems: 'flex-end' }}>
                    <T style={{ textAlign: 'right' }}>{w.meaning}</T>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <View style={st.meter}>
                        {[1, 2, 3, 4].map((i) => (
                          <View key={i} style={[st.seg, i <= w.strength && { backgroundColor: STRENGTH_COLOR[w.strength] }]} />
                        ))}
                      </View>
                      <T style={{ fontSize: size.xs, color: colors.muted }}>{label}</T>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}
    </Page>
  );
}

const st = StyleSheet.create({
  list: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.line },
  meter: { flexDirection: 'row', gap: 4 },
  seg: { width: 10, height: 10, borderRadius: radius.sm, backgroundColor: colors.line },
});
