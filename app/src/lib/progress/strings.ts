// User-facing strings owned by the progress engine in every language of langs.ts.

import type { Lang, Localized } from '../types.ts';
import type { Quest } from './model.ts';

const QUESTS: Record<Quest['kind'], Localized> = {
  xp: { en: 'Earn {n} XP', hi: '{n} XP कमाएँ', mr: '{n} XP मिळवा', pa: '{n} XP ਕਮਾਓ' },
  levels: { en: 'Finish {n} levels', hi: '{n} स्तर पूरे करें', mr: '{n} स्तर पूर्ण करा', pa: '{n} ਪੱਧਰ ਪੂਰੇ ਕਰੋ' },
  perfect: { en: 'Finish a session with no mistakes', hi: 'बिना किसी गलती के एक सत्र पूरा करें', mr: 'एकही चूक न करता एक सत्र पूर्ण करा', pa: 'ਬਿਨਾਂ ਗ਼ਲਤੀ ਤੋਂ ਇੱਕ ਸੈਸ਼ਨ ਪੂਰਾ ਕਰੋ' },
  review: { en: 'Do a practice session', hi: 'एक अभ्यास सत्र करें', mr: 'एक सराव सत्र करा', pa: 'ਅਭਿਆਸ ਦਾ ਇੱਕ ਸੈਸ਼ਨ ਕਰੋ' },
};

/** Title of a daily quest, e.g. "Earn 20 XP". */
export function questTitle(q: Pick<Quest, 'kind' | 'target'>, lang: Lang): string {
  return QUESTS[q.kind][lang].replace('{n}', String(q.target));
}

export const progressStrings: Record<
  'streakFreeze' | 'freezeUsed' | 'freezeEarned' | 'goalReached' | 'gems' | 'wordsLearned',
  Localized
> = {
  streakFreeze: { en: 'Streak freeze', hi: 'स्ट्रीक फ़्रीज़', mr: 'स्ट्रीक फ्रीझ', pa: 'ਲੜੀ ਬਚਾਓ' },
  freezeUsed: { en: 'A streak freeze kept your streak safe.', hi: 'स्ट्रीक फ़्रीज़ ने आपकी स्ट्रीक बचा ली।', mr: 'स्ट्रीक फ्रीझने तुमची स्ट्रीक वाचवली.', pa: '"ਲੜੀ ਬਚਾਓ" ਨੇ ਤੁਹਾਡੀ ਲੜੀ ਬਚਾ ਲਈ।' },
  freezeEarned: { en: 'You earned a streak freeze!', hi: 'आपने एक स्ट्रीक फ़्रीज़ अर्जित किया!', mr: 'तुम्हाला एक स्ट्रीक फ्रीझ मिळाला!', pa: 'ਤੁਹਾਨੂੰ ਇੱਕ "ਲੜੀ ਬਚਾਓ" ਮਿਲਿਆ!' },
  goalReached: { en: 'Daily goal reached!', hi: 'आज का लक्ष्य पूरा!', mr: 'आजचे ध्येय पूर्ण!', pa: 'ਅੱਜ ਦਾ ਟੀਚਾ ਪੂਰਾ!' },
  gems: { en: 'Ratna', hi: 'रत्न', mr: 'रत्ने', pa: 'ਰਤਨ' },
  wordsLearned: { en: 'Words learned', hi: 'सीखे गए शब्द', mr: 'शिकलेले शब्द', pa: 'ਸਿੱਖੇ ਸ਼ਬਦ' },
};
