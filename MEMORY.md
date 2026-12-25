# Project memory

Read this before changing anything. It holds what was decided, what is true today and what is not
yet true, so that work continues from facts instead of guesses. If a fact here is out of date,
correct it in the same commit as the change that made it so. Never put personal details, keys or
passwords in this file: the repository is public.

## What Shuka is

Shuka (शुकः, the parrot) is a free, non-profit app that teaches Sanskrit from zero, in English,
Hindi, Marathi and Punjabi. No ads, no payments. First learners: adults and school students of 11 to 16. The
course is a journey across India with the same few travellers (Ravi, Mira, Lata, Arjuna, Kabira) and Shuka.

One codebase (`app/`, Expo) makes the web app and the Android app. No iOS release for now.

## Decisions

| Topic | Decision |
|---|---|
| Money | Zero budget. No paid services, no paid images or audio. |
| Licence | Code MIT; lessons CC BY-NC-SA 4.0. Only old, out-of-copyright texts are quoted. |
| Learner data | Kept on the device. Optional sync by a code (Supabase free plan). No accounts, no names. |
| Devotional content | Only where the learner opts in. Lines of wisdom from old texts are fine in lessons. |
| Script | Sanskrit in Devanagari. Reading help in the learner's own script. |
| Design | The maintainer has left style choices to the builder: pick one good way and go on. |
| Voice | No audio yet. A computer voice may be added only after a Sanskrit speaker has approved it. |
| Order of work | Sections 5, 6 and 7 and Kids World (built), then the languages, one pull request each: Marathi (built), Punjabi (built), Telugu, Bengali. Sections 6 and 7 are the reading shelves. |

## Rules that must not be broken

1. **Never claim a review that did not happen.** No Sanskrit teacher has checked any lesson. Every
   item says `status: draft`, `reviewers: []`, and the app says so too.
2. **Every form is derived.** `tools/content/validate.py` builds each word from its root or stem by
   Pāṇini's rules (vidyut) and compares. A form it cannot build needs an entry in
   `content/exceptions/` with the rule that explains it.
3. **Every word is in the lexicon** (`data/lexicon/`), with a source.
4. **Verses are copied from an edition and checked in a second source**, with the reference shown.
   Never quote from memory.
5. **A lesson uses only words taught by then**, and joined spellings use only joining rules taught by then.
6. **Every text exists in every language of `app/src/lib/langs.ts`** (now English, Hindi, Marathi, Punjabi).
   Touch targets are at least 44 px. Screens hold at 320 px width and at 130% text size.

## The course

| Section | Units | Teaches |
|---|---|---|
| Script | 10 | Letters, vowel signs, joined letters, numerals |
| 1 | 1–10 | First sentences: who, what, where, how many, with whom, plans |
| 2 | 11–20 | Describing, "from", requests, health, the past, "want to", "having done"; the lion and the hare |
| 3 | 21–30 | "Has done", work, the passive, "the one who", money, comparing, "must"; the monkey and the crocodile |
| 4 | 31–40 | "Used to", causatives, "someone", "if I could", compounds, good wishes; the tortoise who talked |
| 5 | 41–50 | Reading real Sanskrit: joined words, the old story past, how a verse works, Gītā 2.47 |
| 6 | 51–60 | Ten old tales: plural and dual in every case, राजन् and आत्मन्, words like मनः, "having" (बुद्धिमान्), doers (वक्ता), "would have" (अभविष्यत्), यथाशक्ति |
| 7 | 61–70 | The library of old books: जिज्ञासा, numbers and शून्यम्, -ज and -स्थ, सु-/दुः-/अन्-, यद्यपि … तथापि, मा भूत्, यस्मिन्/येन, reading a play, comparing with -तर |
| Kids World | 30 | 1–12: pictures and first words. 13–30: short sentences and a picture book each |

Counts and what is unchecked: `docs/v1-status.md`.

### How joined text works (Section 5)

- `sa` always keeps the words apart. `joined` is the same sentence as books print it.
- `tools/content/sandhi.py` holds the joining rules and is tested against printed lines of the Gītā,
  Raghuvaṃśa and others. The validator refuses a `joined` that differs from the rules.
- `joins:` in a unit lists the rules it teaches. Sentences and stories may use only rules taught so
  far; quoted verses may use any.
- Two exercises practise it: *split* (joined line → separate words) and *join* (two words → joined).

### Picture books (Kids World)

- A story line has `picture:` (1–3 emoji) instead of `who:`; question options may have one too.
- Kids units use only words taught by then in Kids World, never words from the main course.
- Kids World shows Sanskrit words apart: no `joined`. A new picture needs `npm run build:art`.
- Its old lines are lines the main course already uses (`same_as: adult-u04` in a draft).

### Languages

- English and Hindi are in the unit files. Marathi and Punjabi are in `content/translations/mr/` and `pa/`:
  a file per unit and `words.tsv` for word meanings. The validator merges them and refuses any gap, so
  **a new or changed lesson needs its Marathi and Punjabi in the same commit**.
- No native speaker has checked the Marathi or the Punjabi. The app says so (`LANG_NOTES`) until someone has.
- Marathi style: adults are तुम्ही, children तू; full stops, not daṇḍas; Latin digits.
- Punjabi style: the standard language in Gurmukhi; adults are ਤੁਸੀਂ, children ਤੂੰ; daṇḍas (।); Latin digits;
  Sanskrit words quoted in an explanation stay in Devanagari. `langTokens` accepts everyday spellings.
- The text font is `app/assets/fonts/ShukaText-*.ttf`: Mukta + Mukta Mahee (Gurmukhi), made by `tools/fonts.py`.
  Neither has Telugu or Bengali: those need another open font added there.
- To add a language: its folder in `content/translations/`, a line in `langs.ts`, then the tables that
  typecheck names. Also look at `langTokens` (spellings to accept), `helpFor`
  in `translit.ts` (reading help to offer first) and `TypeSanskrit` (keyboard).

## Old lines already used

Do not repeat one as a unit's closing verse.
Section 7: Gītā 4.34 · Āryabhaṭīya 2.2, 4.9 · Suśruta समदोषः समाग्निश्च · यद्यपि बहु नाधीषे · Meghadūta 2 · Śākuntalam 1.19 ·
यतो हस्तस्ततो दृष्टिः · माता गुरुतरा भूमेः · गच्छन् पिपीलको याति.
Section 6: Hitopadeśa अल्पानामपि वस्तूनां, मनस्येकं वचस्येकं, बालादपि ग्रहीतव्यं · Pañcatantra 3.104, 5.35, 5.68,
5.95 · गुणी गुणं वेत्ति · Rāmāyaṇa 3.37.2 · Śākuntalam 7.4.
Section 5: Manusmṛti 3.56, 8.15 · Gītā 2.10, 2.23, 2.47 · Rāmāyaṇa 1.2.15 · Pañcatantra 4.1 ·
Cāṇakya Nīti 16.17 · परोपकाराय फलन्ति वृक्षाः · काकः कृष्णः पिकः कृष्णः (in a story).

Earlier: Taittirīya 1.11.1, 1.11.2, 3.7 · Chāndogya 6.8.7 · Muṇḍaka 3.1.6 · Bṛhadāraṇyaka 1.3.28 · Kaṭha 1.3.14 ·
Ṛgveda 1.164.46, 7.66.16, 10.191.2 · Atharvaveda 3.24.5, 12.1.12 · Gītā 2.13, 2.38, 2.50, 3.14, 4.1,
4.39, 5.8, 6.5, 7.3, 18.73 · Mahābhārata 6.2.14, opening of Nala · Kirātārjunīya 1.4 ·
Kumārasambhava 1.1, 5.33 · Hitopadeśa intro 6, book 1 (two), 1.1 · Pañcatantra 1.344, विद्वान् सर्वत्र ·
Vairāgyaśataka 7 · Nītiśataka पापात् निवारयति · Cāṇakya Nīti 3.18 · सर्वे भवन्तु · उद्यमेन हि ·
बुद्धिः यस्य · जननी जन्मभूमिः च.

## How to work

```bash
# lessons (Python; pip install -r tools/requirements.txt)
python tools/content/author.py drafts/a41.txt      # short draft → content/courses/adult/u41-*.yaml
python tools/content/validate.py --export app/src/content/pack.json
python -m unittest discover -s tools/content

# app (in app/)
npm run typecheck && npm test
npm run build:preview                              # one-file web preview in dist-preview/
npm run build:art                                  # after changing pictures
```

- Do not repeat a word inside one sentence: the word tiles need different words. A sentence takes at
  most 24 answers per language.
- The YAML files are the lessons. Drafts for `author.py` are only a quick way to write new units;
  correct an existing unit in its YAML.
- Always commit the new `pack.json` with a lesson change; the checks on GitHub compare them.
- Work on a branch, open a pull request, merge when the checks are green and the maintainer agrees.
- The Android signing key is not in the repository and must never be. Every new APK needs the same
  key and a higher Android version code. Last one: 1.2.0, code 3, 2026-12-25.

## Not done yet

- Review of the Marathi and the Punjabi, each by a native speaker.
- Review by a Sanskrit teacher (letters and a review sheet: `docs/outreach/`).
- Audio.
- A test of the newest sections on a real phone. A new APK comes when the maintainer asks (1.2.0 has all four languages).
- Public web address (Vercel): the maintainer does this later.
