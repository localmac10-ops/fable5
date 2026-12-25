# v1 build status

**Date:** 2026-12-25. Sections 1 to 3 came in with PR #1, Section 4 with PR #2, Section 5 with PR #3, and Sections 6 and 7 with PR #4. The app is feature-complete for v1 (except the items marked not built below). All course content is AI-drafted and engine-checked, and waits for human review.

## What exists

| Area | State |
|---|---|
| Content | **110 units, 2,764 items, about 1,050 different words**: Akṣara script path 10 units (165 items); Sanskrit for Everyone 70 units in seven sections (2,138 items); Kids World 30 units (461 items). Every Sanskrit word is re-derived by the Pāṇinian grammar engine (0 errors). Two AI review passes fixed ~30 issues. |
| Base lexicon | 50,000 lemmas from the Digital Corpus of Sanskrit plus the Cologne dictionaries; small reviewed supplements for modern words |
| App | Onboarding, Learn path (levels, test-out, unit challenge, checkpoint), lesson player (13 exercise kinds), FSRS review, Words list, quests and badges, profile stats, settings, Kids World with stickers, parent gate and dashboard, multiple profiles, local persistence. English, Hindi, Marathi and Punjabi. |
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
- **Privacy policy:** in the app at `/privacy` (English, Hindi, Marathi and Punjabi).
- **Launch kit:** web hosting on Vercel, Android/Google Play config with EAS, the Play listing in English and Hindi, an original parrot icon set and screenshots. See [launch/](launch/README.md).
- **Volunteer outreach drafts:** see [outreach/](outreach/README.md).

## Added on 2026-12-22

- **A journey across India:** units are stops (Varanasi, Jaipur, Kutch, Srinagar …) with drawn scenes and recurring travellers. One type, spacing and colour system, own drawings, and one picture set replace mixed fonts and phone emoji.
- **Words are taught before they are asked.** Each unit opens with its goal and one grammar point.
- **Every unit of the main course is complete:** lessons, then a conversation at that unit's place on the journey, with three questions, then a line from an old text. The conversations use only words taught by then, and names (a test checks this).
- **The old lines and their sources:** Taittirīya Upaniṣad 1.11.2, 1.11.1 and 3.7; Chāndogya 6.8.7; Muṇḍaka 3.1.6; Ṛgveda 1.164.46; Pañcatantra; Hitopadeśa, introduction 6; and two lines whose first author is unknown (सर्वे भवन्तु सुखिनः and उद्यमेन हि सिध्यन्ति), which the app says. The wording was checked against online editions, not printed ones.
- **Section 2 of the main course (units 11–20)** follows Section 1. The older units keep their lessons, sentences and learner progress; only some of their wrong-answer choices were replaced by fairer ones. It covers adjectives, possession, "from", polite requests, days and seasons, "should", the past tense, "want to / can", "having done", and ends with the tale of the lion and the hare. Ten new places are drawn for it.
- **Four more Kids World units:** birds and small animals, the kitchen, my things, going places.
- **Section 2's old lines:** Kirātārjunīya 1.4; Hitopadeśa Book 1 (vasudhaiva kuṭumbakam); Bṛhadāraṇyaka 1.3.28; Kaṭha 1.3.14; Vairāgyaśataka 7; Kumārasambhava 5.33 and 1.1; Mahābhārata, the opening of the story of Nala; Bhagavad Gītā 2.38; Pañcatantra Book 1. The Nala line was checked only against informal online copies.
- **Section 3 of the main course (units 21–30)** follows Section 2; nothing in the older units changed. It covers "has done", people's work, cooking, the passive, "the one who / where / if", bigger numbers and money, comparing, "while doing", "must be done", and ends with the tale of the monkey and the crocodile. Ten new places are drawn for it, from Puri to the Narmada.
- **Section 3's old lines:** Bhagavad Gītā 4.1, 2.50, 3.14, 18.73 and 5.8; Mahābhārata 6.2.14; Atharvaveda 3.24.5 and 12.1.12; Hitopadeśa Book 1 (rājadvāre śmaśāne ca). The saying जननी जन्मभूमिः च is not in the oldest manuscripts of the Rāmāyaṇa, and the app says so.
- **Layout holds with enlarged phone text:** every kind of lesson screen was measured at 100%, 115% and 130% text size on 320 and 360 px phones.
- **Reading help in the learner's own script**, for people who can't read Devanagari yet.
- **One honest note** at the start and in settings says that no Sanskrit teacher has reviewed the course yet.
- **Content fixes:** ॠ and ऌ added; obscure practice words replaced; Hindi wording made consistent.

## Added on 2026-12-24

- **Kids World grows from 12 to 30 units** (285 new items, 158 new pictures). Children now learn doing words, feelings, weather, "in" and "where?", "I" and "you", big and small, asking and thanking, and going to places. The first 12 units are unchanged.
- **Eighteen picture books**, one at the end of each new unit: six pages with pictures, one or two short sentences and two questions with pictures. Some retell old fables in our own simple words (the rabbit and the tortoise, the lion and the rabbit, the thirsty crow); the others are our own. They use only words taught by then in Kids World.
- **Nine old lines** close some of these books. They are lines the main course already uses, with the same sources.
- **Kids home:** one big button opens the next level or story, and locked units take one short row each.
- **Not checked:** no Sanskrit teacher or child has tried these units yet.

## Added on 2026-12-23

- **Section 4 of the main course (units 31–40)** follows Section 3; nothing in the older units changed. It covers childhood ("used to", "I was"), middle-voice verbs like यते and लभते, causatives (teach, show, play an instrument), "someone / something / somewhere", "when the sun has set", "if I could, I would", compounds, vowel sandhi inside words, good wishes, and ends with the tale of the tortoise and the two geese. Ten new places are drawn for it, from Santiniketan to Chilika.
- **Section 4's old lines:** Bhagavad Gītā 2.13, 4.39, 7.3 and 6.5; Nītiśataka (no verse number, because editions differ); Cāṇakya Nīti 3.18; Hitopadeśa 1.1; Ṛgveda 10.191.2 and 7.66.16; Pañcatantra 1.344. As before, the wording was checked against online editions, not printed ones.
- **Section 5 of the main course (units 41–50): reading real Sanskrit.** Units 41 to 45 teach how neighbouring words join in print; unit 46 rereads the lion and the hare with every word joined; units 47 to 50 cover the old story past (उवाच, जगाम), long compounds, how a śloka is built, and Bhagavad Gītā 2.47 in full, with the tale of the blue jackal. Ten new places are drawn for it, from Sanchi to Kurukshetra.
- **Two new exercises:** take a joined line apart into its words, and choose how two words are joined. Tapping a joined word shows the words inside it, and "Why?" names the rule.
- **A joining engine** (`tools/content/sandhi.py`) writes every joined line from the separate words by rule. It is tested against printed lines of the Gītā, Raghuvaṃśa and others. A lesson may use only the joining rules taught by then.
- **Section 5's old lines:** Manusmṛti 8.15 and 3.56; Pañcatantra 4.1; Bhagavad Gītā 2.23, 2.10 and 2.47; Cāṇakya Nīti 16.17 (the number differs by edition); Hitopadeśa, introduction 6, now in full; Rāmāyaṇa 1.2.15; and परोपकाराय फलन्ति वृक्षाः and काकः कृष्णः पिकः कृष्णः, whose first authors are unknown. The wording was checked against online editions, not printed ones.
- **The grammar checker now derives causatives** (पाठयति) and किम् + चित् (कश्चित्), and the "Why?" button explains both.

## Added on 2026-12-24

- **Section 6 of the main course (units 51–60): ten old tales.** Each unit retells one tale from the Pañcatantra, the Hitopadeśa or a related collection, and teaches the grammar those books lean on: plural and dual in every case, राजन् and आत्मन्, words like मनः, "having" (बुद्धिमान्), telling a story in the passive, doers like वक्ता, the conditional ("would have"), and words like यथाशक्ति. Nothing in the older units changed. Ten new places are drawn for it, from Bharatpur to Bhimbetka.
- **The tales are retold, not quoted.** They are shortened and told in words taught by then, so details differ from the old books.
- **Section 6's old lines:** Hitopadeśa 1.36, 2.78 and मनस्येकं वचस्येकं; Pañcatantra 3.104, 5.95, 5.68 and 5.35; Rāmāyaṇa 3.37.2; the second half of Abhijñānaśākuntalam 7.4; and गुणी गुणं वेत्ति, whose author is unknown. Verse numbers differ by edition. The wording was checked against online editions, not printed ones.
- **Section 7 of the main course (units 61–70): the library of old books.** Each unit opens one old book or art: the Chāndogya Upaniṣad, Bhāskara's Līlāvatī, Āryabhaṭa's astronomy, medicine, grammar, Kālidāsa's Meghadūta and Śākuntalam, the stage, and the Mahābhārata. It teaches जिज्ञासा words, fractions and sums, short closers like -ज and -स्थ, सु-/दुः-/अन्-, यद्यपि … तथापि, मा भूत्, यस्मिन्/येन/यम्, the stage directions of a play, and comparison with -तर. Ten new places are drawn for it, from Sambhar to Spiti.
- **Section 7's stories are retold and shortened** from the books named in each unit's guide. The bees' riddle uses the sum of the Līlāvatī but simpler steps.
- **Section 7's old lines:** Bhagavad Gītā 4.34; Āryabhaṭīya 2.2 and 4.9; Suśrutasaṃhitā, Sūtrasthāna 15; Meghadūta 2 and Abhijñānaśākuntalam 1.19 (half of each); Abhinayadarpaṇa यतो हस्तः; the Yakṣa's questions in the Mahābhārata (the reading of the common printed text, not of the critical edition); and two verses whose author is unknown, यद्यपि बहु नाधीषे and गच्छन् पिपीलको याति. The wording was compared with what online copies show in search results, not with printed editions.
- **The grammar checker now derives** the conditional (लृङ्), doer nouns in -तृ, and "having" words in -मत् and -वत्; the "Why?" button explains all three.
- **A line with a very long joined word is set one size smaller**, so it fits a small phone with enlarged text.

## Added on 2026-12-25

- **Marathi, the third language of instruction:** every screen, all 110 units (sentences, word meanings, grammar points, stories, questions) and the answers a learner may type. The Sanskrit is the same, and progress carries over when a learner changes language.
- **Punjabi, the fourth language of instruction,** in Gurmukhi, to the same extent. Everyday and careful spelling count as the same answer (ਵਿਚ = ਵਿੱਚ, ਉਸਦਾ = ਉਸ ਦਾ). Learners who choose it get reading help in Gurmukhi first.
- **Both are AI translations that no native speaker has checked.** The app says so wherever one of them is chosen.
- **One text font for every script:** Mukta with the Gurmukhi letters of its sister Mukta Mahee, joined by `tools/fonts.py`. Every word in the lessons was compared with the two source fonts: the letters and their places are the same.
- **Reading help in Gurmukhi is easier to read:** a visible halant instead of rare letters under a letter (ਨਮਸ੍‌ਤੇ).
- **The validator refuses an incomplete translation**, so a new lesson can't reach learners half in another language. The format is in [content/README.md](../content/README.md#further-languages).
- **Small repairs to English answers:** wrong articles ("a alligator"), doubled "!!" and "every year … every year".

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
6. **The seventy stories:** are the conversations natural Sanskrit, and are the forms of address right (an old man and a student; friends among themselves)? The old lines are shown word by word, before sandhi; is that right for the Ṛgveda line in unit 7?
7. **Section 2:**
   - modern words: रेलस्थानकम्, चलचित्रम्, कार्यालयः, युतकम्, ऊरुकम्, उपनेत्रम्, कारयानम्, त्रिचक्रिका;
   - usage: मम ज्वरः अस्ति, दूरे + ablative, चिन्तां मा करोतु, लेखितुम् beside लिखितुम्, कथाम् अवदत्;
   - is the optative (पिबेत्) the best first way to say "should"?
8. **Section 3:**
   - modern words: छायाचित्रम्, चालकः, अभियन्ता, गृहकार्यम्;
   - usage: यत् for "that" after वदति and जानामि, अपेक्षया, मम बुभुक्षा अस्ति, चायं सिद्धम्, शतं रूप्यकाणि, the plain adjective with the ablative (गजः अश्वात् विशालः) beside -तर;
   - is it right to teach -तवत् (गतवान्) to beginners as the easy past, after लङ् (अगच्छत्)?
9. **Section 4:**
   - modern words: पुत्तलिका, चन्द्रयानम्, उपग्रहः, स्मारकम्, पुस्तकालयः, भोजनालयः, शुभकामनाः, शुभयात्रा;
   - usage: सेवते without an object, नीडम् for a nest, संस्कृतं भाषामहे, अस्तं गते for "when it has set", विवाहे आगच्छन्ति, जन्मदिनं शुभं भवतु;
   - units 37 and 38 teach a compound with a sentence such as सूर्यस्य उदयः सूर्योदयः. Is that a good first explanation, or should the traditional विग्रह wording be used?
   - is the optative (गच्छेयम्) right for "I would go", or should conditional लृङ् come first?
10. **Section 5:**
   - is the order of the joining rules right for beginners: -अः first, then the vanishing visarga, र्/श्/स्, vowels, and consonants last?
   - the printed style: we write गृहं गच्छति with ं, keep a space after a vanished visarga (सूर्य उदेति), and join तदेव and कूपेऽपतत् without one. Is that what learners will meet most often?
   - the perfect (लिट्) is taught for reading only. Is that the right limit?
   - usage: क्रौञ्च as सारस, पादुके ददौ, नीलीपात्रम्, मधुरफलखादकः.
11. **Section 6:**
   - the retold tales keep to simple words. Do any of them now say something the old tale does not?
   - usage: गृहीतः for "caught", मृतः इव अतिष्ठत् for "played dead", यथाकालम् for "on time", कवित्वम् for "the poet's gift", न्यायाधीशः (a modern word) in an old tale;
   - आगच्छतु after चेत्, and चेत् with the present for a future condition;
   - is मम पुत्रः भविष्यति right for "I shall have a son"?
12. **Section 7:**
   - do the retold scenes stay fair to the Chāndogya Upaniṣad, the Śākuntalam and the Yakṣa's questions?
   - usage: भूमिः भ्रमति for "the earth turns", अनौषधम् for "what is not a medicine", उदकैः in the plural, जीवयिष्यामि for "I will bring back to life", रङ्गमञ्चः (a modern word);
   - यतः taught both as "where" and as "because";
   - Suśruta's definition of health: is the translation of दोष, अग्नि, धातु and मल plain and correct?
13. **Kids World, units 13–30:**
   - words for modern or everyday things: पाटलम् for a rose, आरक्षकः for a police officer, दूरवाणी for a phone, चतुरस्रम् for a square, शिशुमारः for a dolphin;
   - मन्दः for "slow" (कूर्मः मन्दः): would a child hear "dull" instead?
   - विशालः and लघुः for "big" and "small", and शीतः / उष्णः for weather and fire;
   - speech without इति (माता वदति, अत्र उपविश!): is that acceptable in a first picture book?
14. **Exceptions** (`content/exceptions/*.yaml`): भवान्, नमस्ते, क्षम्यताम्, आगमिष्यति, अतिथिदेवो, जयते, निन्द्यात्, विद्वान्, पूज्यते, बलवान्, श्रद्धावान्, यतति, मित्रवत्, महान्, ते (dative and genitive), एनम्, मा … अगमः / अवधीः / भूः / भूत्, अगच्छन् ("not going"), बहुतरी, विद्वांसः, अस्थीनि (accusative). Each needs a reviewer to confirm its derivation.
