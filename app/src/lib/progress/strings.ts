// User-facing strings owned by the progress engine in every language of langs.ts.

import type { Lang, Localized } from '../types.ts';
import type { Quest } from './model.ts';

const QUESTS: Record<Quest['kind'], Localized> = {
  xp: { en: 'Earn {n} XP', hi: '{n} XP कमाएँ', mr: '{n} XP मिळवा' },
  levels: { en: 'Finish {n} levels', hi: '{n} स्तर पूरे करें', mr: '{n} स्तर पूर्ण करा' },
  perfect: { en: 'Finish a session with no mistakes', hi: 'बिना किसी गलती के एक सत्र पूरा करें', mr: 'एकही चूक न करता एक सत्र पूर्ण करा' },
  review: { en: 'Do a practice session', hi: 'एक अभ्यास सत्र करें', mr: 'एक सराव सत्र करा' },
};

/** Title of a daily quest, e.g. "Earn 20 XP". */
export function questTitle(q: Pick<Quest, 'kind' | 'target'>, lang: Lang): string {
  return QUESTS[q.kind][lang].replace('{n}', String(q.target));
}

export const progressStrings: Record<
  'streakFreeze' | 'freezeUsed' | 'freezeEarned' | 'goalReached' | 'gems' | 'wordsLearned',
  Localized
> = {
  streakFreeze: { en: 'Streak freeze', hi: 'स्ट्रीक फ़्रीज़', mr: 'स्ट्रीक फ्रीझ' },
  freezeUsed: { en: 'A streak freeze kept your streak safe.', hi: 'स्ट्रीक फ़्रीज़ ने आपकी स्ट्रीक बचा ली।', mr: 'स्ट्रीक फ्रीझने तुमची स्ट्रीक वाचवली.' },
  freezeEarned: { en: 'You earned a streak freeze!', hi: 'आपने एक स्ट्रीक फ़्रीज़ अर्जित किया!', mr: 'तुम्हाला एक स्ट्रीक फ्रीझ मिळाला!' },
  goalReached: { en: 'Daily goal reached!', hi: 'आज का लक्ष्य पूरा!', mr: 'आजचे ध्येय पूर्ण!' },
  gems: { en: 'Ratna', hi: 'रत्न', mr: 'रत्ने' },
  wordsLearned: { en: 'Words learned', hi: 'सीखे गए शब्द', mr: 'शिकलेले शब्द' },
};
