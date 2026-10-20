import { View } from 'react-native';

import { type ExerciseProps, Prompt, SanskritLine, TileBoard } from '../kit';

/** Read Sanskrit, build the English/Hindi translation from tiles. */
export function ToLang({ ex, lang, romanize, kid, t, locked, onAnswer }: ExerciseProps<'to_lang'>) {
  return (
    <View style={{ gap: 14 }}>
      <Prompt kid={kid}>{t.translate}</Prompt>
      <SanskritLine item={ex.item} lang={lang} romanize={romanize} kid={kid} t={t} />
      <TileBoard
        tiles={ex.tiles}
        locked={locked}
        kid={kid}
        t={t}
        onChange={(v) => onAnswer(v.length ? { type: 'tiles', value: v } : null)}
      />
    </View>
  );
}
