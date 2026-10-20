# Phase 0 status

**Date:** 2026-10-20 · **Roadmap:** PRD §15

## Exit criteria

| Criterion | Status | Where |
|---|---|---|
| ~50k base lexicon from existing sources | ✅ Done: 50,000 lemmas ranked by frequency across 5.8M corpus tokens | [data/lexicon](../../data/lexicon/README.md) |
| Pronunciation standard set | ✅ Done | [pronunciation.md](../pronunciation.md) |
| Content schema + validator + grammar-engine checks in CI | ✅ Done: every word re-derived by vidyut-prakriya; 13 validator tests | [content/README.md](../../content/README.md), `tools/content/` |
| Sample units | ✅ 4 draft units, 45 items: Akṣara vowels; adult greetings and present tense; kids animals | `content/courses/` |
| Clickable prototype | ✅ Expo app (Android/iOS/Web), playable lessons, English/Hindi UI; verified in a browser end to end | [app/](../../app/README.md), [screens](screens/) |
| Speech (TTS/ASR) evaluation | 🟡 Desk research and test protocol done; listening tests need volunteers and free GPU time | [speech.md](speech.md) |
| Volunteer reviewer group (≥ 5) | ⛔ Not started: needs your go-ahead for outreach | [CONTRIBUTING.md](../../CONTRIBUTING.md) |
| Prototype tested with 10 adults + 5 kids | ⛔ Not started: needs testers (and parental consent for kids) | — |

## What the build showed

- **The grammar gate works:** it caught a real SLP1 spelling error in drafted content (सुप्रभात), and it rejects wrong endings with the expected form ("रामम् is not … engine gives rāmaH").
- **Learning in frequency order pays off fast:** the top 1,000 lemmas cover 65% of corpus tokens, and the top 5,000 cover 87%.
- **The engine has gaps.** vidyut 0.4.0 can't derive a few common forms from a simple analysis (भवान्), and set phrases like नमस्ते need a reviewed exceptions list. That list exists, with Pāṇinian derivations.
- **The corpus is classical, not modern.** Greetings like धन्यवाद, सुप्रभातम्, शुभरात्रिः and words like छात्र come from a small modern supplement.
- **No Sanskrit TTS is good enough yet.** Lesson audio needs volunteer recordings.

## Needs a decision from you

1. **Volunteer outreach:** OK to approach Sanskrit departments, Samskrita Bharati chapters, the Ambuda community and online Sanskrit groups for reviewers and voice volunteers? Who sends the messages?
2. **Store fees:** US$25 one-time (Google Play) and US$99/year (Apple). Launch web-first and apply for Apple's nonprofit fee waiver, or will someone cover them?
3. **Name:** a quick search found no Sanskrit-learning app called "Shuka". A formal trademark check is still needed before store listing.
4. **DCS license version:** confirm with the DCS maintainer (reported as CC BY).

## Next (Phase 1)

1. Author adult Section 1 units 2, 4, 5 and Kids World units 2–4, using the lexicon ranks to pick vocabulary.
2. Add the Hindi-medium sequencing (cognates, skip the script path) and the modern-vocabulary supplement.
3. Saved progress (local SQLite) and FSRS review scheduling.
4. Volunteer review of all draft items; first recordings.
5. Publish the web build (GitHub Pages) for closed alpha testers.
