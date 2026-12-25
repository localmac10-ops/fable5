// Achievements. Each badge is awarded once (ProfileProgress.badges: id → earned at, ms).
// `audience` lets screens show only the badges a profile can earn: kids get no streak
// badges (no streak pressure, PRD §7–8) and only kids collect stickers.

import type { Localized, Unit } from '../types.ts';
import { wordsLearned } from './fsrs.ts';
import type { Profile, ProfileProgress } from './model.ts';

export type BadgeAudience = 'all' | 'adult' | 'kid';

export type Badge = { id: string; icon: string; name: Localized; desc: Localized; audience: BadgeAudience };

type Ctx = { p: ProfileProgress; profile: Profile; units: Unit[] };

const courseComplete = (ctx: Ctx, course: Unit['course']) => {
  const units = ctx.units.filter((u) => u.course === course);
  return units.length > 0 && units.every((u) => ctx.p.units[u.unit]?.completed);
};

const RULES: Record<string, (ctx: Ctx) => boolean> = {
  'first-session': ({ p }) => p.sessions >= 1,
  'streak-3': ({ p }) => p.streak.current >= 3,
  'streak-7': ({ p }) => p.streak.current >= 7,
  'streak-30': ({ p }) => p.streak.current >= 30,
  'perfect-1': ({ p }) => p.perfectSessions >= 1,
  'perfect-10': ({ p }) => p.perfectSessions >= 10,
  'words-50': ({ p }) => wordsLearned(p) >= 50,
  'words-200': ({ p }) => wordsLearned(p) >= 200,
  'akshara-complete': (ctx) => courseComplete(ctx, 'akshara'),
  'checkpoint-adult-1': ({ p }) => !!p.checkpoints['adult:1'],
  dvivacana: ({ p }) => !!p.units['adult-u08']?.completed,
  'challenge-1': ({ p }) => Object.values(p.units).some((u) => u.challengeDone),
  'stickers-5': ({ p }) => p.stickers.length >= 5,
  'stickers-20': ({ p }) => p.stickers.length >= 20,
};

export const BADGES: Badge[] = [
  {
    id: 'first-session',
    icon: '🌱',
    audience: 'all',
    name: { en: 'First steps', hi: 'पहला कदम', mr: 'पहिले पाऊल', pa: 'ਪਹਿਲਾ ਕਦਮ' },
    desc: { en: 'Finish your first session.', hi: 'अपना पहला सत्र पूरा करें।', mr: 'तुमचे पहिले सत्र पूर्ण करा.', pa: 'ਆਪਣਾ ਪਹਿਲਾ ਸੈਸ਼ਨ ਪੂਰਾ ਕਰੋ।' },
  },
  {
    id: 'streak-3',
    icon: '🔥',
    audience: 'adult',
    name: { en: 'On a roll', hi: 'लगातार अभ्यास', mr: 'सलग सराव', pa: 'ਲਗਾਤਾਰ ਅਭਿਆਸ' },
    desc: { en: 'Practise 3 days in a row.', hi: 'लगातार 3 दिन अभ्यास करें।', mr: 'सलग 3 दिवस सराव करा.', pa: 'ਲਗਾਤਾਰ 3 ਦਿਨ ਅਭਿਆਸ ਕਰੋ।' },
  },
  {
    id: 'streak-7',
    icon: '🪔',
    audience: 'adult',
    name: { en: 'A week of practice', hi: 'अभ्यास का सप्ताह', mr: 'सरावाचा आठवडा', pa: 'ਅਭਿਆਸ ਦਾ ਹਫ਼ਤਾ' },
    desc: { en: 'Practise 7 days in a row.', hi: 'लगातार 7 दिन अभ्यास करें।', mr: 'सलग 7 दिवस सराव करा.', pa: 'ਲਗਾਤਾਰ 7 ਦਿਨ ਅਭਿਆਸ ਕਰੋ।' },
  },
  {
    id: 'streak-30',
    icon: '🏔️',
    audience: 'adult',
    name: { en: 'Tapasvī', hi: 'तपस्वी', mr: 'तपस्वी', pa: 'ਤਪੱਸਵੀ' },
    desc: { en: 'Practise 30 days in a row.', hi: 'लगातार 30 दिन अभ्यास करें।', mr: 'सलग 30 दिवस सराव करा.', pa: 'ਲਗਾਤਾਰ 30 ਦਿਨ ਅਭਿਆਸ ਕਰੋ।' },
  },
  {
    id: 'perfect-1',
    icon: '🎯',
    audience: 'all',
    name: { en: 'Flawless', hi: 'निर्दोष', mr: 'निर्दोष', pa: 'ਬਿਨਾਂ ਗ਼ਲਤੀ' },
    desc: { en: 'Finish a session without a single mistake.', hi: 'बिना एक भी गलती के एक सत्र पूरा करें।', mr: 'एकही चूक न करता एक सत्र पूर्ण करा.', pa: 'ਇੱਕ ਵੀ ਗ਼ਲਤੀ ਤੋਂ ਬਿਨਾਂ ਇੱਕ ਸੈਸ਼ਨ ਪੂਰਾ ਕਰੋ।' },
  },
  {
    id: 'perfect-10',
    icon: '💎',
    audience: 'all',
    name: { en: 'Ten flawless sessions', hi: 'दस निर्दोष सत्र', mr: 'दहा निर्दोष सत्रे', pa: 'ਬਿਨਾਂ ਗ਼ਲਤੀ ਦਸ ਸੈਸ਼ਨ' },
    desc: { en: 'Finish 10 sessions without a mistake.', hi: '10 सत्र बिना गलती के पूरे करें।', mr: '10 सत्रे चूक न करता पूर्ण करा.', pa: '10 ਸੈਸ਼ਨ ਬਿਨਾਂ ਗ਼ਲਤੀ ਤੋਂ ਪੂਰੇ ਕਰੋ।' },
  },
  {
    id: 'words-50',
    icon: '📚',
    audience: 'all',
    name: { en: '50 words', hi: '50 शब्द', mr: '50 शब्द', pa: '50 ਸ਼ਬਦ' },
    desc: { en: 'Learn 50 Sanskrit words.', hi: 'संस्कृत के 50 शब्द सीखें।', mr: 'संस्कृतचे 50 शब्द शिका.', pa: 'ਸੰਸਕ੍ਰਿਤ ਦੇ 50 ਸ਼ਬਦ ਸਿੱਖੋ।' },
  },
  {
    id: 'words-200',
    icon: '📖',
    audience: 'all',
    name: { en: 'Śabdakośa', hi: 'शब्दकोश', mr: 'शब्दकोश', pa: 'ਸ਼ਬਦਕੋਸ਼' },
    desc: { en: 'Learn 200 Sanskrit words.', hi: 'संस्कृत के 200 शब्द सीखें।', mr: 'संस्कृतचे 200 शब्द शिका.', pa: 'ਸੰਸਕ੍ਰਿਤ ਦੇ 200 ਸ਼ਬਦ ਸਿੱਖੋ।' },
  },
  {
    id: 'akshara-complete',
    icon: '✍️',
    audience: 'adult', // the kids course has no Akṣara path
    name: { en: 'Akṣara master', hi: 'अक्षर-पारंगत', mr: 'अक्षर-पारंगत', pa: 'ਅੱਖਰਾਂ ਦਾ ਮਾਹਰ' },
    desc: { en: 'Finish the Akṣara (script) course.', hi: 'अक्षर (लिपि) पाठ्यक्रम पूरा करें।', mr: 'अक्षर (लिपी) अभ्यासक्रम पूर्ण करा.', pa: 'ਅੱਖਰ (ਲਿਪੀ) ਕੋਰਸ ਪੂਰਾ ਕਰੋ।' },
  },
  {
    id: 'checkpoint-adult-1',
    icon: '🚩',
    audience: 'adult',
    name: { en: 'Section 1 passed', hi: 'खंड 1 उत्तीर्ण', mr: 'भाग 1 उत्तीर्ण', pa: 'ਭਾਗ 1 ਪਾਸ' },
    desc: { en: 'Pass the Section 1 checkpoint.', hi: 'खंड 1 की जाँच-परीक्षा पास करें।', mr: 'भाग 1 ची चाचणी उत्तीर्ण व्हा.', pa: 'ਭਾਗ 1 ਦਾ ਟੈਸਟ ਪਾਸ ਕਰੋ।' },
  },
  {
    id: 'dvivacana',
    icon: '👥',
    audience: 'adult',
    name: { en: 'Dvivacana', hi: 'द्विवचन', mr: 'द्विवचन', pa: 'ਦੋਵਚਨ' },
    desc: { en: 'Finish the unit on the dual number (forms for two).', hi: 'द्विवचन (दो के लिए रूप) वाली इकाई पूरी करें।', mr: 'द्विवचनाचा (दोघांसाठीची रूपे) घटक पूर्ण करा.', pa: 'ਦੋਵਚਨ (ਦੋ ਲਈ ਰੂਪ) ਵਾਲੀ ਇਕਾਈ ਪੂਰੀ ਕਰੋ।' },
  },
  {
    id: 'challenge-1',
    icon: '🧗',
    audience: 'adult',
    name: { en: 'Challenge accepted', hi: 'चुनौती स्वीकार', mr: 'आव्हान स्वीकारले', pa: 'ਚੁਣੌਤੀ ਮਨਜ਼ੂਰ' },
    desc: { en: 'Finish a unit challenge.', hi: 'किसी इकाई की चुनौती पूरी करें।', mr: 'कोणत्याही घटकाचे आव्हान पूर्ण करा.', pa: 'ਕਿਸੇ ਇਕਾਈ ਦੀ ਚੁਣੌਤੀ ਪੂਰੀ ਕਰੋ।' },
  },
  {
    id: 'stickers-5',
    icon: '⭐',
    audience: 'kid',
    name: { en: 'Sticker collector', hi: 'स्टिकर जमा करने वाले', mr: 'स्टिकर जमवणारे', pa: 'ਸਟਿੱਕਰ ਜੋੜਨ ਵਾਲੇ' },
    desc: { en: 'Collect 5 stickers.', hi: '5 स्टिकर इकट्ठे करें।', mr: '5 स्टिकर जमवा.', pa: '5 ਸਟਿੱਕਰ ਇਕੱਠੇ ਕਰੋ।' },
  },
  {
    id: 'stickers-20',
    icon: '🎨',
    audience: 'kid',
    name: { en: 'Sticker book star', hi: 'स्टिकर-पुस्तिका सितारा', mr: 'स्टिकर-वहीचा तारा', pa: 'ਸਟਿੱਕਰ-ਕਾਪੀ ਦਾ ਤਾਰਾ' },
    desc: { en: 'Collect 20 stickers.', hi: '20 स्टिकर इकट्ठे करें।', mr: '20 स्टिकर जमवा.', pa: '20 ਸਟਿੱਕਰ ਇਕੱਠੇ ਕਰੋ।' },
  },
];

/** Badges this kind of profile can earn (for the badges screen). */
export function badgesFor(kind: Profile['kind']): Badge[] {
  return BADGES.filter((b) => b.audience === 'all' || b.audience === (kind === 'kid' ? 'kid' : 'adult'));
}

/** Award every badge whose rule now holds and that was not earned before. */
export function awardBadges(
  p: ProfileProgress,
  profile: Profile,
  units: Unit[],
  now: Date,
): { progress: ProfileProgress; earned: string[] } {
  const ctx: Ctx = { p, profile, units };
  const earned = badgesFor(profile.kind)
    .filter((b) => p.badges[b.id] === undefined && RULES[b.id]?.(ctx))
    .map((b) => b.id);
  if (earned.length === 0) return { progress: p, earned };
  const badges = { ...p.badges };
  for (const id of earned) badges[id] = now.getTime();
  return { progress: { ...p, badges }, earned };
}
