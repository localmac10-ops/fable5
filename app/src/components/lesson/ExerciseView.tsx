// Shows one exercise: picks the component for its kind.

import type { Answer, Exercise, LessonStrings } from '@/lib/lesson';
import type { HelpScript } from '@/lib/translit';
import type { Lang } from '@/lib/types';

import { Contrast } from './exercises/Contrast';
import { FillEnding } from './exercises/FillEnding';
import { Join, Split } from './exercises/Joining';
import { LetterIntro } from './exercises/LetterIntro';
import { LetterPick } from './exercises/LetterPick';
import { MatchPairs } from './exercises/MatchPairs';
import { PicturePick } from './exercises/PicturePick';
import { Question, StoryRead, VerseRead } from './exercises/Story';
import { SyllableBuild } from './exercises/SyllableBuild';
import { Teach, Tip } from './exercises/Teach';
import { ToLang } from './exercises/ToLang';
import { ToSanskrit } from './exercises/ToSanskrit';
import { TypeLang } from './exercises/TypeLang';
import { TypeSanskrit } from './exercises/TypeSanskrit';

type Props = {
  ex: Exercise;
  lang: Lang;
  romanize: HelpScript | false;
  kid: boolean;
  t: LessonStrings;
  locked: boolean;
  onAnswer(a: Answer | null): void;
  onSubmit(): void;
};

export function ExerciseView({ ex, ...rest }: Props) {
  switch (ex.kind) {
    case 'tip':
      return <Tip ex={ex} {...rest} />;
    case 'teach':
      return <Teach ex={ex} {...rest} />;
    case 'story':
      return <StoryRead ex={ex} {...rest} />;
    case 'question':
      return <Question ex={ex} {...rest} />;
    case 'verse':
      return <VerseRead ex={ex} {...rest} />;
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
    case 'split':
      return <Split ex={ex} {...rest} />;
    case 'join':
      return <Join ex={ex} {...rest} />;
    case 'match_pairs':
      return <MatchPairs ex={ex} {...rest} />;
  }
}
