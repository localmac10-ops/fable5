# Shuka app (v1)

Expo SDK 58 + Expo Router + TypeScript. One codebase for Android, iOS and Web. Local-first: all learner data stays on the device, and no account is needed.

```bash
npm install
npm run web            # or: npm run android / npm run ios (Expo Go)
npm run typecheck
npm test               # all src/**/*.test.ts: engines, answer checking, builders, kids logic
npm run build:web      # static site in dist/ (Vercel config in vercel.json; see docs/launch)
npm run build:preview  # one self-contained HTML file in dist-preview/ (shareable as a Claude Artifact)
```

## What the app does

- **Onboarding:**
  - instruction language (English, Hindi, Marathi or Punjabi);
  - a learner for me, or for my child;
  - can you read Devanagari? (if not, you start on the Akṣara script path);
  - daily goal.
- **Learn:** courses are Sanskrit for Everyone (70 units in seven sections) and Akṣara (10 units). Each unit has a guidebook, and its levels are zig-zag nodes (done / current / locked). You can also:
  - **Jump here?** (test out) to skip ahead;
  - try an optional **unit challenge**;
  - take a **checkpoint** at the end of a section.
- **Lessons:** 13 exercise kinds:
  - letters, sound contrasts and syllables;
  - pictures and match pairs;
  - building a translation with word tiles, in both directions;
  - typing English, Hindi, Marathi or Punjabi (one typo tolerated);
  - typing Sanskrit, on the on-screen Devanagari keyboard or in IAST/ITRANS/Harvard-Kyoto;
  - fill in the right ending;
  - taking a joined line apart into words, and choosing how two words join (from Section 5).

  Answer checking knows Sanskrit:
  - free word order is accepted;
  - म्/ं at a word end count as the same;
  - an ending is never treated as a typo;
  - equally-right answers for an ambiguous prompt are accepted (भवान् / भवती);
  - common name spellings are accepted (Ram/Rāma).

  "Why?" explains each word's grammar. Missed exercises come back once, and there are no hearts. Every exercise has "Report a problem".
- **Practice:**
  - spaced-repetition review (FSRS) of every word, word form and letter learned, plus recent mistakes;
  - a **Words** list with a strength meter.
- **Quests and badges:** three daily quests that earn gems; 14 badges.
- **Profile:**
  - XP, streak and longest streak;
  - streak freezes, earned at 7-day milestones or bought with earned gems (never money);
  - words and letters learned;
  - a 7-day XP chart and a days-learned calendar.
- **Settings:** language, reading help (Roman or another Indian script), daily goal, report history, reset, licenses.
- **Kids World** (ages 5–10):
  - a playful path of 30 units, with a picture book at the end of units 13–30;
  - a sticker for every level and a sticker book;
  - days learned instead of a streak number;
  - a break suggestion after 15 minutes;
  - no typing, no reading help by default, no social features, no tracking.
- **Grown-ups:** a parent gate (PIN or a times-table question) leads to:
  - a dashboard for each child (time, words, letters, units, stickers, recent mistakes);
  - child settings;
  - adding a child;
  - the PIN;
  - switching or deleting profiles.
- **Persistence:** saved to AsyncStorage (localStorage on web), versioned, with field-level recovery from corrupt data.
- **Cloud sync (optional):** off by default. A household sync code opens a cloud copy on Supabase; each sync merges progress from both sides (`src/lib/sync/`, schema in `supabase/migrations/`). Privacy policy at `/privacy`.

All lesson content is a **draft** until human Sanskrit reviewers approve it. A note at the start and in settings says so until then.

## Not built yet

- **Audio:** waiting on volunteer recordings or a TTS that passes the listening test.
- **Speech exercises** (ASR).
- **Daily reminder notifications:** needs a device build.
- **Hindi-medium sequencing:** a cognate-based fast track that skips the script path for Hindi readers.
- **Later PRD items:** leagues, friends, the Śloka track, sandhi exercises, the dictionary.

## Code map

| Path | What |
|---|---|
| `src/app/` | Routes (Expo Router), see `docs/app-architecture.md` |
| `src/lib/progress/` | Learner state: engine, FSRS, streaks, quests, badges, persistence, React store |
| `src/lib/sync/` | Optional cloud sync: sync codes, merge, Supabase RPC client |
| `src/lib/lesson/`, `src/lib/answer.ts` | Exercise builders, session logic, answer checking |
| `src/components/lesson/` | Lesson player, exercise views, Sanskrit keyboard |
| `src/components/screens/`, `src/components/kids/` | Learner screens; kids and parent screens |
| `src/content/pack.json` | Generated content pack (don't edit) |

## Content

`src/content/pack.json` is generated. Don't edit it by hand. Edit `content/` and run:

```bash
python tools/content/validate.py --export app/src/content/pack.json
```
