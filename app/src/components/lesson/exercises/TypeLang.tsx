import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { colors } from '@/components/ui';

import { type ExerciseProps, Prompt, s, SanskritLine } from '../kit';

/** Read Sanskrit, type the translation. */
export function TypeLang({ ex, lang, romanize, kid, t, locked, onAnswer, onSubmit }: ExerciseProps<'type_lang'>) {
  const [text, setText] = useState('');
  return (
    <View style={{ gap: 14 }}>
      <Prompt>{t.typeLang}</Prompt>
      <SanskritLine item={ex.item} lang={lang} romanize={romanize} kid={kid} t={t} />
      <TextInput
        accessibilityLabel={t.typeHere}
        placeholder={t.typeHere}
        placeholderTextColor={colors.muted}
        value={text}
        editable={!locked}
        multiline={false}
        autoCorrect={false}
        spellCheck={false}
        autoComplete="off"
        returnKeyType="done"
        onChangeText={(v) => {
          setText(v);
          onAnswer(v.trim() ? { type: 'text', value: v } : null);
        }}
        onSubmitEditing={onSubmit}
        style={s.input}
      />
    </View>
  );
}
