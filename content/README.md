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
section: 1                 # Section 1 ≈ Pre-A1 → A1; a checkpoint closes each section
order: 3
title: {en: "What people do", hi: "कौन क्या करता है"}
goal:  {en: "...", hi: "..."}
tip:   {en: "...", hi: "..."}    # shown before the first lesson
items: [...]
```

## Item types

| type | required fields |
|---|---|
| `translate` | `sa`, `en` (list of accepted answers), `hi` (list), `words`, `word_order` (`free`/`fixed`); from Section 5 also `joined` |
| `picture_choice` | `sa`, `en`, `hi`, `words`, `picture` |
| `letter` | `letter`, `iast` (checked against the letter), `en`, `hi` (pronunciation hints) |
| `sound_contrast` | `pair` (two letters), `en`, `hi` |
| `syllable` | `parts` (letters/signs that join into it, e.g. `[क, ा]`), `sa` (the result, `का`), `iast` (checked), optional `en`/`hi` |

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
- {w: खादति, dhatu: "01.0051", lakara: lat, person: 3, num: 1, hint: {en: "eats", hi: "खाता है"}}
# verb with a prefix (AN = आ, upa, pra, ud, nis): आ + गच्छति
- {w: आगच्छति, dhatu: "01.1137", pre: [AN], lakara: lat, person: 3, num: 1, hint: {en: "comes", hi: "आता है"}}
# "to do" (krt: tumun) and "having done" (krt: ktvA; becomes -य after a prefix)
- {w: गन्तुम्, dhatu: "01.1137", krt: tumun, hint: {en: "to go", hi: "जाना"}}
# participles agree like adjectives, so they need g, case and num. krt: ktavatu "has done",
# kta "was done", Satf "while doing", tavya and anIyar "must be done"
- {w: गतवान्, dhatu: "01.1137", krt: ktavatu, g: m, case: 1, num: 1, hint: {en: "has gone (he)", hi: "गया"}}
# passive verb
- {w: पठ्यते, dhatu: "01.0381", lakara: lat, person: 3, num: 1, passive: true, hint: {en: "is read", hi: "पढ़ा जाता है"}}
# causative "makes someone do" (also with krt)
- {w: पाठयति, dhatu: "01.0381", causative: true, lakara: lat, person: 3, num: 1, hint: {en: "teaches", hi: "पढ़ाता है"}}
# "someone, something": the question word kim with cit
- {w: कश्चित्, stem: kim, cit: true, g: m, case: 1, num: 1, hint: {en: "someone", hi: "कोई"}}
# "having" the stem (matup): the stem is the thing had
- {w: बुद्धिमान्, stem: budDi, matup: true, g: m, case: 1, num: 1, hint: {en: "wise", hi: "बुद्धिमान"}}
# the doer (krt: tfc) takes g, case and num like a participle; lakara lrn is "would have"
- {w: वक्ता, dhatu: "02.0058", krt: tfc, g: m, case: 1, num: 1, hint: {en: "speaker", hi: "बोलने वाला"}}
# indeclinable: must be an `ind` in the lexicon
- {w: पुनः, ind: true, hint: {en: "again", hi: "फिर"}}
# correct form the engine can't derive yet: reviewed entry in content/exceptions/*.yaml
- {w: भवान्, exception: bhavan, hint: {en: "you (to a man, polite)", hi: "आप (पुरुष)"}}
```

More rules:

- Each stem or root must be in the base lexicon (`data/lexicon/lexicon.tsv`) or a reviewed supplement (`data/lexicon/supplement/*.tsv`). Add modern words to a supplement file.
- **Spacing and sandhi:** in `sa`, words are always written separately (pada style). The one sandhi applied is म् → ं before a consonant (फलं खादति). The validator enforces it.
- **Joined text (from Section 5):** `joined` is the same line as books print it: `sa: "कः अपि गच्छति।"`, `joined: "कोऽपि गच्छति।"`. The validator joins `sa` by the rules in `tools/content/sandhi.py` and refuses a `joined` that differs. The unit lists the rules it teaches under `joins:`; its sentences and story may use only rules taught by then, and its verse may use any.
- Every word needs `hint.en` and `hint.hi`: the word-tap meaning in the app, in English and Hindi.
- The export adds `distractors` to each word: other forms of the same stem/root from the grammar engine, used for "pick the right ending" exercises.

## Further languages

English and Hindi are written in the unit files. Every other language of instruction has a folder, `translations/<language>/`, today `mr` (Marathi) and `pa` (Punjabi, in Gurmukhi):

- one file per unit: `unit`, `title`, `goal`, `tip`, `items` (by item id), `story` and `verse`, in the same order as the unit;
- `words.tsv`: one line for each pair of English and Hindi word meanings (`en`, `hi`, then the translation). The Hindi column keeps apart words that English writes the same way.

Answers have a short form: `{a,b}` means "a or b", ` / ` separates whole answers, and one item may have at most 24 answers. The first answer is the one shown and used for tiles.

```yaml
items:
  adult-u70-016: "{मी संस्कृत वाचू शकतो,मी संस्कृत वाचू शकते,मला संस्कृत वाचता येते}."
```

The validator merges these files into the content pack. It stops if a text is missing, if a unit has text the course no longer has, or if two options of a question read the same. It can't tell whether a translation is good: only a speaker of the language can.

No native speaker has checked the Marathi or the Punjabi yet, and the app says so (`LANG_NOTES` in `app/src/lib/langs.ts`). Remove a language's note only when someone has read all of it.

## License

Course content is CC BY-NC-SA 4.0 (see PRD §14).
