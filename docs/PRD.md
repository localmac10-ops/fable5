# PRD — Free Sanskrit Learning App ("Duolingo for Sanskrit")

| | |
|---|---|
| **Status** | Draft v0.1 — for review |
| **Date** | 2026-10-20 |
| **Working name** | *Shuka* (शुकः, "parrot") — placeholder, see [Open questions](#16-open-questions) |
| **Price** | Free for everyone, forever. No ads, no paywalls, no in-app purchases. |
| **Platforms** | Android, iOS, Web — one codebase |
| **v1 audiences** | Adult beginners · Kids 5–10 |
| **v1 instruction languages** | English · Hindi |
| **Content model (launch)** | AI-drafted, grammar-engine-checked, **paid Sanskrit experts verify every item**. Later: open to volunteer scholars and partner institutions. |

---

## 1. Summary

Build the best Sanskrit learning app in the world: the habit-forming, bite-sized, gamified experience of Duolingo, applied to Sanskrit, with three things Duolingo-style apps do not have for Sanskrit today:

1. **Correctness you can trust.** Every Sanskrit form is checked by a Pāṇinian grammar engine and signed off by a human expert before any learner sees it.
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
| Few good audio resources | Human-recorded audio for all core content; TTS only where it passes an expert quality bar. |

### 2.3 Why now

- **Grammar engine:** `vidyut-prakriya` (Ambuda, MIT) implements ~2,000 Aṣṭādhyāyī rules, generates nominal and verbal forms with full derivations, and compiles to WebAssembly.
- **Speech recognition:** AI4Bharat IndicConformer has a dedicated Sanskrit model (≈120M params, MIT). Community fine-tunes (e.g., Su-śrotā) report further gains on recitation.
- **Open speech data:** Vāksañcayaḥ — 78+ h, ~46k Sanskrit sentences, listed CC0 on AIKosh.
- **Scheduling:** FSRS (open source) beats SM-2 in public benchmarks and is used in Anki.
- **LLMs** can now draft lesson content at scale — *only* safe when paired with the grammar engine and expert review (Sanskrit is low-resource; unverified LLM Sanskrit is often wrong).

## 3. Goals and non-goals

### 3.1 Goals (v1)

1. An adult with zero Sanskrit and no Devanagari can, after completing **Section 1**, read Devanagari, hold a simple spoken conversation (introductions, daily routine, places, time, plans), and understand short simplified stories.
2. A child aged 5–10 can recognize the vowels and common letters, ~200 picture words, numbers 1–10, and sing/recite a handful of rhymes and subhāṣitas — in 5-minute sessions, with a parent in control.
3. Duolingo-grade engagement **without** dark patterns: retention targets in §12.
4. **Content error rate below 1 confirmed error per 1,000 learner-facing items.**
5. Runs well on a ₹8,000 Android phone and offline.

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

### 6.3 v1 content scope (draft — to be finalized by lead Sanskrit expert)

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
2. **Free word order:** each sentence item carries a `word_order: free | fixed` flag set by experts. If free, any permutation of the accepted tokens is correct (case endings carry the grammar). Show the most natural order as "Another correct answer".
3. **Sandhi:** accept both sandhi (saṃhitā) and split (pada) forms unless the exercise is testing sandhi.
4. **Typos:** tolerate 1 edit on long stems with a "watch your spelling" note — **never** on endings. रामः vs रामम् is a grammar error, not a typo.
5. **Alternates:** experts list acceptable translations; learners' frequently-rejected answers surface in a review queue (§9.2) so valid alternatives get added.
6. **Explain my answer (free):** on a wrong answer, show what differs and why — e.g., "*object of the verb → accusative → गजम्*", with the derivation from the grammar engine rendered in plain English/Hindi.

### 6.7 Pronunciation and audio

- **Standard:** classical pronunciation as commonly taught (ऋ as syllabic *r̥*, distinct श/ष/स, full schwa, visarga echo). Accepted regional variants (e.g., ज्ञ as *jña*/*gya*/*dnya*, व as *v*/*w*) documented and accepted by the speech scorer. Final standard decided by the expert panel (§16).
- **Human audio** for all core sentences, words, and stories: at least one male and one female adult voice, plus a child voice for Kids World. Slow-speed versions for every sentence.
- **TTS** only for generated drills and only after passing an expert listening test (target ≥ 4.0/5 MOS from 5 Sanskrit experts). Note: this research found no Sanskrit voice in Google Cloud TTS; Indic TTS options must be evaluated in Phase 0; the CC0 Vāksañcayaḥ corpus is a fine-tuning option.
- **Instruction-language-specific drills:** English speakers get dental/retroflex, aspiration, and vowel-length drills; Hindi speakers get schwa (रामः not "Rām"), श/ष, and ऋ drills.

### 6.8 Hindi-medium track is a different course, not a translation

Hindi speakers already read Devanagari and know thousands of tatsama words (जल, विद्यालय, पुस्तक). The Hindi track: skips the script path, moves faster through vocabulary, uses cognates deliberately, and explicitly targets Hindi interference (pronunciation, gender differences, Hindi postpositions vs. Sanskrit case endings). Same KCs and content items underneath; different sequencing and explanations.

## 7. Engagement and gamification (Duolingo parity, ethical)

| Mechanic | Ours | Difference from Duolingo |
|---|---|---|
| Path | ✓ | Same model |
| XP and daily goal | ✓ | Goal options 1/3/5/10 min |
| Streak | ✓ | Streak freezes are earned, not bought; "weekend off" option; streak repair once a month free |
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

### 9.1 Launch pipeline (AI-drafted, expert-verified)

```
Curriculum spec (expert)  →  LLM draft  →  Automatic checks  →  Expert review (2 reviewers)  →  Audio recording  →  QA  →  Live
```

1. **Curriculum spec:** lead Sanskrit expert defines each unit's target lemmas, forms, grammar, and themes.
2. **LLM draft:** sentences, translations (En + Hi), hints, distractors — constrained to the unit's allowed vocabulary and grammar.
3. **Automatic checks (block on failure):**
   - every Sanskrit word form must be generated by `vidyut-prakriya` from a known stem/root or be on an expert-approved exceptions list;
   - every lemma must exist in the course lexicon (seeded from Cologne dictionaries, §13);
   - sandhi consistency check; transliteration round-trip check;
   - vocabulary/grammar must not exceed what the learner has been taught (unit-level "allowed set");
   - back-translation check for En/Hi glosses.
4. **Expert review:** two independent reviewers per sentence (one for single words). Disagreement → lead expert decides. Reviewers also set `word_order` flag and accepted alternates.
5. **Audio:** trained speakers record from approved scripts; second listener QA.
6. **Provenance:** every item stores who/what drafted it, check results, reviewers, approval date. **No AI-generated content reaches learners without human approval.**

### 9.2 Live quality loop

- "Report a problem" on every exercise (wrong answer accepted/rejected, audio issue, translation issue).
- Reports + top rejected learner answers → triage queue. Target: confirmed errors fixed within 7 days; content hot-patched without an app release.
- Per-item analytics (error rate, time) flag confusing items for expert review.

### 9.3 Post-launch: community contributors

- Open contribution portal for vetted volunteer scholars, teachers, and partner institutions (universities, Sanskrit organizations).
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
- Font: Noto Sans/Serif Devanagari, verified on all supported Android versions for correct conjunct and mātrā rendering.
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
| Backend | Managed Postgres + Auth + Storage (e.g., Supabase) with row-level security; append-only review-event sync | Low ops, cheap at scale for a free app |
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

- **Structure:** nonprofit entity (e.g., Section 8 company or trust in India) — to be decided.
- **Funding:** optional, non-nagging donations; institutional grants (education / Indian knowledge systems programs); CSR funding (education is an eligible CSR activity in India); university and foundation partnerships.
- **Cost control:** static content on CDN, client-side scheduling, build-time grammar generation, ASR rate-limited, no runtime LLM calls in v1.
- **Licensing:**
  - App code: open source (license TBD — AGPL-3.0 keeps forks open; MIT/Apache maximizes reuse).
  - Original course content: CC BY-SA 4.0.
  - Monier-Williams and other Cologne (CDSL) dictionary data are CC BY-NC-SA — fine for a free, non-commercial app, but kept as a **separate dataset** with its own attribution and license so course content licensing stays clean.
  - Third-party models/data used only under compatible licenses (vidyut: MIT; IndicConformer: MIT; Vāksañcayaḥ: CC0 — verify each before use).

## 15. Roadmap

| Phase | Duration (est.) | Exit criteria |
|---|---|---|
| **0 — Foundations** | 6–8 weeks | Expert panel hired; pronunciation standard set; content schema + pipeline + review tool working; grammar-engine validation running in CI; TTS/ASR evaluation report; clickable prototype tested with 10 adults + 5 kids |
| **1 — MVP build** | 10–12 weeks | Akṣara path, Section 1 Units 1–5, Kids World 1 Units 1–4, all P0 features; closed alpha (100 learners) |
| **2 — Beta** | 6–8 weeks | Section 1 complete; pre/post learning study; error rate < 1/1,000; open beta (1,000–5,000 learners), En + Hi |
| **3 — Public launch** | — | All P0 metrics instrumented; store listings; launch partners |
| **4 — Grow** | ongoing | P1 features; Section 2; community contributor portal; then school-board track and regional languages |

## 16. Open questions

1. **Name and mascot** — keep *Shuka*/parrot? Run a naming check (trademarks, app stores, domains).
2. **Pronunciation standard** — confirm with expert panel (ऋ, ज्ञ, व, visarga, anusvāra before various consonants).
3. **Budget** — expert reviewers, voice talent, illustration, legal, hosting. Needed to size Phase 0 hiring.
4. **Legal entity** — nonprofit structure and jurisdiction; who owns the content license.
5. **Devotional content** — confirm it stays opt-in (Śloka track) and out of the core path.
6. **Code license** — AGPL-3.0 vs. MIT/Apache-2.0.
7. **Romanization default** — IAST everywhere, or simplified romanization for kids?
8. **Account requirement for kids** — allow fully local child profiles without any parent account?

## 17. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AI-drafted Sanskrit contains errors | High | High | Grammar-engine gate + 2 human reviewers + report loop; error-rate SLO |
| Correct answers rejected (free word order, sandhi, alternates) → frustration | High | High | `word_order` flag, sandhi-aware checker, rejected-answer mining, fast hot-patches |
| Poor Sanskrit TTS/ASR quality | Medium | Medium | Human audio for core; ASR is P1 and optional; expert MOS gate for TTS |
| Scope creep ("all learners" at once) | High | High | v1 locked to adults + kids, En + Hi; other audiences sequenced in roadmap |
| Perceived as sectarian or political | Medium | High | Language-first, inclusive content guidelines and review; devotional opt-in |
| Child privacy / legal non-compliance | Low | Very high | No tracking in kid profiles; parental consent flow; legal review before launch |
| Funding runs out | Medium | High | Low-cost architecture; diversified funding; open source so it can outlive the team |
| Devanagari rendering bugs on some Android devices | Medium | Medium | Bundled Noto fonts; device-matrix testing |
| Expert disagreement on "correct" forms | Medium | Low | Lead expert decides; accept documented variants |

## 18. Sources (research for this draft)

- Duolingo has no Sanskrit course: [lingoly.io](https://lingoly.io/duolingo-sanskrit/), [duolingoguides.com](https://duolingoguides.com/does-duolingo-have-sanskrit/), [learnkannada (on Duolingo's language selection)](https://learnkannada.onrender.com/compare/duolingo/)
- Little Guru: [App Store listing & reviews](https://apps.apple.com/app/id1554430408), [ICCR press release](https://www.eoiprague.gov.in/section/news/iccr-has-collaborated-with-gamappsportswizz-technologies-to-develop-little-guru-the-world-s-first-gamified-sanskrit-learning-app/), [Scroll.in essay](https://scroll.in/article/998831/gamified-hinduism-dissecting-the-zero-sum-logic-of-digital-nationalism)
- Other apps: [Happily Ever Travels roundup](https://happilyevertravels.com/apps-to-learn-sanskrit/), [Multibhashi](https://multibhashi.com/blogs/what-is-the-best-app-for-learning-the-sanskrit-language/), [Vyoma Labs Android launch](https://www.newswire.com/news/vyoma-labs-launches-the-android-app-versions-of-its-critically-acclaimed-38178), [Sanskrit (App Store)](https://apps.apple.com/us/app/sanskrit/id1528868151)
- Samskrita Bharati method: [Wikipedia](https://en.wikipedia.org/wiki/Samskrita_Bharati), [Sambhashana Shibiram](https://pmh.samskritabharati.in/spoken_samskrit_class), [IIT Madras event](https://www.iitm.ac.in/happenings/events/samskruta-sambhashana-shibhira)
- Grammar engine: [Vidyut docs](https://vidyut.readthedocs.io/en/latest/introduction.html), [vidyut-prakriya crate](https://docs.rs/vidyut-prakriya), [ISCLS 2024 paper](https://aclanthology.org/2024.iscls-1.7.pdf), [Ambuda](https://ambuda.org/about/mission)
- Speech: [IndicConformer Sanskrit model](https://huggingface.co/ai4bharat/indicconformer_stt_sa_hybrid_ctc_rnnt_large), [IndicConformerASR](https://github.com/AI4Bharat/IndicConformerASR), [Su-śrotā Sanskrit ASR](https://huggingface.co/prathoshap/sushrota-sanskrit-asr), [IndicF5 (no Sanskrit)](https://huggingface.co/ai4bharat/IndicF5), [Vāksañcayaḥ corpus (AIKosh)](https://aikosh.indiaai.gov.in/home/datasets/details/v_ksa_caya_sanskrit_asr_corpus.html), [sanskrit-tts (Google TTS lacks Sanskrit)](https://pypi.org/project/sanskrit-tts)
- Dictionaries: [Cologne Digital Sanskrit Dictionaries](https://www.sanskrit-lexicon.uni-koeln.de/), [MW license header](https://sanskrit.uohyd.ac.in/SKT/MW/MWHeader.html)
- Learning science: [Settles & Meeder 2016, half-life regression](https://preview.aclanthology.org/fix_video/P16-1174.pdf), [Duolingo blog: how we learn](https://blog.duolingo.com/how-we-learn-how-you-learn), [Anki: FSRS](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm), [Gamification misuse case study](https://arxiv.org/pdf/2203.16175)
- Open-source precedent: [LibreLingo (YAML courses)](https://awesome.ecosyste.ms/projects/github.com%2Fkantord%2Flibrelingo)
