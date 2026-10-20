import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, colors, Pill, T, Tile } from '@/components/ui';
import { checkSanskrit, checkTranslation, tokens } from '@/lib/answer';
import { buildLesson, type Exercise } from '@/lib/exercises';
import { grammar, meaning } from '@/lib/explain';
import { content, useStore } from '@/lib/store';
import type { SentenceItem } from '@/lib/types';

const GRADED = new Set<Exercise['kind']>(['letter_pick', 'picture_pick', 'to_lang', 'to_sanskrit']);

export default function Lesson() {
  const { unit: unitId } = useLocalSearchParams<{ unit: string }>();
  const { t, lang, romanize, finishLesson } = useStore();
  const unit = content.units.find((u) => u.unit === unitId)!;
  const roman = romanize && unit.course !== 'kids'; // kids: no romanization by default
  const lesson = useMemo(() => buildLesson(unit, lang), [unit, lang]);

  const [queue, setQueue] = useState<Exercise[]>(lesson);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [result, setResult] = useState<'right' | 'wrong' | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const [wordTip, setWordTip] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, wrong: 0 });

  const ex = queue[pos];
  const isDraft = unit.items.some((i) => i.status !== 'approved');

  if (!ex) {
    const xp = 10 + score.right;
    const total = score.right + score.wrong;
    return (
      <SafeAreaView style={[s.fill, s.center, { padding: 24, gap: 12 }]}>
        <T style={{ fontSize: 96 }}>🦜</T>
        <T bold style={{ fontSize: 28 }}>{t.done}</T>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pill label={`+${xp} ${t.xp}`} color="#92400E" bg={colors.saffronLight} />
          <Pill label={`${total ? Math.round((100 * score.right) / total) : 100}% ${t.accuracy}`} color={colors.greenDark} bg={colors.greenLight} />
        </View>
        <Button label={t.next} style={{ alignSelf: 'stretch', maxWidth: 520, width: '100%' }} onPress={() => { finishLesson(unit.unit, xp); router.back(); }} />
      </SafeAreaView>
    );
  }

  const answer = 'tiles' in ex ? picked.map((i) => ex.tiles[i]) : [];
  const ready = !GRADED.has(ex.kind) || ('tiles' in ex ? answer.length > 0 : choice !== null);

  function check() {
    let ok: boolean;
    switch (ex.kind) {
      case 'letter_pick': ok = choice === ex.item.letter; break;
      case 'picture_pick': ok = choice === ex.item.id; break;
      case 'to_lang': ok = checkTranslation(answer, ex.item[lang]); break;
      case 'to_sanskrit': ok = checkSanskrit(answer, ex.item); break;
      default: return next();
    }
    setResult(ok ? 'right' : 'wrong');
    setScore((sc) => (ok ? { ...sc, right: sc.right + 1 } : { ...sc, wrong: sc.wrong + 1 }));
  }

  function next() {
    if (result === 'wrong') setQueue((q) => [...q, ex]); // mistakes come back at the end; no hearts
    setPos((p) => p + 1);
    setPicked([]);
    setChoice(null);
    setResult(null);
    setShowWhy(false);
    setWordTip(null);
  }

  const sentence = 'item' in ex && 'words' in ex.item ? (ex.item as SentenceItem) : null;

  return (
    <SafeAreaView style={s.fill}>
      <View style={s.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} hitSlop={12}>
          <T bold style={{ fontSize: 24, color: colors.muted }}>✕</T>
        </Pressable>
        <View style={s.progress}>
          <View style={[s.progressFill, { width: `${(100 * pos) / queue.length}%` }]} />
        </View>
      </View>
      {isDraft && (
        <View style={{ paddingHorizontal: 16 }}>
          <Pill label={t.draft} color="#92400E" bg={colors.saffronLight} />
        </View>
      )}

      <ScrollView contentContainerStyle={s.body}>
        {ex.kind === 'letter_intro' && (
          <View style={[s.center, { gap: 8 }]}>
            <T bold style={{ color: colors.muted }}>{t.newLetter}</T>
            <T style={{ fontSize: 120, lineHeight: 170 }}>{ex.item.letter}</T>
            <T bold style={{ fontSize: 28 }}>{ex.item.iast}</T>
            <T style={{ fontSize: 18, textAlign: 'center' }}>{ex.item[lang]}</T>
            <T style={{ color: colors.muted }}>🔈 {t.audioSoon}</T>
          </View>
        )}

        {ex.kind === 'contrast' && (
          <View style={[s.center, { gap: 12 }]}>
            <T bold style={{ fontSize: 20 }}>{t.compare}</T>
            <View style={{ flexDirection: 'row', gap: 24 }}>
              {ex.item.pair.map((l) => (
                <View key={l} style={s.letterCard}>
                  <T style={{ fontSize: 72, lineHeight: 110 }}>{l}</T>
                </View>
              ))}
            </View>
            <T style={{ fontSize: 18 }}>{ex.item[lang]}</T>
            <T style={{ color: colors.muted }}>🔈 {t.audioSoon}</T>
          </View>
        )}

        {ex.kind === 'letter_pick' && (
          <View style={{ gap: 16 }}>
            <T bold style={{ fontSize: 22 }}>{t.whichLetter} “{ex.item.iast}”?</T>
            <T style={{ color: colors.muted }}>{ex.item[lang]}</T>
            <View style={s.grid}>
              {ex.options.map((l) => (
                <Pressable
                  key={l}
                  accessibilityRole="button"
                  accessibilityLabel={l}
                  onPress={() => !result && setChoice(l)}
                  style={[s.option, choice === l && s.optionPicked]}>
                  <T style={{ fontSize: 56, lineHeight: 84 }}>{l}</T>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {ex.kind === 'picture_pick' && (
          <View style={{ gap: 16 }}>
            <T bold style={{ fontSize: 22 }}>{t.whichPicture}</T>
            <View>
              <T bold style={{ fontSize: 34 }}>{ex.item.sa}</T>
              {roman && <T style={{ color: colors.muted }}>{ex.item.sa_iast}</T>}
            </View>
            <View style={s.grid}>
              {ex.options.map((o) => (
                <Pressable
                  key={o.id}
                  accessibilityRole="button"
                  accessibilityLabel={o[lang][0]}
                  onPress={() => !result && setChoice(o.id)}
                  style={[s.option, choice === o.id && s.optionPicked]}>
                  <T style={{ fontSize: 64, lineHeight: 90 }}>{o.picture}</T>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {ex.kind === 'to_lang' && (
          <View style={{ gap: 14 }}>
            <T bold style={{ fontSize: 22 }}>{t.translate}</T>
            <View style={s.sentence}>
              {tokens(ex.item.sa).map((tok, i) => (
                <Pressable key={i} accessibilityRole="button" onPress={() => setWordTip(wordTip === i ? null : i)}>
                  <T style={[s.saWord, wordTip === i && { backgroundColor: colors.greenLight }]}>{tok}</T>
                </Pressable>
              ))}
            </View>
            {roman && <T style={{ color: colors.muted, marginTop: -8 }}>{ex.item.sa_iast}</T>}
            {wordTip !== null && ex.item.words[wordTip] ? (
              <View style={s.wordTip}>
                <T bold>{ex.item.words[wordTip].w} · {meaning(ex.item.words[wordTip], lang)}</T>
                <T style={{ color: colors.muted }}>{grammar(ex.item.words[wordTip], lang)}</T>
              </View>
            ) : (
              <T style={{ color: colors.muted, fontSize: 13 }}>{t.tapWord}</T>
            )}
            <TileBoard tiles={ex.tiles} picked={picked} setPicked={setPicked} locked={!!result} />
          </View>
        )}

        {ex.kind === 'to_sanskrit' && (
          <View style={{ gap: 14 }}>
            <T bold style={{ fontSize: 22 }}>{t.toSanskrit}</T>
            <T style={{ fontSize: 22 }}>{ex.item[lang][0]}</T>
            <TileBoard tiles={ex.tiles} picked={picked} setPicked={setPicked} locked={!!result} big />
          </View>
        )}
      </ScrollView>

      <View style={[s.footer, result === 'right' && { backgroundColor: colors.greenLight }, result === 'wrong' && { backgroundColor: colors.redLight }]}>
        {result && (
          <View style={{ gap: 6 }}>
            <T bold style={{ fontSize: 20, color: result === 'right' ? colors.greenDark : colors.red }}>
              {result === 'right' ? `✓ ${t.correct}` : `✗ ${t.wrong}`}
            </T>
            {result === 'wrong' && <T style={{ fontSize: 18 }}>{solution(ex, lang)}</T>}
            {result === 'right' && ex.kind === 'to_sanskrit' && answer.join(' ') !== tokens(ex.item.sa).join(' ') && (
              <T>{t.alsoCorrect} {ex.item.sa}</T>
            )}
            {sentence && (
              <Pressable accessibilityRole="button" onPress={() => setShowWhy(!showWhy)}>
                <T bold style={{ color: colors.greenDark, textDecorationLine: 'underline' }}>{t.why}</T>
              </Pressable>
            )}
            {showWhy && sentence?.words.map((w, i) => (
              <T key={i} style={{ fontSize: 15 }}>
                <T bold style={{ fontSize: 15 }}>{w.w}</T>{roman ? ` (${w.iast})` : ''} — {meaning(w, lang)} · {grammar(w, lang)}
              </T>
            ))}
          </View>
        )}
        <Button
          label={result || !GRADED.has(ex.kind) ? t.next : t.check}
          tone={result === 'wrong' ? 'red' : 'green'}
          disabled={!ready}
          onPress={result || !GRADED.has(ex.kind) ? next : check}
        />
      </View>
    </SafeAreaView>
  );
}

function solution(ex: Exercise, lang: 'en' | 'hi'): string {
  switch (ex.kind) {
    case 'letter_pick': return ex.item.letter;
    case 'picture_pick': return `${ex.item.picture} ${ex.item.sa}`;
    case 'to_lang': return ex.item[lang][0];
    case 'to_sanskrit': return ex.item.sa;
    default: return '';
  }
}

function TileBoard({ tiles, picked, setPicked, locked, big }: {
  tiles: string[]; picked: number[]; setPicked: (p: number[]) => void; locked: boolean; big?: boolean;
}) {
  return (
    <View style={{ gap: 18 }}>
      <View style={s.answerLine}>
        {picked.map((i, n) => (
          <Tile key={`${i}-${n}`} big={big} label={tiles[i]} onPress={() => !locked && setPicked(picked.filter((_, k) => k !== n))} />
        ))}
      </View>
      <View style={s.bank}>
        {tiles.map((tile, i) => (
          <Tile key={i} big={big} label={tile} used={picked.includes(i)} onPress={() => !locked && setPicked([...picked, i])} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  progress: { flex: 1, height: 16, borderRadius: 8, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.green, borderRadius: 8 },
  body: { padding: 16, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  option: {
    width: '46%',
    minHeight: 110,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionPicked: { borderColor: colors.green, backgroundColor: colors.greenLight },
  letterCard: { padding: 12, borderRadius: 16, borderWidth: 2, borderColor: colors.line, minWidth: 110, alignItems: 'center' },
  sentence: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  saWord: { fontSize: 28, lineHeight: 44, borderBottomWidth: 2, borderColor: colors.line, borderStyle: 'dashed', paddingHorizontal: 2 },
  wordTip: { backgroundColor: colors.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.line },
  answerLine: { flexDirection: 'row', flexWrap: 'wrap', minHeight: 64, borderBottomWidth: 2, borderColor: colors.line, paddingBottom: 6 },
  bank: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  footer: { padding: 16, gap: 12, borderTopWidth: 2, borderColor: colors.line },
});
