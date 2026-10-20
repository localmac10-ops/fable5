# Base lexicon (~50,000 words)

`lexicon.tsv` holds the 50,000 most frequent Sanskrit lemmas in the Digital Corpus of Sanskrit (DCS). Every entry comes from existing scholarly sources; nothing is invented. All course content draws its vocabulary from this list (PRD §9.0).

## Numbers

| | |
|---|---|
| Entries | 50,000 (45,160 distinct spellings; homonyms such as *phala* n. and *phala* m. are separate rows) |
| Corpus counted | 5,800,969 tokens in 16,050 annotated DCS chapters, 270 texts (1 chapter listed upstream is missing from the DCS repo) |
| Frequency cut-off | Every entry occurs at least twice in the corpus |
| Part of speech | noun 30,559 · adjective 11,386 · verb 6,748 · indeclinable 1,260 · pronoun 31 · other 16 |
| Verbs linked to a dhātupāṭha root | 5,579 of 6,748, including prefixed verbs (āgam → gam) |
| Also listed in a Cologne dictionary | Monier-Williams 42,994 · Apte 12,139 · Macdonell 14,969 |
| Gloss source | Macdonell 14,212 · DCS 35,788 |

**Coverage of real text:** the top 1,000 lemmas make up 65% of all corpus tokens; 2,000 → 75%; 5,000 → 87%; 10,000 → 93%; this lexicon → 98%. Learning in frequency order pays off fast.

## Columns

| Column | Meaning |
|---|---|
| `rank` | 1 = most frequent |
| `dcs_id` | DCS lemma id (stable link back to the corpus) |
| `slp1`, `iast`, `deva` | Spelling in SLP1 (internal), IAST, Devanagari |
| `pos` | `noun`, `adj`, `verb`, `ind` (indeclinable), `pron`, `num`, `other` |
| `gender` | For nouns: `m`, `f`, `n`, or combinations (`mn`, `mfn`, …) |
| `root` | For verbs: the root in IAST, with preverbs stripped |
| `verb_class` | For verbs: gaṇa number(s) of the root (from the dhātupāṭha) |
| `dhatu` | For verbs: dhātupāṭha code(s), as used by the grammar engine (e.g. `01.1137` = gam) |
| `gloss` | Short English gloss (≤ 80 characters) |
| `gloss_src` | `md` = Macdonell's student dictionary; `dcs` = DCS dictionary |
| `freq`, `n_texts` | Corpus frequency, and the number of texts it occurs in |
| `dicts` | Which of `mw`, `ap90`, `md` list this exact headword |
| `meanings` | All English senses from DCS (German-language senses removed) |

## How it is built

```bash
pip install -r tools/requirements.txt
tools/lexicon/fetch_sources.sh                    # DCS dictionary + Cologne source texts → .cache/lexicon
python tools/lexicon/fetch_dcs_counts.py data/lexicon/sources/dcs_lemma_counts.tsv   # optional, ~5 min
python tools/lexicon/build_lexicon.py .cache/lexicon data/lexicon/lexicon.tsv
```

`sources/dcs_lemma_counts.tsv` (frequency of all 99,139 attested lemmas) is committed so the lexicon can be rebuilt without streaming the whole corpus again.

**Selection and gloss rules:**

1. Rank all attested DCS lemmas by frequency, then by how many texts they occur in.
2. Drop entries that only describe grammar terms (e.g., "the root gam") and entries with no English meaning.
3. Gloss nouns, adjectives and verbs from Macdonell first (concise, written for students). Gloss particles and pronouns from DCS first.
4. Remove German senses, which DCS inherits from German dictionaries, with a heuristic.

## Known gaps (fixed during course authoring, not here)

- **Classical, not modern.** DCS is pre-modern literature, so everyday modern words (bus, phone, school subjects) are missing. A reviewed modern-vocabulary supplement will be added.
- **Glosses are raw dictionary text.** They're good for authors and lookup, not yet learner-polished. Some first senses are rare meanings (e.g., *gṛha* starts with "servant"). Core-vocabulary glosses get rewritten and reviewed in the course.
- **No Hindi glosses yet.** These are added for course vocabulary during authoring.
- **Homonyms** share a Macdonell gloss when Macdonell has a single entry.
- The DCS `grammar` field is unreliable for verb classes, so `verb_class` comes only from the dhātupāṭha. 1,169 verbs (suppletive forms like *paś*, denominatives, rare roots) have no root link.

## Sources and license

This dataset is licensed **[CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)**, inherited from its most restrictive input. Please credit:

- **Digital Corpus of Sanskrit (DCS)**, Oliver Hellwig — lemma list, glosses, and corpus frequencies (data from [github.com/OliverHellwig/sanskrit](https://github.com/OliverHellwig/sanskrit)). Third-party sources describe the DCS data license as CC BY; the exact version is to be confirmed with the maintainer.
- **Cologne Digital Sanskrit Dictionaries** ([sanskrit-lexicon](https://github.com/sanskrit-lexicon/csl-orig)), © The Sanskrit Library and Thomas Malten, CC BY-NC-SA 3.0:
  - Monier-Williams, *A Sanskrit-English Dictionary* (1899);
  - V. S. Apte, *The Practical Sanskrit-English Dictionary* (1890);
  - A. A. Macdonell, *A Practical Sanskrit Dictionary* (1893).
- **Dhātupāṭha** from [vidyut](https://github.com/ambuda-org/vidyut) (ashtadhyayi.com), MIT — see `data/grammar/README.md`.

The code that builds this dataset is MIT-licensed like the rest of the repository; the license above covers the data only.
