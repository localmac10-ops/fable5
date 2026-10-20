// Shows one exercise: picks the component for its kind.

import type { Answer, Exercise, LessonStrings } from '@/lib/lesson';
import type { Lang } from '@/lib/types';

import { Contrast } from './exercises/Contrast';
import { FillEnding } from './exercises/FillEnding';
import { LetterIntro } from './exercises/LetterIntro';
import { LetterPick } from './exercises/LetterPick';
import { MatchPairs } from './exercises/MatchPairs';
import { PicturePick } from './exercises/PicturePick';
import { SyllableBuild } from './exercises/SyllableBuild';
import { ToLang } from './exercises/ToLang';
import { ToSanskrit } from './exercises/ToSanskrit';
import { TypeLang } from './exercises/TypeLang';
import { TypeSanskrit } from './exercises/TypeSanskrit';

type Props = {
  ex: Exercise;
  lang: Lang;
  romanize: boolean;
  kid: boolean;
  t: LessonStrings;
  locked: boolean;
  onAnswer(a: Answer | null): void;
  onSubmit(): void;
};

export function ExerciseView({ ex, ...rest }: Props) {
  switch (ex.kind) {
    case 'letter_intro':
      return <LetterIntro ex={ex} {...rest} />;
    case 'letter_pick':
      return <LetterPick ex={ex} {...rest} />;
    case 'contrast':
      return <Contrast ex={ex} {...rest} />;
    case 'syllable_build':
      return <SyllableBuild ex={ex} {...rest} />;
    case 'picture_pick':
      return <PicturePick ex={ex} {...rest} />;
    case 'to_lang':
      return <ToLang ex={ex} {...rest} />;
    case 'to_sanskrit':
      return <ToSanskrit ex={ex} {...rest} />;
    case 'type_lang':
      return <TypeLang ex={ex} {...rest} />;
    case 'type_sanskrit':
      return <TypeSanskrit ex={ex} {...rest} />;
    case 'fill_ending':
      return <FillEnding ex={ex} {...rest} />;
    case 'match_pairs':
      return <MatchPairs ex={ex} {...rest} />;
  }
}
