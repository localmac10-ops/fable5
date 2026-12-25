// The languages Shuka teaches in, each by its own name. Every picker, saved profile and string table
// follows this list. The lessons are in content/: English and Hindi in the unit files, any other
// language in content/translations/<lang>/.

export const LANG_NAMES = { en: 'English', hi: 'हिन्दी', mr: 'मराठी', pa: 'ਪੰਜਾਬੀ' } as const;
export type Lang = keyof typeof LANG_NAMES;
export const LANGS = Object.keys(LANG_NAMES) as Lang[];
export const LANG_OPTIONS = LANGS.map((value) => ({ value, label: LANG_NAMES[value] as string }));

/** Shown under the picker while no native speaker has checked a translation. Remove a line only once someone has. */
export const LANG_NOTES: Partial<Record<Lang, string>> = {
  mr: 'हे मराठी भाषांतर अजून कोणत्याही मराठी भाषकाने तपासलेले नाही. काही चुकीचे वाटले तर धड्यातले झेंड्याचे चिन्ह दाबून कळवा.',
  pa: 'ਇਹ ਪੰਜਾਬੀ ਅਨੁਵਾਦ ਅਜੇ ਕਿਸੇ ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲੇ ਨੇ ਨਹੀਂ ਜਾਂਚਿਆ। ਕੁਝ ਗ਼ਲਤ ਲੱਗੇ ਤਾਂ ਪਾਠ ਵਿੱਚ ਝੰਡੀ ਦਾ ਨਿਸ਼ਾਨ ਦਬਾ ਕੇ ਦੱਸੋ।',
};
