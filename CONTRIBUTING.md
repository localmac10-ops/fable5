# Contributing to Shuka

Shuka is a free, nonprofit Sanskrit course with zero budget. Everything depends on volunteers. Thank you!

You can help in three ways:

1. **Sanskrit reviewers:** check lessons for correctness.
2. **Voice volunteers:** record lesson audio.
3. **Developers and designers:** build the app and tools.

Every contributor is credited in the app and the repository.

## 1. Sanskrit reviewers

**Who:** anyone who reads and speaks Sanskrit confidently: teachers, students of Sanskrit departments, Samskrita Bharati volunteers, scholars. Hindi or English fluency is needed to check translations.

**What you review:** unit files in `content/courses/`. Each item has a `status`:

- `draft`: written by a maintainer or AI, already checked by the grammar engine;
- `reviewed`: one reviewer approved it;
- `approved`: ready for learners (1 reviewer; 2 for Kids World and checkpoints).

**How:**

1. Open a pull request (or ask a maintainer to open one for you) that edits the item:
   - set `status: reviewed` or `approved`;
   - add your GitHub handle to `reviewers`.
2. Fix anything wrong in the same pull request. CI re-checks grammar automatically.

**Reviewer checklist** (for every item):

- [ ] The Sanskrit is correct, natural and idiomatic for a beginner.
- [ ] The English and Hindi translations are accurate. All common correct translations are listed (learners are marked wrong otherwise).
- [ ] `word_order` is right: `free` if any order of the words is acceptable, `fixed` for set phrases.
- [ ] Hints (`hint.en`, `hint.hi`) are short and correct.
- [ ] Content is inclusive and appropriate for all learners. It isn't sectarian or political; devotional content belongs only in the opt-in Śloka track.
- [ ] Pronunciation notes follow the [Pronunciation Standard](docs/pronunciation.md).

**Marathi and Punjabi speakers:** no native speaker has checked either translation yet. You don't need Sanskrit to help: read `content/translations/mr/` or `content/translations/pa/` next to the English or Hindi, and correct what no speaker of the language would say. Even one unit helps.

**Exceptions:** `content/exceptions/*.yaml` list correct forms the grammar engine can't derive yet. Each needs a reviewer to confirm the derivation before items using it can be approved.

**Lexicon:** `data/lexicon/supplement/*.tsv` hold modern words missing from the classical corpus (e.g., धन्यवाद). New entries need a source note and a reviewer.

## 2. Voice volunteers

- Read the [Pronunciation Standard](docs/pronunciation.md) first. Clear classical pronunciation matters more than a "perfect" voice.
- Record in a quiet room with a phone or USB microphone, ~30 cm away. No music, no echo.
- Format: WAV or FLAC, mono, 44.1 or 48 kHz. Leave half a second of silence at both ends.
- Record each item twice: normal speed and slow. Name files `<item-id>.wav` and `<item-id>-slow.wav` (e.g., `adult-u03-007.wav`).
- A second volunteer listens to every recording before it ships.
- Child voices only with a parent's written consent.
- You agree your recordings are released under CC BY-NC-SA 4.0 with credit to you.

## 3. Developers and designers

```bash
pip install -r tools/requirements.txt
python -m unittest discover -s tools/content     # validator tests
python tools/content/validate.py                 # check all content

cd app && npm install && npm run web             # run the app
npm run typecheck && npm test
```

- Keep changes small and focused; CI must be green.
- Read the [PRD](docs/PRD.md) for product principles. Above all: never lock learning, no dark patterns, and no tracking in kids' profiles.

## Licenses

| What | License |
|---|---|
| Code | [MIT](LICENSE) |
| Course content and recordings | CC BY-NC-SA 4.0 |
| Base lexicon | CC BY-NC-SA 3.0 (inherited from its sources, see `data/lexicon/README.md`) |

By contributing, you agree your contribution is released under the matching license.
