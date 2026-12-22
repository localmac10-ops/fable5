# v1 build status

**Date:** 2026-10-20. All of this is in PR #1. The app is feature-complete for v1 (except the items marked not built below). All course content is AI-drafted and engine-checked, and waits for human review.

## What exists

| Area | State |
|---|---|
| Content | **42 units, 1,108 items, about 400 different words**: Akṣara script path 10 units (165 items); Sanskrit for Everyone 20 units in two sections (767 items); Kids World 12 units (176 items). Every Sanskrit word is re-derived by the Pāṇinian grammar engine (0 errors). Two AI review passes fixed ~30 issues. |
| Base lexicon | 50,000 lemmas from the Digital Corpus of Sanskrit plus the Cologne dictionaries; small reviewed supplements for modern words |
| App | Onboarding, Learn path (levels, test-out, unit challenge, checkpoint), lesson player (11 exercise kinds), FSRS review, Words list, quests and badges, profile stats, settings, Kids World with stickers, parent gate and dashboard, multiple profiles, local persistence. English and Hindi UI. |
| Quality | Unit tests for engines, answer checking and builders; content validator tests; browser end-to-end runs of every flow (see the PR) |

## Built by parallel agents

| Wave | Agents | Output |
|---|---|---|
| 0 | lead | Shared contracts: content schema, app module interfaces, curriculum guide |
| 1 | 5 content authors, progress engine, lesson engine | Units, `src/lib/progress`, `src/lib/lesson` + player |
| 1b | 2 content reviewers | Meaning/translation fixes; judgment calls listed below |
| 2 | learner screens, kids + parent screens | All routes |
| 3 | QA (browser end to end + fixes), code reviewer | Bug fixes |

## Added on 2026-10-23

- **Cloud sync (optional):** Supabase free tier. A household sync code, no account or email; progress from every device is merged. See [launch/README.md](launch/README.md#2-cloud-sync-supabase).
- **Privacy policy:** in the app at `/privacy` (English and Hindi).
- **Launch kit:** web hosting on Vercel, Android/Google Play config with EAS, the Play listing in English and Hindi, an original parrot icon set and screenshots. See [launch/](launch/README.md).
- **Volunteer outreach drafts:** see [outreach/](outreach/README.md).

## Added on 2026-12-22

- **A journey across India:** units are stops (Varanasi, Jaipur, Kutch, Srinagar …) with drawn scenes and recurring travellers. One type, spacing and colour system, own drawings, and one picture set replace mixed fonts and phone emoji.
- **Words are taught before they are asked.** Each unit opens with its goal and one grammar point.
- **All twenty units of the main course are complete:** lessons, then a conversation at that unit's place on the journey, with three questions, then a line from an old text. The conversations use only words taught by then, and names (a test checks this).
- **The old lines and their sources:** Taittirīya Upaniṣad 1.11.2, 1.11.1 and 3.7; Chāndogya 6.8.7; Muṇḍaka 3.1.6; Ṛgveda 1.164.46; Pañcatantra; Hitopadeśa, introduction 6; and two lines whose first author is unknown (सर्वे भवन्तु सुखिनः and उद्यमेन हि सिध्यन्ति), which the app says. The wording was checked against online editions, not printed ones.
- **Section 2 of the main course (units 11–20)** follows Section 1. The older units keep their lessons, sentences and learner progress; only some of their wrong-answer choices were replaced by fairer ones. It covers adjectives, possession, "from", polite requests, days and seasons, "should", the past tense, "want to / can", "having done", and ends with the tale of the lion and the hare. Ten new places are drawn for it.
- **Four more Kids World units:** birds and small animals, the kitchen, my things, going places.
- **Section 2's old lines:** Kirātārjunīya 1.4; Hitopadeśa Book 1 (vasudhaiva kuṭumbakam); Bṛhadāraṇyaka 1.3.28; Kaṭha 1.3.14; Vairāgyaśataka 7; Kumārasambhava 5.33 and 1.1; Mahābhārata, the opening of the story of Nala; Bhagavad Gītā 2.38; Pañcatantra Book 1. Kaṭha 1.3.14 and Gītā 2.38 still need checking against an edition; the Vairāgyaśataka and Nala lines were checked only against informal online copies.
- **Layout holds with enlarged phone text:** every kind of lesson screen was measured at 100%, 115% and 130% text size on 320 and 360 px phones.
- **Reading help in the learner's own script**, for people who can't read Devanagari yet.
- **One honest note** at the start and in settings says that no Sanskrit teacher has reviewed the course yet.
- **Content fixes:** ॠ and ऌ added; obscure practice words replaced; Hindi wording made consistent.

## Not built (needs a decision, money or volunteers)

- **Audio:** no Sanskrit TTS passed the bar, and there's no budget for voices. Needs volunteer recordings (`CONTRIBUTING.md`).
- **Daily reminder notifications:** need a device build (expo-notifications).
- **Speech scoring (P1):** needs on-device ASR or donated compute.
- **Apple App Store:** deferred (decision of 2026-10-23); web and Google Play first.
- **Hindi-medium fast track:** sequencing that skips the script path and uses cognates.

## Questions for human Sanskrit reviewers

These come from the AI review passes. All items stay `draft` until a human approves them.

1. **Grammar ahead of where it's taught:**
   - adult-u07 numbers use plurals (taught in u08);
   - adult-u03 uses neuter objects (taught in u05);
   - adult-u01 uses तस्य/तस्याः before u02.
   Keep these as previews, or move the items?
2. **Word choices:**
   - आसन्दः (chair), a supplement word; the lexicon has आसन्दी;
   - सखा vs मित्रम्;
   - चमसः for spoon;
   - नीललोहितवर्णः for purple;
   - विपणिः vs आपणः for market;
   - अध्यापकः vs शिक्षकः;
   - modern coinages: clock times -वादनम्, नारङ्गवर्णः, द्विचक्रिका, लोकयानम्.
3. **Genders:** ओदनः/ओदनम्, चायम्/चायः, नारिकेलम्/नारिकेलः.
4. **Script path:** units 3–7 picture words carry ः/म् before unit 9 teaches the signs; reading drills use bare stems (गज, नगर). Some spellings use anusvāra (संतोष) where सन्तोष is the classical spelling.
5. **Kids pictures:** brother/sister share the boy/girl pictures; is the river picture clear enough?
6. **The twenty stories:** are the conversations natural Sanskrit, and are the forms of address right (an old man and a student; friends among themselves)? The old lines are shown word by word, before sandhi; is that right for the Ṛgveda line in unit 7?
7. **Section 2:**
   - modern words: रेलस्थानकम्, चलचित्रम्, कार्यालयः, युतकम्, ऊरुकम्, उपनेत्रम्, कारयानम्, त्रिचक्रिका;
   - usage: मम ज्वरः अस्ति, दूरे + ablative, चिन्तां मा करोतु, लेखितुम् beside लिखितुम्, कथाम् अवदत्;
   - is the optative (पिबेत्) the best first way to say "should"?
8. **Exceptions** (`content/exceptions/*.yaml`): भवान्, नमस्ते, क्षम्यताम्, आगमिष्यति, अतिथिदेवो, जयते, निन्द्यात्, विद्वान्, पूज्यते. Each needs a reviewer to confirm its derivation.
