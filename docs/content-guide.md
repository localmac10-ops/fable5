# Content authoring guide (v1 course)

Read with [content/README.md](../content/README.md) (file format) and [pronunciation.md](pronunciation.md). Everything here is enforced by review; the format rules are also enforced by `tools/content/validate.py`.

## Principles

1. **Correct first.** Every word must pass the grammar engine. If a correct form fails, don't bend the analysis: add a reviewed entry to your exceptions file with the Pāṇinian derivation.
2. **Comprehensible.** A unit uses only words and grammar taught in it or earlier units of the same course (plus a few function words). New words per unit: about 10–20.
3. **Frequency-guided.** Prefer words with a low `rank` in `data/lexicon/lexicon.tsv`, unless the theme needs a concrete everyday word.
4. **Conversation-first, Samskrita Bharati style.** Short, natural spoken sentences. Sections 1 to 4 write words separately (pada style): the only sandhi is म् → ं before a consonant. Sandhi inside a word (सूर्योदयः) is explained in unit 38. No sandhi between words in Sections 1 to 4 (रामः गच्छति, not रामो गच्छति).
5. **For everyone.** Everyday life, school, family, food, nature, travel. Use varied names: Rāma, Sītā, Gītā, Arjuna, Kṛṣṇa, Anu, Ravi, Meera, and so on, balanced by gender. Keep devotional/religious statements out of the core path.
6. **Translations people actually type.** List every common correct English and Hindi rendering in `en`/`hi` ("The boy reads." / "The boy is reading." / "A boy reads."). The first entry is the one shown and used for tiles: keep it simple.
7. **Hints in English and Hindi** on every word: short meaning plus role, e.g. `{en: "fruit (object)", hi: "फल (कर्म)"}`. Other languages live in `content/translations/` (see [content/README.md](../content/README.md#further-languages)): a new or changed text needs its translation there too, or the validator stops.
8. **`word_order: free`** for ordinary sentences; `fixed` for greetings and set phrases.

## Course outline

### Akṣara (script path): course `akshara`, section 1

Item mix per unit: `letter` items (each letter with an IAST and a pronunciation hint), `sound_contrast` items (minimal pairs from pronunciation.md §5), `syllable` items (parts → syllable), and 2–4 `picture_choice` words that use only letters taught so far. 12–25 items per unit.

| Unit | File | Content |
|---|---|---|
| 1 | u01-vowels | (exists) अ–औ |
| 2 | u02-velars | क ख ग घ ङ; contrasts क/ख, ग/घ |
| 3 | u03-palatals | च छ ज झ ञ |
| 4 | u04-retroflex | ट ठ ड ढ ण; contrast with dentals is in unit 5 |
| 5 | u05-dentals | त थ द ध न; contrasts त/ट, द/ड, न/ण |
| 6 | u06-labials | प फ ब भ म; फ is not "f" |
| 7 | u07-semivowels-sibilants | य र ल व; श ष स; ह |
| 8 | u08-matras | vowel signs ा ि ी ु ू ृ े ै ो ौ on consonants (syllable items) |
| 9 | u09-signs | anusvāra ं, visarga ः, candrabindu ँ, virāma ्, avagraha ऽ |
| 10 | u10-conjuncts-numerals | क्ष त्र ज्ञ श्र द्य स्व etc. (syllable items), Devanagari digits ०–९ (letter items) |

### Sanskrit for Everyone: course `adult`, section 1 (≈ Pre-A1 → A1)

30–45 items per unit (mostly `translate`, a few `picture_choice` for concrete nouns).

| Unit | File | Theme | Grammar |
|---|---|---|---|
| 1 | u01-greetings | (exists, 12) Greetings, names | expand to ~30: नमः, भवतः/भवत्याः नाम किम्, मम नाम, अहम्, अस्मि |
| 2 | u02-this-that | Things around me | एषः/एषा/एतत्, सः/सा/तत्, किम्; gender of nouns |
| 3 | u03-what-people-do | (exists, 8) What people do | expand to ~30: लट् 3rd sg, common verbs |
| 4 | u04-me-and-you | Me and you | लट् 1st/2nd sg: अहं पठामि, त्वं पठसि; भवान्/भवती + 3rd-person verb |
| 5 | u05-food-objects | Food and objects | accusative (द्वितीया) sg: फलं खादति, जलं पिबति, पुस्तकं पठति |
| 6 | u06-places | Places | locative (सप्तमी) sg, कुत्र, अत्र/तत्र: गृहे, विद्यालये, उद्याने |
| 7 | u07-numbers-time | Numbers and time | 1–10 (counting forms), कदा, समयः; simple time phrases |
| 8 | u08-two-and-many | Two and many | dual and plural nominative + verb agreement: बालकौ पठतः, बालकाः पठन्ति |
| 9 | u09-with-for | With, for | instrumental (तृतीया) with सह; dative (चतुर्थी) of purpose/recipient |
| 10 | u10-plans | Plans | future (लृट्): श्वः गमिष्यामि; अद्य/श्वः/परश्वः |

### Sanskrit for Everyone: course `adult`, section 2 (≈ A1)

Follows Section 1 on the path. Its checkpoint and Section 1's are both optional. 36–41 items, a story and a verse per unit.

| Unit | File | Place | Grammar and theme |
|---|---|---|---|
| 11 | u11-what-is-it-like | Madurai | adjectives that agree; कीदृशः; colours |
| 12 | u12-whose-is-it | Mysuru | genitive (रामस्य, सीतायाः, मातुः); family, belongings |
| 13 | u13-from-where | Hyderabad | ablative (गृहात्); directions; before and after; आगच्छति |
| 14 | u14-please | Mumbai | imperative, polite (-तु) and familiar; मा |
| 15 | u15-days-and-seasons | Ujjain | locative of time; weekdays, six seasons, sky |
| 16 | u16-health | Rishikesh | optative "should"; body and health |
| 17 | u17-what-happened | Nalanda | past tense (लङ्) |
| 18 | u18-want-and-can | Darjeeling | -तुम् with इच्छामि and शक्नोमि; किमर्थम् |
| 19 | u19-after-doing | Kolkata | -त्वा and -य; प्रथमम्, ततः |
| 20 | u20-lion-and-hare | Sundarbans | reported speech with इति; a whole Pañcatantra tale |

### Sanskrit for Everyone: course `adult`, section 3 (≈ A1 to A2)

30–40 items, a story and a verse per unit. The places are listed in `app/src/components/screens/journey.ts`.

| Unit | File | Place | Grammar and theme |
|---|---|---|---|
| 21 | u21-have-done | Puri | past participle -तवत्: गतवान्, गतवती |
| 22 | u22-professions | Mahabalipuram | work and professions |
| 23 | u23-kitchen | Goa | cooking; what is in, what is missing, taste |
| 24 | u24-is-done | Ajanta | passive: पठ्यते, दृश्यते; लिखितम्, कृतम् |
| 25 | u25-whoever | Jaisalmer | यः … सः, यत्र … तत्र, यदि … तर्हि; यत् "that" |
| 26 | u26-money | Delhi | twenty to a thousand, ordinals, money |
| 27 | u27-comparing | Ladakh | comparing: ablative, अपेक्षया, -तर, -तम, इव |
| 28 | u28-while-doing | Shimla | present participle: गच्छन्, हसन्ती |
| 29 | u29-must-do | Meghalaya | must be done: कर्तव्यम्, रक्षणीयम् |
| 30 | u30-monkey-crocodile | Narmada | a whole Pañcatantra tale |

### Sanskrit for Everyone: course `adult`, section 4 (≈ A2)

30–36 items, a story and a verse per unit.

| Unit | File | Place | Grammar and theme |
|---|---|---|---|
| 31 | u31-when-i-was-small | Santiniketan | past tense with अहम्/वयम्, आसम्, आस्म; -ति स्म "used to"; childhood |
| 32 | u32-i-try | Amritsar | middle-voice verbs in the present: यते, लभते, सेवते, वन्दे; serving and trying |
| 33 | u33-teach-me | Thanjavur | causatives: पाठयति, दर्शयति, श्रावय, वादयति; music and dance |
| 34 | u34-someone-something | Lucknow | किम् + चित्: कश्चित्, काचित्, किञ्चित्, कुत्रचित्; उपरि, अधः, अन्तः, बहिः |
| 35 | u35-when-the-sun-rose | Agra | locative absolute: सूर्ये अस्तं गते, अतिथौ आगते; dusk and moonlight |
| 36 | u36-i-would-fly | Sriharikota | optative for "could, would, may": यदि … स्यात् तर्हि … गच्छेयम्; space |
| 37 | u37-two-words-in-one | Valley of Flowers | compounds: नीलकमलम्, राजपुत्रः, जलपात्रम्; महान् → महा- |
| 38 | u38-joined-sounds | Tawang | vowel sandhi inside words: अ + उ → ओ, अ + ई → ए, अ + आ → आ |
| 39 | u39-good-wishes | Udaipur | wishes with the imperative: अस्तु, सन्तु, भव, जीव; weddings and festivals |
| 40 | u40-tortoise-and-geese | Chilika | dual past: अवदताम्, अनयताम्; a whole Pañcatantra tale |

### Sanskrit for Everyone: course `adult`, section 5 (≈ A2, reading)

20–35 items, a story and a verse per unit. Every line has `joined` text (see [content/README.md](../content/README.md)).

| Unit | File | Place | Grammar and theme |
|---|---|---|---|
| 41 | u41-words-join-hands | Sanchi | -अः → -ओ and ऽ; final म् + vowel |
| 42 | u42-into-the-mist | Gangtok | the visarga that vanishes: सूर्य उदेति, मेघा गच्छन्ति, स गच्छति |
| 43 | u43-the-weavers-thread | Kanchipuram | visarga → र्, श्, स्: रविर्गच्छति, रामश्च, नमस्ते |
| 44 | u44-where-rivers-meet | Prayagraj | vowels: नास्ति, नेच्छामि, अत्रैव, इत्यस्ति, जलेऽस्ति |
| 45 | u45-leaves-of-palm | Pune | final consonants: तदेव, तन्न, तच्च, गायन्नागच्छति, वृक्षांश्च |
| 46 | u46-the-lion-again | Gir | no new rule: the lion and the hare, all joined |
| 47 | u47-long-long-ago | Chitrakoot | the old story past (लिट्), for reading: उवाच, जगाम, ददर्श |
| 48 | u48-long-words | Rameswaram | long compounds, read from the end; compounds that describe someone (नीलकण्ठः) |
| 49 | u49-how-a-verse-walks | Bithoor | the śloka: four quarters of eight syllables, light and heavy |
| 50 | u50-your-right-is-the-work | Kurukshetra | Bhagavad Gītā 2.47 in full; the blue jackal |

### Sanskrit for Everyone: course `adult`, section 6 (A2, ten old tales)

19–24 items, a story and a verse per unit. Each story is one old tale retold in words taught by then, and the closing verse usually comes from the same tale. No new joining rules: every line has `joined` text.

| Unit | File | Place | Tale | Grammar |
|---|---|---|---|---|
| 51 | u51-doves-and-the-net | Bharatpur | the doves who flew off with the net | the plural in every case: कपोतैः, कपोतेभ्यः, कपोतेषु |
| 52 | u52-two-parrots | Gwalior | the king and the two parrots | राजन्, आत्मन्, नामन्: राज्ञा, आत्मनः, नाम्ना |
| 53 | u53-three-rogues | Almora | the three rogues and the goat | words in -अस्: मनः, मनसा, मनसि, वचः, यशः |
| 54 | u54-elephants-and-mice | Nilgiri Hills | the elephants and the mice | "having": बुद्धिमान्, बलवान्, गुणी, बली |
| 55 | u55-iron-balance | Surat | the balance that mice ate | telling a story in the passive: तेन पुत्रः स्थापितः |
| 56 | u56-two-headed-bird | Loktak Lake | the bird with two heads | the dual in every case: हस्ताभ्याम्, ग्रीवयोः, उभौ |
| 57 | u57-the-singing-donkey | Nashik | the donkey who sang | qualities in -ता and -त्वम्; doers: वक्ता, श्रोता, दाता |
| 58 | u58-three-fishes | Bhopal | the three fishes | the conditional (लृङ्): अगमिष्यत्, अजीविष्यत् |
| 59 | u59-pot-of-flour | Madhubani | the father of Somaśarman | यथाशक्ति, यथाकालम्, प्रतिवर्षम्; the future |
| 60 | u60-lion-makers | Bhimbetka | the four friends and the lion | review of the section |

### Sanskrit for Everyone: course `adult`, section 7 (A2, the library of old books)

21–24 items, a story and a verse per unit. Each unit opens one old book or art; the story retells a scene from it in words taught by then, and the closing verse comes from the same field.

| Unit | File | Place | Book or art | Grammar |
|---|---|---|---|---|
| 61 | u61-salt-in-water | Sambhar Salt Lake | Chāndogya Upaniṣad: Śvetaketu and the salt | "the wish to": जिज्ञासा, जिज्ञासुः, पिपासुः |
| 62 | u62-bees-and-zero | Vijayapura | Bhāskara's Līlāvatī | numbers, fractions, sums, शून्यम् |
| 63 | u63-the-boat-and-the-stars | Patna | Āryabhaṭa's astronomy | short closers -ज, -स्थ, -ग; यद्वत् … तद्वत् |
| 64 | u64-not-a-medicine | Rajgir | medicine: Jīvaka's test | सु-, दुः-, निः-, अन्- |
| 65 | u65-the-king-and-the-sweets | Paithan | grammar: मोदकैः मां ताडय | यद्यपि … तथापि; मा भूत् |
| 66 | u66-the-cloud-messenger | Ramtek | Kālidāsa's Meghadūta | यम्, येन, यस्मिन्, यस्याम् |
| 67 | u67-the-boy-and-the-lion-cub | Kotdwar | Kālidāsa's Śākuntalam, act 7 | how a play is written: निष्क्रान्तः, आत्मगतम् |
| 68 | u68-eight-flavours | Thrissur | the stage and its rasas | feelings; यतः … ततः and यतः "because" |
| 69 | u69-the-questions-at-the-lake | Nainital | Mahābhārata: the Yakṣa's questions | comparing: वातात् शीघ्रतरम् |
| 70 | u70-the-ant-and-the-eagle | Spiti Valley | review | गच्छन् and अगच्छन् |

### Kids World: course `kids`, section 1

Units 1–12 are pictures and first words. Units 13–30 add short sentences, and each ends with a picture book of six pages. Each unit uses only words taught by then in Kids World.

Mostly `picture_choice` (pictures, written as an emoji in the YAML; the app shows the same picture from one set on every device, so a new emoji must also be added with `app/scripts/build-art.mjs`), plus 3–7 short `translate` sentences per unit. 10–19 items per unit. In units 1–12, words are in nominative singular unless the unit is about numbers.

| Unit | File | Theme |
|---|---|---|
| 1 | u01-animals | (exists) animals |
| 2 | u02-fruits-food | फलानि, food: आम्रम्, कदलीफलम्, जलम्, दुग्धम् … |
| 3 | u03-numbers | 1–10 counting forms with 1️⃣…🔟 |
| 4 | u04-family | माता, पिता, भ्राता, भगिनी, पितामहः … |
| 5 | u05-body | हस्तः, पादः, नेत्रम्, कर्णः, नासिका, मुखम् … |
| 6 | u06-colors | colors as nouns (e.g. रक्तवर्णः) with 🔴🟢🔵 … |
| 7 | u07-nature | सूर्यः, चन्द्रः, वृक्षः, पुष्पम्, नदी, पर्वतः … |
| 8 | u08-my-day | नमः, सुप्रभातम्, अहं बालकः/बालिका, एषः मम … |
| 9 | u09-birds-and-small-friends | मयूरः, हंसः, उलूकः, मण्डूकः, पिपीलिका … |
| 10 | u10-in-the-kitchen | आलुकम्, पलाण्डुः, लवणम्, चमसः … |
| 11 | u11-my-things | युतकम्, घटी, स्यूतः, उपनेत्रम् … with मम |
| 12 | u12-going-places | कारयानम्, रेलयानम्, विमानम्, नौका … |
| 13 | u13-run-jump-laugh | धावति, हसति, रोदिति, नृत्यति …; story: The rabbit and the tortoise |
| 14 | u14-how-i-feel | प्रसन्नः / प्रसन्ना, दुःखितः, श्रान्तः …; story: Why is the baby crying? |
| 15 | u15-wind-rain-rainbow | वायुः, विद्युत्, हिमम्; उष्णः, शीतः; story: The rainy day |
| 16 | u16-in-the-forest | भल्लूकः, वृकः, लोमशा; "in": वने, जले; story: The clever rabbit |
| 17 | u17-on-the-farm | अजः, मेषः, वृषभः; अपि "also"; story: The big carrot |
| 18 | u18-in-the-garden | कमलम्, नीडः, बीजम्; कुत्र "where?"; story: The little seed |
| 19 | u19-by-the-sea | तिमिः, कर्कटः, शङ्खः; अस्ति, न अस्ति; story: Where is the crab? |
| 20 | u20-at-school | शिक्षिका, लेखनी, घण्टा; अहं पठामि, तव; story: Where is my pen? |
| 21 | u21-who-is-it | वैद्यः, पाचकः, सैनिकः; कः एषः? का एषा?; story: Who is at the door? |
| 22 | u22-big-and-small | विशालः, लघुः, शीघ्रः, मन्दः, गुरुः; story: The elephant and the mouse |
| 23 | u23-yum | सूपः, पायसम्, काकः, घटः; अहं जलं पिबामि; story: The thirsty crow |
| 24 | u24-festival-day | पटहः, वेणुः, माला; many: नृत्यन्ति, गायन्ति; story: The present |
| 25 | u25-lets-play | पुत्तलिका, वृत्तम्, चक्रम्; क्रीडति / क्रीडामि / क्रीडन्ति; story: Hide and seek |
| 26 | u26-in-my-house | दर्पणः, सम्मार्जनी, चषकः; सः, सा; story: The cat in the mirror |
| 27 | u27-day-and-night | प्रभातम्, सन्ध्या, आकाशः; रात्रौ "at night"; story: Good night, everyone |
| 28 | u28-king-and-queen | राज्ञी, दुर्गम्, मुकुटम्; ददाति; story: The king's crown |
| 29 | u29-come-sit-look | आगच्छ, उपविश, पश्य; मा "don't"; धन्यवादः; story: The parrot who says it all again |
| 30 | u30-where-shall-we-go | ग्रामः, नगरम्, आपणः; अहं ग्रामं गच्छामि; story: To the city and home again |

## Story and verse (once per unit)

After its levels, a unit can have a conversation and one line from an old text. See `content/courses/adult/u01-greetings.yaml`.

- `story`: a title, 8–12 `lines` and 2–4 `questions`. Each line has a `who` (one of the cast listed in `SPEAKERS` in `tools/content/validate.py`), the Sanskrit, translations and word analysis like any sentence. Use only words and forms taught up to this unit.
- A picture book (Kids World) has a `picture` on each line instead of a speaker: one to three emoji with spaces between them. The options of its questions may have a `picture` too.
- `verse`: one short line from an out-of-copyright text, with translations, word analysis and its exact source.

The validator checks both like normal items.

## Files you own (parallel authors)

Each author works only in their own files so parallel work never conflicts:

- the unit files assigned to you in `content/courses/<course>/`;
- `data/lexicon/supplement/<your-name>.tsv`: modern words missing from the lexicon (same columns as `core.tsv`; SLP1 must match the Devanagari);
- `content/exceptions/<your-name>.yaml`: forms the engine can't derive (with the derivation);
- item ids `<unit>-NNN` in your units only. Keep existing ids stable when expanding a unit; append new ones.

Run `python tools/content/validate.py` until it reports 0 errors. Don't run `--export` (the integrator does).
