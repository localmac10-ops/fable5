# PRD — Free Sanskrit Learning App ("Duolingo for Sanskrit")

| | |
|---|---|
| **Status** | Draft v0.2 — owner decisions applied; Phase 0 in progress |
| **Date** | 2026-10-20 |
| **Name** | *Shuka* (शुकः, "parrot"), with a parrot mascot. Pending trademark/store-name check |
| **Price** | Free for everyone, forever. No ads, no paywalls, no in-app purchases. |
| **Platforms** | Android, iOS, Web — one codebase |
| **v1 audiences** | Adult beginners · Kids 5–10 |
| **v1 instruction languages** | English · Hindi |
| **Organization** | Nonprofit. **Zero budget**: no paid staff, experts, or voice talent |
| **License** | Code: MIT. Data and course content: CC BY-NC-SA (inherited from source dictionaries, see §14) |
| **Content model (launch)** | Sources first: ~50,000-word base lexicon built from existing scholarly dictionaries and the Digital Corpus of Sanskrit. Lessons are AI-drafted and grammar-engine-checked, then human-reviewed. Reviewers: volunteer scholars and partner institutions. |

---

## 1. Summary

Build the best Sanskrit learning app in the world: the habit-forming, bite-sized, gamified experience of Duolingo, applied to Sanskrit, with three things Duolingo-style apps do not have for Sanskrit today:

1. **Correctness you can trust.** Every word traces to a scholarly dictionary or corpus. Every Sanskrit form is checked by a Pāṇinian grammar engine. Every drafted sentence is reviewed by a human Sanskrit reviewer before any learner sees it.
2. **Sanskrit-aware teaching.** Script on-ramp, sound-system drills, flexible word order, sandhi handled properly, and "why is this right?" explanations derived from the grammar itself.
3. **Free without compromise.** Nothing that helps you learn is ever locked, rationed, or sold — including the kinds of features Duolingo puts in paid tiers (mistake explanations, unlimited practice).

## 2. Problem and opportunity

### 2.1 What exists today (research, Oct 2026)

| Product | What it does well | Where it falls short |
|---|---|---|
| **Duolingo** | Best-in-class habit loop, path, short lessons, polish | No Sanskrit course. Third-party commentary attributes this to small addressable market and grammar complexity (no official statement found). |
| **Little Guru** (ICCR + partner, 2021) | Gamified, positioned as "first gamified Sanskrit app" | Subscription after first lessons; App Store reviews (small sample, 1.7★/6 ratings) report broken sign-up, locked lessons, text too small to read, no guidance; one user reports it assumes Devanagari literacy. |
| **Vyoma Labs** (Baalaamodini, Shishugeetaani) | Good kids content, songs | Split into many single-topic apps; not a unified path or habit loop. |
| **Liberation Philology** | Structured (≈320 lessons) | Light on gamification and speaking. |
| **Memrise / Drops / phrase apps** | Polished vocab drills | Vocabulary only; Memrise Sanskrit is user-made with no structured course. |
| **Samskrita Bharati** (offline camps) | Proven conversation-first method: 10 days × 2 h; claims 10M+ trained (self-reported) | Offline, needs a teacher and a group; no self-paced app with the same method. |

**Gap:** no product combines a full gamified path + speaking/listening + script on-ramp + trustworthy grammar + kids mode + offline + free.

### 2.2 Why Sanskrit is hard (and what the app must do about it)

| Pain point | App response |
|---|---|
| Unfamiliar script (for non-Hindi speakers) | Dedicated *Akṣara* script path, taught by mouth position (the varṇamālā is ordered phonetically), with romanization that fades out. Hindi speakers skip it. |
| Inflection explosion (8 cases × 3 numbers × 3 genders; 10 lakāras × 3 persons × 3 numbers × 2 voices) | Introduce forms one at a time in context; track mastery per *form*, not just per word; drills generated from the grammar engine. |
| Sandhi hides word boundaries | Sandhi taught as its own skill (join / split exercises); answer checker accepts sandhi and non-sandhi (pada) forms unless sandhi is the thing being tested. |
| Slow "first win" vs. Spanish | Conversation-first, Samskrita-Bharati-style: learner says real sentences (भवतः नाम किम्? मम नाम …) in lesson 1. |
| Sounds English/Hindi speakers merge (dental vs. retroflex, aspirated vs. plain, short vs. long vowels; Hindi schwa deletion, श/ष merger) | Minimal-pair listening drills targeted by the learner's instruction language. |
| Few good audio resources | Volunteer-recorded human audio for core content; TTS only where it passes a reviewer listening test. |

### 2.3 Why now

- **Grammar engine:** `vidyut-prakriya` (Ambuda, MIT) implements ~2,000 Aṣṭādhyāyī rules, generates nominal and verbal forms with full derivations, and compiles to WebAssembly.
- **Speech recognition:** AI4Bharat IndicConformer has a dedicated Sanskrit model (≈120M params, MIT). Community fine-tunes (e.g., Su-śrotā) report further gains on recitation.
- **Open speech data:** Vāksañcayaḥ — 78+ h, ~46k Sanskrit sentences, listed CC0 on AIKosh.
- **Open lexical data:** the Digital Corpus of Sanskrit (DCS) has ~180k lemmas over 16k annotated chapters (lemma, morphology, gloss for every token). The Cologne Digital Sanskrit Dictionaries (Monier-Williams, Apte, Macdonell) are open for non-commercial use. Together they give a frequency-ranked base vocabulary at zero cost.
- **Scheduling:** FSRS (open source) beats SM-2 in public benchmarks and is used in Anki.
- **LLMs** can now draft lesson content at scale — *only* safe when paired with the grammar engine and human review (Sanskrit is low-resource; unverified LLM Sanskrit is often wrong).

## 3. Goals and non-goals

### 3.1 Goals (v1)

1. An adult with zero Sanskrit and no Devanagari can, after completing **Section 1**, read Devanagari, hold a simple spoken conversation (introductions, daily routine, places, time, plans), and understand short simplified stories.
2. A child aged 5–10 can recognize the vowels and common letters, ~200 picture words, numbers 1–10, and sing/recite a handful of rhymes and subhāṣitas — in 5-minute sessions, with a parent in control.
3. Duolingo-grade engagement **without** dark patterns: retention targets in §12.
4. **Content error rate below 1 confirmed error per 1,000 learner-facing items.**
5. Runs well on a ₹8,000 Android phone and offline.
6. **Base lexicon first:** a ~50,000-word, frequency-ranked lexicon built from existing sources before course authoring. Every course item draws from it.

### 3.2 Non-goals (v1)

- School-board (CBSE/state) syllabus mode — planned v2.
- Text-reader track (Gītā, Upaniṣads, kāvya), Vedic accents/svaras, academic Pāṇini course — later.
- Regional UI languages beyond English/Hindi — after launch.
- Live tutors, user-generated courses, public chat.
- Runtime AI conversation partner — P2 (see §9.3).
- Any monetization.

## 4. Users

### 4.1 v1 personas

| Persona | Who | Needs | Watch out for |
|---|---|---|---|
| **Priya, 34, diaspora (US)** | Grew up hearing ślokas, can't read Devanagari, English-medium | Script from zero, understand what she chants, teach her kids | Low time (commute); wants cultural meaning |
| **Rahul, 27, Hindi-medium (Indore)** | Reads Devanagari, studied Sanskrit to class 8, forgot it | Fast start, conversational confidence, Hindi explanations | Hindi pronunciation habits (schwa deletion, श/ष); bored by script lessons |
| **Mark, 45, yoga teacher (UK)** | Knows ~100 yoga terms in IAST | Correct pronunciation, meaning of terms and mantras | Wants romanization; must still get to Devanagari |
| **Aarav, 7 (Bengaluru) + parent** | Early reader, uses parent's phone | Fun, audio-led, picture-based; parent wants safety and progress view | Cannot type; short attention; must not see leaderboards or strangers |

### 4.2 Later audiences (designed-for, not built in v1)

School students (CBSE/state boards, class 6–12) · text readers · Indic-language speakers in Tamil/Telugu/Kannada/Marathi/Bengali etc. · scholars wanting a Pāṇinian track.

## 5. Product principles

1. **Learning first, streak second.** Gamification serves practice; it never blocks it.
2. **Never lock learning.** No hearts/energy, no paywall, no "wait 4 hours". Mistakes cost nothing but a retry.
3. **Correct or not shipped.** Every learner-facing Sanskrit string is engine-checked and human-approved, with provenance.
4. **Speak from day one; read from week one.** Conversation-first, script in parallel.
5. **For everyone.** Language-first, not religion-first. Devotional content is welcome and optional; core path uses everyday life, stories, science, and subhāṣitas. Inclusive of gender, region, caste, and faith.
6. **Low-end and offline by default.** Small download, works without data, respects data costs.
7. **Kids are not a growth channel.** No tracking, no social, no pressure mechanics for children.
8. **Open by default.** Code and original course content openly licensed (§13).

## 6. Learning design

### 6.1 Method

- **Conversation-first** (Samskrita Bharati *sambhāṣaṇa* style): high-frequency spoken structures first (present tense, demonstratives, questions, -tavat past), classical grammar layered in.
- **Comprehensible input:** stories and dialogues just above the learner's level (*Kathā* stories, adapted from Pañcatantra, Hitopadeśa, Jātaka-style fables — public domain, universally loved).
- **Retrieval + spacing:** FSRS-scheduled reviews of *knowledge components* (see §6.4).
- **Interleaving and mastery:** units mix old and new; checkpoints gate *sections*, never individual lessons.
- **Immediate, explained feedback:** every wrong answer can show *why* (§6.6).

### 6.2 Course structure (Duolingo "path" parity)

```
Course → Section (≈ CEFR band) → Unit (theme + grammar goal) → Level (node on path) → Lesson (~12–15 exercises, 3–5 min)
```

Each unit ends with a review level and a *Unit Challenge* (harder, optional, cosmetic reward). Each section ends with a *Checkpoint*. Learners can test out of any unit or section ("jump ahead").

### 6.3 v1 content scope (draft — to be finalized by the content lead and volunteer reviewers)

**A. Akṣara (script path) — for non-Devanagari learners; skippable**

| Unit | Content |
|---|---|
| 1 | Vowels (svara) by mouth position; short vs. long |
| 2–6 | Consonants by varga (kaṇṭhya → tālavya → mūrdhanya → dantya → oṣṭhya), with aspirated/unaspirated pairs |
| 7 | Semivowels, sibilants (श ष स), ह |
| 8 | Mātrās (vowel signs) |
| 9 | Anusvāra, visarga, candrabindu, virāma, avagraha |
| 10 | 30 most frequent conjuncts (क्ष, त्र, ज्ञ, श्र, द्य …) + Devanagari numerals |

Romanization (IAST) shown as a crutch that fades as letter mastery rises; learner can toggle it.

**B. Adult course, Section 1 (≈ Pre-A1 → A1), ~400 lemmas, ~1,500 sentences**

| Unit | Theme | Grammar goal |
|---|---|---|
| 1 | Greetings, names | नमः, भवतः/भवत्याः नाम किम्?, मम नाम … |
| 2 | Things around me | एषः/एषा/एतत्, सः/सा/तत्, किम्? — gender |
| 3 | What people do | Present tense (लट्), 3rd person sg.: पठति, गच्छति, खादति |
| 4 | Me and you | 1st/2nd person: अहं गच्छामि, भवान् गच्छति |
| 5 | Food and objects | Accusative (द्वितीया): फलं खादामि |
| 6 | Places | Locative (सप्तमी), कुत्र?: गृहे, विद्यालये |
| 7 | Numbers and time | 1–100, telling time (पञ्चवादनम्) |
| 8 | Two and many | Dual and plural (द्विवचन, बहुवचन) — Sanskrit's dual as a highlight |
| 9 | With, for | Instrumental (तृतीया) with सह; dative (चतुर्थी) |
| 10 | Plans | Future (लृट्): श्वः गमिष्यामि |
| — | Checkpoint 1 | |

Section 2 (post-launch, same pipeline): past via -tavat (गतवान्) then laṅ, imperative (लोट्), ablative/genitive, adjective agreement, sandhi basics, gerunds (-tvā/-ya), infinitive (-tum), longer stories.

**C. Kids World 1 (ages 5–10), ~200 picture words**

Animals, colors, numbers 1–10, family, body, food, greetings, simple "एषः गजः" sentences, vowel song, 8–10 rhymes/śiśugītas, 5 simple subhāṣitas. Letter tracing for vowels and ~15 common consonants.

**D. Extras (v1)**

- *Kathā* — 10 short illustrated audio stories (Section 1 level).
- *Subhāṣita of the day* — one verse with meaning, audio, word-by-word gloss; home-screen widget (P1).
- Optional *Śloka* track — learn to recite and understand popular verses, devotional and secular, opt-in.

### 6.4 What we track: knowledge components

Mastery is tracked per **knowledge component (KC)**, each with its own FSRS state:

- **Lexeme** (e.g., गज "elephant")
- **Form** (e.g., गज + accusative + singular → गजम्) — critical for Sanskrit; knowing गजः ≠ knowing गजम्
- **Pattern** (e.g., a-stem masculine accusative ending -म्)
- **Grapheme** (e.g., ष, क्ष)
- **Sound contrast** (e.g., त vs ट)
- **Sandhi rule** (e.g., अ + इ → ए)

Lessons pull new KCs from the unit plus due KCs from the learner's review queue. Personal practice ("Practice hub") is unlimited and built from weak/due KCs.

### 6.5 Exercise types

| Type | Description | Adults | Kids | Priority |
|---|---|---|---|---|
| Translate with word bank | Tap tiles to build the sentence (Sa→En/Hi and En/Hi→Sa) | ✓ | — | P0 |
| Translate by typing | Free typing; accepts Devanagari, IAST, ITRANS, Harvard-Kyoto | ✓ | — | P0 |
| Listen and tap | Hear audio, build what you heard | ✓ | ✓ (picture tiles) | P0 |
| Picture choice | Pick the image for the word/sentence | ✓ | ✓ | P0 |
| Match pairs | Sa ↔ En/Hi, audio ↔ text, letter ↔ sound | ✓ | ✓ | P0 |
| Fill the ending | Choose/type the correct vibhakti or verb ending | ✓ | — | P0 |
| Sound contrast | Minimal pairs: क/ख (aspiration), त/ट and द/ड (dental/retroflex), अ/आ (length), श/ष/स | ✓ | ✓ | P0 |
| Akṣara build | Assemble a syllable/conjunct from parts | ✓ | ✓ | P0 |
| Trace | Trace letters with a finger | opt. | ✓ | P0 |
| Speak | Say the sentence; scored by ASR | ✓ | ✓ | P1 |
| Sandhi join/split | Combine or split words at boundaries | ✓ | — | P1 |
| Dialogue | Pick the right reply in a conversation | ✓ | — | P1 |
| Story | Read/listen to a story with comprehension checks | ✓ | ✓ (audio-led) | P1 |
| Form builder | Stem + ending → word, with derivation hint | ✓ | — | P2 |
| Verse/meter | Chant along; identify pauses/meter | opt. | — | P2 |

Every exercise has a "can't listen now" / "can't speak now" escape that skips audio/speech exercises for 15 minutes.

### 6.6 Answer checking (Sanskrit-specific — a key quality bar)

1. **Normalize input:** transliterate any accepted scheme → SLP1; Unicode-normalize (NFC); strip punctuation/daṇḍa.
2. **Free word order:** each sentence item carries a `word_order: free | fixed` flag set by reviewers. If free, any permutation of the accepted tokens is correct (case endings carry the grammar). Show the most natural order as "Another correct answer".
3. **Sandhi:** accept both sandhi (saṃhitā) and split (pada) forms unless the exercise is testing sandhi.
4. **Typos:** tolerate 1 edit on long stems with a "watch your spelling" note — **never** on endings. रामः vs रामम् is a grammar error, not a typo.
5. **Alternates:** reviewers list acceptable translations; learners' frequently-rejected answers surface in a review queue (§9.2) so valid alternatives get added.
6. **Explain my answer (free):** on a wrong answer, show what differs and why — e.g., "*object of the verb → accusative → गजम्*", with the derivation from the grammar engine rendered in plain English/Hindi.

### 6.7 Pronunciation and audio

- **Standard:** decided — see [Pronunciation Standard v1](pronunciation.md). Classical letter values, regional variants accepted by the speech scorer.
- **Audio sources (zero budget):** (1) volunteer recordings by trained speakers through the contributor portal, each checked by a second listener; (2) open-source Sanskrit TTS, but only if it passes a listening test (target ≥ 4.0/5 MOS from 5 Sanskrit reviewers); (3) the CC0 Vāksañcayaḥ corpus for TTS/ASR training and evaluation, not as lesson audio. Target: one male and one female adult voice, a child voice for Kids World, and a slow version of every sentence. Note: this research found no Sanskrit voice in Google Cloud TTS, and IndicF5 does not cover Sanskrit.
- **Instruction-language-specific drills:** English speakers get dental/retroflex, aspiration, and vowel-length drills; Hindi speakers get schwa (रामः not "Rām"), श/ष, and ऋ drills.

### 6.8 Hindi-medium track is a different course, not a translation

Hindi speakers already read Devanagari and know thousands of tatsama words (जल, विद्यालय, पुस्तक). The Hindi track: skips the script path, moves faster through vocabulary, uses cognates deliberately, and explicitly targets Hindi interference (pronunciation, gender differences, Hindi postpositions vs. Sanskrit case endings). Same KCs and content items underneath; different sequencing and explanations.

## 7. Engagement and gamification (Duolingo parity, ethical)

| Mechanic | Ours | Difference from Duolingo |
|---|---|---|
| Path | ✓ | Same model |
| XP and daily goal | ✓ | Goal options 1/3/5/10 min |
| Streak | ✓ | Freezes are never sold for money: earned at every 7-day milestone or bought with earned gems (max 2). Later: "weekend off" option; free streak repair once a month |
| Hearts / energy | **✗** | Mistakes never block learning |
| Gems / currency | Earned only ("*Ratna*") | Spent on cosmetics, streak freezes, avatar items. No IAP |
| Leagues | ✓ opt-in for adults | Default **off**; never for kids |
| Daily/monthly quests | ✓ | |
| Achievements/badges | ✓ | Sanskrit-themed (e.g., *Dvivacana* badge for mastering the dual) |
| Friends, follow, friend quests | P1 adults only | Not for kids |
| Mascot | ✓ | Parrot (*Śuka*) — parrots recite; the *Śukasaptati* is a classic story collection narrated by a parrot |
| Notifications | ✓ | Max 1/day, learner-set time, quiet hours, guilt-free copy |
| Explain my answer | **Free** | Paid tier in Duolingo |
| Unlimited practice and mistakes review | **Free** | Paid tier in Duolingo |

Kids get a sticker book, a gentle "days learned" calendar instead of a streak counter, and celebration animations — no loss framing.

## 8. Kids mode (ages 5–10)

- **Account:** child profiles live under a parent account. Parent gate (age-appropriate challenge) on settings, links, and any outbound action.
- **UX:** audio instructions for everything (pre-readers), big targets (≥ 56 dp), no typing, picture-led, 5-minute sessions, auto-break suggestion after 15 minutes.
- **Safety and privacy:** no social features, no leaderboards, no free text, no ads, no third-party analytics or tracking SDKs, no behavioral profiling. Data minimization: first name/nickname + avatar only.
- **Compliance:** India DPDP Act 2023 (verifiable parental consent for users under 18; no tracking, behavioral monitoring, or targeted advertising of children), US COPPA (under 13), GDPR Art. 8 / UK Age Appropriate Design Code. Legal review before launch.
- **Parent dashboard:** time spent, words learned, letters mastered, audio of what the child practiced; weekly email (opt-in).

## 9. Content operations

### 9.0 Base lexicon (Phase 0, before authoring)

A ~50,000-word lexicon built only from existing sources ([data/lexicon](../data/lexicon/README.md)):

- **Ranking:** real usage frequency, counted over every annotated chapter of the Digital Corpus of Sanskrit (DCS).
- **Per word:** Devanagari, IAST and SLP1 spellings, part of speech/gender, DCS gloss, frequency rank, and which scholarly dictionaries (Monier-Williams, Apte, Macdonell) list it.
- **Known gap:** DCS is pre-modern literature, so modern everyday words (bus, phone, school subjects) are thin. A curated modern-vocabulary supplement is added during authoring.
- **Hindi glosses** for the core vocabulary are added during authoring and reviewed like any other content.

### 9.1 Launch pipeline (zero budget: sources first, AI-drafted, volunteer-verified)

```
Curriculum spec  →  Draft (from sources or LLM)  →  Automatic checks  →  Human review  →  Audio  →  QA  →  Live
```

1. **Curriculum spec:** the content lead defines each unit's target lemmas (from the base lexicon), forms, grammar, and themes.
2. **Draft:** prefer material that already exists — public-domain textbooks and readers (e.g., Perry's *Sanskrit Primer*, Lanman's *Sanskrit Reader*), public-domain texts (Pañcatantra, Hitopadeśa) and DCS example sentences. The LLM fills gaps: sentences, translations (En + Hi), hints and distractors, constrained to the unit's allowed vocabulary and grammar. LLM drafting happens in maintainer sessions, so there is no paid API cost.
3. **Automatic checks (block on failure):**
   - every Sanskrit word form must be generated by `vidyut-prakriya` from a known stem/root or be on a reviewer-approved exceptions list;
   - every lemma must exist in the base lexicon (§9.0) or an approved supplement;
   - sandhi consistency check; transliteration round-trip check;
   - vocabulary/grammar must not exceed what the learner has been taught (unit-level "allowed set");
   - back-translation check for En/Hi glosses.
4. **Human review (volunteers):**
   - LLM-drafted sentences: at least one reviewer each.
   - Kids World and checkpoint items: two reviewers each.
   - Items taken verbatim from scholarly sources, and forms generated by the grammar engine: no per-item review, but a 5% random spot-check per unit.
   - Disagreements: the lead reviewer decides.
   - Reviewers also set the `word_order` flag and the accepted alternates.
5. **Audio:** volunteer speakers record from approved scripts; a second listener checks each recording.
6. **Provenance:** every item stores who/what drafted it, check results, reviewers, approval date. **No AI-generated content reaches learners without human approval.**

### 9.2 Live quality loop

- "Report a problem" on every exercise (wrong answer accepted/rejected, audio issue, translation issue).
- Reports + top rejected learner answers → triage queue. Target: confirmed errors fixed within 7 days; content hot-patched without an app release.
- Per-item analytics (error rate, time) flag confusing items for reviewer attention.

### 9.3 Community contributors (needed from Phase 0 — zero budget)

- Contribution workflow (git-based first, then a review portal) for vetted volunteer scholars, teachers, and partner institutions (universities, Sanskrit organizations). See [CONTRIBUTING](../CONTRIBUTING.md).
- Same pipeline; volunteers join as reviewers first, authors later; reputation-based permissions.
- Runtime AI features (free-form conversation practice, open-ended "ask a question") only after offline evaluation shows expert-level accuracy on a held-out Sanskrit test set; always labeled as AI.

## 10. Feature list and priorities

**P0 = launch (MVP), P1 = within ~3 months after launch, P2 = later.**

| Area | Feature | Priority |
|---|---|---|
| Onboarding | Choose instruction language (En/Hi), goal, level; placement test; "I can/can't read Devanagari" | P0 |
| Onboarding | Use without account (local profile), sign up later to sync | P0 |
| Learning | Path, lessons, unit reviews, checkpoints, test-out | P0 |
| Learning | Akṣara script path | P0 |
| Learning | Exercise types marked P0 in §6.5 | P0 |
| Learning | FSRS review + unlimited Practice hub | P0 |
| Learning | Explain my answer | P0 |
| Learning | Speak exercises (ASR) | P1 |
| Learning | Kathā stories, Śloka track | P1 |
| Learning | Subhāṣita of the day + widget | P1 |
| Tools | Pocket dictionary (lemmas taught so far + full lookup), declension/conjugation tables from the grammar engine | P1 |
| Tools | In-app Sanskrit keyboard (phonetic + akṣara tiles) | P0 |
| Engagement | XP, daily goal, streak, earned freezes, quests, badges, mascot | P0 |
| Engagement | Leagues (opt-in), friends, friend quests | P1 |
| Kids | Kids World 1, parent account, child profiles, parent dashboard | P0 |
| Platform | Offline mode (downloaded units), sync across devices | P0 |
| Platform | Accessibility set (§11) | P0 |
| Platform | Notifications (local + push) | P0 |
| Ops | Content pipeline + review tool + report-a-problem + hot-patch content | P0 |
| Later | School-board track, Hindi→regional UI, text-reader track, Vedic accents, AI conversation partner, classroom mode for teachers | P2 |

## 11. Accessibility and inclusion (WCAG 2.2 AA target)

- Adjustable text size; Devanagari rendered larger than Latin by default (lesson from Little Guru reviews).
- Fonts: Mukta with the Gurmukhi of Mukta Mahee (interface, Hindi, Marathi, Punjabi) and Tiro Devanagari Sanskrit (Sanskrit), bundled and verified on all supported Android versions for correct conjunct and mātrā rendering.
- Screen-reader labels on all controls; all audio has text; all text-critical exercises have audio.
- Color is never the only signal (correct/incorrect also uses icons and haptics); color-blind-safe palette.
- Large touch targets; no time pressure by default (timed challenges are opt-in).
- Optional dyslexia-friendly Latin font; reduced motion setting.
- Low-literacy friendly kids flow (audio-only instructions).

## 12. Success metrics

**North star:** *Weekly Learning Learners* — learners who complete ≥ 3 lessons in a week.

| Category | Metric | Target (first 6 months after public launch) |
|---|---|---|
| Retention | D1 / D7 / D30 | ≥ 40% / ≥ 20% / ≥ 10% |
| Habit | Learners with 7-day streak | ≥ 15% of WAU |
| Learning | Checkpoint 1 pass rate among those who attempt | ≥ 70% |
| Learning | Pre/post test gain on a 40-item Section 1 test (beta cohort) | Significant gain; target ≥ 30 points |
| Quality | Confirmed content errors per 1,000 items | < 1 |
| Quality | Wrongly rejected correct answers (from reports) | < 2% of submissions |
| Quality | Crash-free sessions | ≥ 99.5% |
| Performance | Cold start on low-end Android | < 2.5 s |
| Performance | Install size (with Unit 1 bundled) | < 40 MB |
| Satisfaction | Store rating | ≥ 4.6★ |
| Kids | Parent-reported "child enjoys it" | ≥ 80% |

Engagement metrics are never optimized at the cost of learning metrics; any experiment that raises engagement and lowers checkpoint performance is rolled back.

## 13. Technical approach (proposal — validate in Phase 0)

### 13.1 Architecture

| Layer | Choice | Why |
|---|---|---|
| App | **Expo (React Native) + TypeScript**, Expo Router, react-native-web | One codebase → Android, iOS, Web |
| Local data | SQLite on device; IndexedDB on web | Offline-first; progress works without network |
| Content | Course source as YAML in git → CI validates and builds versioned JSON **content packs** + audio manifest; first unit bundled, rest downloaded per unit | Reviewable diffs, hot-patchable, small install |
| Scheduling | FSRS, client-side | Works offline; server stores review log for sync/backup |
| Grammar | `vidyut-prakriya` at **build time** (Python bindings) to generate/verify forms and explanation traces; tables shipped in content packs | No heavy runtime engine on low-end phones |
| Transliteration | `vidyut-lipi` (WASM) or `sanscript` JS — pick in Phase 0 | Accept Devanagari/IAST/ITRANS/HK input |
| Backend | Managed Postgres + Auth + Storage (e.g., Supabase free tier) with row-level security; append-only review-event sync. Sync is optional: the app is fully usable without an account | Zero cost at launch scale; no lock-in |
| Hosting | Web app, content packs and audio as static files (GitHub Pages / Cloudflare Pages + free object storage) | Zero cost; cacheable |
| Audio | Opus/AAC files on CDN; downloaded with unit packs | Offline, low data |
| ASR | IndicConformer Sanskrit model on a server endpoint (P1); evaluate on-device (quantized) later | Free for learners; cost controlled by rate limits |
| Analytics | Privacy-respecting, consented, adults only; **none** in kid profiles | Trust, legal |
| Crash reporting | Standard crash reporter with PII scrubbing | Quality |

### 13.2 Content item model (sketch)

```yaml
id: u05-s0123
unit: 5
type: translate
sa: "बालकः फलं खादति"
slp1: "bAlakaH PalaM KAdati"
en: ["The boy eats a fruit.", "The boy is eating a fruit."]
hi: ["बालक फल खाता है।", "लड़का फल खा रहा है।"]
word_order: free
kcs: [lex:bAlaka, form:bAlaka/nom/sg, form:Pala/acc/sg, form:KAd/law/3/sg]
audio: {m: u05-s0123-m.opus, f: u05-s0123-f.opus, slow: u05-s0123-slow.opus}
provenance: {drafted_by: llm, checks: passed, reviewers: [rev-07, rev-12], approved: 2026-12-01}
```

### 13.3 Non-functional requirements

- Android 8+ / iOS 16+ / last two versions of major browsers.
- Usable on 2 GB RAM devices; 60 fps lesson animations on mid-range, graceful on low-end.
- Content update without app release; app works fully offline for downloaded units.
- Account deletion and data export in-app.
- All learner data encrypted in transit and at rest.

## 14. Sustainability (how "free forever" stays true)

- **Structure:** nonprofit. Legal form (e.g., Section 8 company or trust in India) to be set up when funds or partners require it.
- **Budget: zero.** No paid staff, experts, voice talent, or APIs. Content comes from existing scholarly sources, maintainer-session drafting, and volunteers.
- **Funding later (optional):** non-nagging donations, education/Indian-knowledge-systems grants, CSR (education is an eligible CSR activity in India), university partnerships.
- **Cost control:** static hosting, client-side scheduling, build-time grammar generation, no runtime LLM calls, ASR deferred until it can run on-device or on donated compute.

**Unavoidable or near-unavoidable costs** (everything else fits free tiers):

| Item | Cost | Zero-budget path |
|---|---|---|
| Google Play developer account | US$25 one-time | Needed for Play Store. Until paid, Android users get the installable web app (PWA) |
| Apple Developer Program | US$99/year | Apple offers fee waivers to eligible nonprofits (check eligibility). Until then, iOS users get the web app |
| Domain name | ~US$10/year | Optional; a free subdomain works |
| Speech recognition server | Compute | Deferred (P1). Explore on-device/in-browser models or donated compute |

**Licensing:**

| What | License | Why |
|---|---|---|
| App and tool code | **MIT** | Owner decision; maximum reuse |
| Base lexicon (`data/lexicon`) | **CC BY-NC-SA 3.0** | Inherited: the Cologne dictionary digitizations (MW, Apte, Macdonell) are CC BY-NC-SA 3.0. DCS data is reported as CC BY (version to verify) |
| Original course content | **CC BY-NC-SA 4.0** | Draws on the lexicon, so it must stay share-alike and non-commercial (BY-NC-SA 3.0 permits adaptations under 4.0). Non-commercial suits a free nonprofit app |
| Grammar engine and dhātupāṭha | MIT (vidyut) | Upstream license |
| Speech models/data | MIT (IndicConformer), CC0 (Vāksañcayaḥ) | Verify each before use |

## 15. Roadmap

| Phase | Duration (est.) | Exit criteria |
|---|---|---|
| **0 — Foundations** | 6–8 weeks | ~50k base lexicon built from existing sources; pronunciation standard set; content schema + validator + grammar-engine checks in CI; sample units; clickable prototype; speech (TTS/ASR) evaluation; volunteer reviewer group formed (≥ 5); prototype tested with 10 adults + 5 kids |
| **1 — MVP build** | 10–12 weeks | Akṣara path, Section 1 Units 1–5, Kids World 1 Units 1–4, all P0 features; closed alpha (100 learners) |
| **2 — Beta** | 6–8 weeks | Section 1 complete; pre/post learning study; error rate < 1/1,000; open beta (1,000–5,000 learners), En + Hi |
| **3 — Public launch** | — | All P0 metrics instrumented; store listings; launch partners |
| **4 — Grow** | ongoing | P1 features; Section 2; community contributor portal; then school-board track and regional languages |

## 16. Decisions and open questions

### 16.1 Decided (2026-10-20)

| # | Question | Decision |
|---|---|---|
| 1 | Name and mascot | *Shuka* + parrot (owner) |
| 2 | Pronunciation standard | [Standard v1](pronunciation.md) (delegated to product) |
| 3 | Budget | **Zero.** Build a ~50,000-word base from existing books and sources first (owner) |
| 4 | Legal entity / code license | Nonprofit; **MIT** for code (owner). Data/content stay CC BY-NC-SA because of source licenses (§14) |
| 5 | Devotional content | Opt-in Śloka track, outside the core path (owner) |
| 6 | Romanization | IAST; kids see no romanization by default (product) |
| 7 | Kids accounts | Child profiles can be fully local with no parent account; a parent account is needed only for sync and the dashboard (product) |

### 16.2 Still open

1. **Store fees:** US$25 (Google Play) and US$99/yr (Apple). Who pays, or do we launch web-first and apply for Apple's nonprofit fee waiver?
2. **Name check:** trademark and store-name search for *Shuka*.
3. **Volunteer outreach:** OK to approach Sanskrit departments, Samskrita Bharati chapters, Ambuda and online communities for reviewers and voice volunteers? Who sends it?
4. **DCS license version:** confirm with the DCS maintainer (reported as CC BY).

## 17. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AI-drafted Sanskrit contains errors | High | High | Grammar-engine gate + 2 human reviewers + report loop; error-rate SLO |
| Correct answers rejected (free word order, sandhi, alternates) → frustration | High | High | `word_order` flag, sandhi-aware checker, rejected-answer mining, fast hot-patches |
| Poor Sanskrit TTS/ASR quality, no paid voice talent | High | Medium | Volunteer recordings for core; listening-test gate for TTS; ASR is P1 and optional |
| Scope creep ("all learners" at once) | High | High | v1 locked to adults + kids, En + Hi; other audiences sequenced in roadmap |
| Perceived as sectarian or political | Medium | High | Language-first, inclusive content guidelines and review; devotional opt-in |
| Child privacy / legal non-compliance | Low | Very high | No tracking in kid profiles; parental consent flow; legal review before launch |
| Zero budget → too few reviewers to keep up | High | High | Sources-first content needs less review; engine-generated forms need none; spot-checks; recruit volunteers from Phase 0; launch scope sized to reviewer capacity |
| Store fees unpaid → no store listing | Medium | Medium | Web/PWA launch first; Apple nonprofit fee waiver |
| Funding runs out | Medium | High | Low-cost architecture; diversified funding; open source so it can outlive the team |
| Devanagari rendering bugs on some Android devices | Medium | Medium | Bundled fonts; device-matrix testing |
| Reviewer disagreement on "correct" forms | Medium | Low | Lead reviewer decides; accept documented variants |

## 18. Sources (research for this draft)

- Duolingo has no Sanskrit course: [lingoly.io](https://lingoly.io/duolingo-sanskrit/), [duolingoguides.com](https://duolingoguides.com/does-duolingo-have-sanskrit/), [learnkannada (on Duolingo's language selection)](https://learnkannada.onrender.com/compare/duolingo/)
- Little Guru: [App Store listing & reviews](https://apps.apple.com/app/id1554430408), [ICCR press release](https://www.eoiprague.gov.in/section/news/iccr-has-collaborated-with-gamappsportswizz-technologies-to-develop-little-guru-the-world-s-first-gamified-sanskrit-learning-app/), [Scroll.in essay](https://scroll.in/article/998831/gamified-hinduism-dissecting-the-zero-sum-logic-of-digital-nationalism)
- Other apps: [Happily Ever Travels roundup](https://happilyevertravels.com/apps-to-learn-sanskrit/), [Multibhashi](https://multibhashi.com/blogs/what-is-the-best-app-for-learning-the-sanskrit-language/), [Vyoma Labs Android launch](https://www.newswire.com/news/vyoma-labs-launches-the-android-app-versions-of-its-critically-acclaimed-38178), [Sanskrit (App Store)](https://apps.apple.com/us/app/sanskrit/id1528868151)
- Samskrita Bharati method: [Wikipedia](https://en.wikipedia.org/wiki/Samskrita_Bharati), [Sambhashana Shibiram](https://pmh.samskritabharati.in/spoken_samskrit_class), [IIT Madras event](https://www.iitm.ac.in/happenings/events/samskruta-sambhashana-shibhira)
- Grammar engine: [Vidyut docs](https://vidyut.readthedocs.io/en/latest/introduction.html), [vidyut-prakriya crate](https://docs.rs/vidyut-prakriya), [ISCLS 2024 paper](https://aclanthology.org/2024.iscls-1.7.pdf), [Ambuda](https://ambuda.org/about/mission)
- Speech: [IndicConformer Sanskrit model](https://huggingface.co/ai4bharat/indicconformer_stt_sa_hybrid_ctc_rnnt_large), [IndicConformerASR](https://github.com/AI4Bharat/IndicConformerASR), [Su-śrotā Sanskrit ASR](https://huggingface.co/prathoshap/sushrota-sanskrit-asr), [IndicF5 (no Sanskrit)](https://huggingface.co/ai4bharat/IndicF5), [Vāksañcayaḥ corpus (AIKosh)](https://aikosh.indiaai.gov.in/home/datasets/details/v_ksa_caya_sanskrit_asr_corpus.html), [sanskrit-tts (Google TTS lacks Sanskrit)](https://pypi.org/project/sanskrit-tts)
- Dictionaries: [Cologne Digital Sanskrit Dictionaries](https://www.sanskrit-lexicon.uni-koeln.de/), [csl-orig source texts](https://github.com/sanskrit-lexicon/csl-orig), [MW license header](https://sanskrit.uohyd.ac.in/SKT/MW/MWHeader.html)
- Corpus: [Digital Corpus of Sanskrit (DCS) data](https://github.com/OliverHellwig/sanskrit)
- Learning science: [Settles & Meeder 2016, half-life regression](https://preview.aclanthology.org/fix_video/P16-1174.pdf), [Duolingo blog: how we learn](https://blog.duolingo.com/how-we-learn-how-you-learn), [Anki: FSRS](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm), [Gamification misuse case study](https://arxiv.org/pdf/2203.16175)
- Open-source precedent: [LibreLingo (YAML courses)](https://awesome.ecosyste.ms/projects/github.com%2Fkantord%2Flibrelingo)
