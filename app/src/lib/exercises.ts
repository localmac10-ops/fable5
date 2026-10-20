// Moved to src/lib/lesson/. Kept so older imports keep working.

import type { Lang, Unit } from './types.ts';
import { buildLevel } from './lesson/build.ts';
import { levelCount } from './plan.ts';
import type { Exercise } from './lesson/exercise.ts';

export { type Exercise, shuffle } from './lesson/exercise.ts';

/** Every level of a unit, in order (the prototype played a whole unit as one lesson). */
export function buildLesson(unit: Unit, lang: Lang, kid = unit.course === 'kids'): Exercise[] {
  return Array.from({ length: levelCount(unit) }, (_, l) => buildLevel(unit, l, lang, kid)).flat();
}
