// The drawings as components. All decorative: the text beside them says what matters.

import { memo, useId, useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { PEOPLE, type PersonId } from './people';
import { type PlaceId, SCENES } from './scenes';
import { SHUKA, type ShukaPose } from './shuka';

export type { PersonId } from './people';
export type { PlaceId } from './scenes';

/** Ids inside a drawing are made unique per use: on the web all drawings share one page. */
function useUnique(xml: string): string {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return useMemo(() => xml.replace(/id="([\w-]+)"/g, `id="$1${id}"`).replace(/url\(#([\w-]+)\)/g, `url(#$1${id})`), [xml, id]);
}

export const Shuka = memo(function Shuka({ pose = 'perch', size = 120 }: { pose?: ShukaPose; size?: number }) {
  return <SvgXml xml={SHUKA[pose]} width={(size * 200) / 230} height={size} aria-hidden />;
});

export const Person = memo(function Person({ id, size = 56 }: { id: PersonId; size?: number }) {
  return <SvgXml xml={useUnique(PEOPLE[id])} width={size} height={size} aria-hidden />;
});

/** A place on the journey, filling the width of its container. At least `height` tall; wider screens show the whole scene. */
export const Place = memo(function Place({ id, height, style }: { id: PlaceId; height: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ width: '100%', minHeight: height, aspectRatio: 680 / 280, overflow: 'hidden' }, style]} aria-hidden>
      <SvgXml xml={useUnique(SCENES[id])} width="100%" height="100%" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute' }} />
    </View>
  );
});
