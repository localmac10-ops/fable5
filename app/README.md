# Shuka app (Phase 0 prototype)

Expo SDK 58 + Expo Router + TypeScript. One codebase for Android, iOS and Web.

```bash
npm install
npm run web          # or: npm run android / npm run ios (Expo Go)
npm run typecheck
npm test             # answer checking, lesson building, explanations
npm run build:web    # static site in dist/ (deployable to GitHub Pages / Cloudflare Pages)
npm run build:preview  # one self-contained HTML file in dist-preview/ (shareable as a Claude Artifact)
```

## What the prototype does

- **Home:** pick a course (Sanskrit for Everyone, Akṣara script path, Kids World). Switch the UI between English and Hindi. Toggle IAST romanization; kids never see it by default.
- **Path:** the course's units, each with its "Before you start" tip.
- **Lessons:** built from `src/content/pack.json`.
  - Exercises: letter intro, letter quiz, sound contrast, picture choice, read-Sanskrit → build English/Hindi, read English/Hindi → build Sanskrit.
  - Sanskrit answers accept **any word order** when the item is `word_order: free`. A wrong ending is always wrong, never a "typo".
  - Tap any Sanskrit word to see its meaning and grammar.
  - After answering, **Why?** explains every word: gender, case, number; tense, person.
  - Mistakes come back at the end of the lesson. There are no hearts or energy.
- A "Sample content · not yet reviewed" label shows on any lesson containing unapproved items.

## Not in the prototype yet

- Audio: waiting on volunteer recordings or a TTS that passes the listening test.
- Speech exercises.
- Saved progress and accounts (state is in memory).
- Spaced repetition.
- Streak logic beyond a placeholder.

## Content

`src/content/pack.json` is generated. Don't edit it by hand. Edit `content/` and run:

```bash
python tools/content/validate.py --export app/src/content/pack.json
```
