# Grammar data

`dhatupatha.tsv` is the *Dhātupāṭha* (list of verb roots) shipped with [vidyut-prakriya](https://github.com/ambuda-org/vidyut). It was sourced from [ashtadhyayi.com](https://ashtadhyayi.com) and shared under the MIT license.

Columns:

- `code` — gaṇa.number;
- `dhatu` — the root in SLP1 with its *it* markers and accents (the exact string `vidyut.prakriya.Dhatu.mula` expects);
- `artha` — the traditional meaning.

Both the content validator and the lexicon build use this file to link verbs to roots.
