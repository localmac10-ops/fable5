# Course content

One YAML file per unit: `courses/<course>/uNN-<slug>.yaml`, where course is `akshara` (script path), `adult` or `kids`. CI runs `tools/content/validate.py` on every change. An item that fails a check cannot be merged.

```bash
pip install -r tools/requirements.txt
python tools/content/validate.py                                  # check everything
python tools/content/validate.py --export app/src/content/pack.json  # + rebuild the app's content pack
```

## Unit

```yaml
unit: adult-u03            # every item id starts with this
course: adult              # akshara | adult | kids
order: 3
title: {en: "What people do", hi: "कौन क्या करता है"}
goal:  {en: "...", hi: "..."}
tip:   {en: "...", hi: "..."}    # shown before the first lesson
items: [...]
```

## Item types

| type | required fields |
|---|---|
| `translate` | `sa`, `en` (list of accepted answers), `hi` (list), `words`, `word_order` (`free`/`fixed`) |
| `picture_choice` | `sa`, `en`, `hi`, `words`, `picture` |
| `letter` | `letter`, `iast` (checked against the letter), `en`, `hi` (pronunciation hints) |
| `sound_contrast` | `pair` (two letters), `en`, `hi` |

Every item also needs:

- `source` — `drafted` (LLM), `book:<id>`, or `dcs:<id>`;
- `status` — `draft`, `reviewed` or `approved`;
- `reviewers` — `approved` needs at least 1 reviewer (2 for kids).

## Words: the grammar check

Every word in `sa` needs an analysis in `words`, in order. The validator re-derives the word with the Pāṇinian grammar engine (vidyut-prakriya) and fails if the form doesn't match. It also prints what the engine expected.

```yaml
# noun / pronoun / adjective: stem in SLP1, gender m|f|n, case 1–8 (8 = vocative), number 1|2|3
- {w: फलम्, stem: Pala, g: n, case: 2, num: 1, hint: {en: "fruit (object)", hi: "फल (कर्म)"}}
# verb: dhātupāṭha code (data/grammar/dhatupatha.tsv), lakara lat|lrt|lot|lan|vidhilin, person 1=I 2=you 3=he/she
- {w: खादति, dhatu: "01.0051", lakara: lat, person: 3, num: 1}
# indeclinable: must be an `ind` in the lexicon
- {w: पुनः, ind: true}
# correct form the engine can't derive yet: reviewed entry in exceptions.yaml
- {w: भवान्, exception: bhavan}
```

More rules:

- Each stem or root must be in the base lexicon (`data/lexicon/lexicon.tsv`) or the reviewed supplement (`data/lexicon/supplement.tsv`). Add modern words to the supplement.
- **Spacing and sandhi (Section 1):** words are written separately (pada style). The one sandhi applied is म् → ं before a consonant (फलं खादति). The validator enforces it.
- `hint` is the word-tap gloss in the app. Without it, the app falls back to the lexicon gloss.

## License

Course content is CC BY-NC-SA 4.0 (see PRD §14).
