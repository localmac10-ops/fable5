// User-facing strings owned by the progress engine (English and Hindi).

import type { Lang, Localized } from '../types.ts';
import type { Quest } from './model.ts';

/** Title of a daily quest, e.g. "Earn 20 XP". */
export function questTitle(q: Pick<Quest, 'kind' | 'target'>, lang: Lang): string {
  const n = q.target;
  switch (q.kind) {
    case 'xp':
      return lang === 'hi' ? `${n} XP कमाएँ` : `Earn ${n} XP`;
    case 'levels':
      return lang === 'hi' ? `${n} स्तर पूरे करें` : `Finish ${n} levels`;
    case 'perfect':
      return lang === 'hi' ? 'बिना किसी गलती के एक सत्र पूरा करें' : 'Finish a session with no mistakes';
    case 'review':
      return lang === 'hi' ? 'एक अभ्यास सत्र करें' : 'Do a practice session';
  }
}

export const progressStrings: Record<
  'streakFreeze' | 'freezeUsed' | 'freezeEarned' | 'goalReached' | 'gems' | 'wordsLearned',
  Localized
> = {
  streakFreeze: { en: 'Streak freeze', hi: 'स्ट्रीक फ़्रीज़' },
  freezeUsed: { en: 'A streak freeze kept your streak safe.', hi: 'स्ट्रीक फ़्रीज़ ने आपकी स्ट्रीक बचा ली।' },
  freezeEarned: { en: 'You earned a streak freeze!', hi: 'आपने एक स्ट्रीक फ़्रीज़ अर्जित किया!' },
  goalReached: { en: 'Daily goal reached!', hi: 'आज का लक्ष्य पूरा!' },
  gems: { en: 'Ratna', hi: 'रत्न' },
  wordsLearned: { en: 'Words learned', hi: 'सीखे गए शब्द' },
};
