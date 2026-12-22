# Phase 0: Speech (TTS/ASR) evaluation

**Status:** desk research done; listening tests pending. Model downloads (Hugging Face) were blocked from the Phase 0 build environment, so nothing has been run yet. The test protocol below is ready.

## Findings

### Text-to-speech (lesson audio)

| Option | Sanskrit? | License | Notes |
|---|---|---|---|
| Google Cloud TTS | **No** voice found | Paid | A community wrapper (`sanskrit-tts`) substitutes Kannada voices |
| AI4Bharat IndicF5 | **No** (11 languages, no Sanskrit) | — | Its model card recommends Indic-Speak |
| AI4Bharat Indic-TTS (FastPitch + HiFi-GAN) | Not in the language lists we found | Conflicting reports (MIT?) | Verify repo and releases |
| AI4Bharat Indic Parler-TTS / Indic-Speak | Unverified | Verify | Check the model card language list |
| Vagdhenu (2026 paper) | Yes, verse chanting | Unknown | Meter-aware chant TTS; relevant for the Śloka track |
| Device/browser TTS with a Hindi voice | Reads Devanagari | Free | **Unacceptable:** Hindi voices delete the schwa (रामः → "Rām"), which teaches the wrong pronunciation |

**Conclusion:** no ready-made Sanskrit TTS can be trusted for lesson audio today. At zero budget, core audio should come from **volunteer human recordings** (PRD §6.7). TTS gets re-evaluated with the protocol below, and fine-tuning on Vāksañcayaḥ is an option once free GPU time (Colab/Kaggle) is arranged.

### Speech recognition (speaking exercises, P1)

| Option | License | Notes |
|---|---|---|
| AI4Bharat IndicConformer, Sanskrit model (~120M, hybrid CTC/RNNT) | MIT | Dedicated Sanskrit model; 16 kHz mono input |
| IndicConformer-600M multilingual (22 languages) | MIT | Larger; one benchmark reports a Sanskrit score of 5.1 (metric unstated) |
| Su-śrotā (fine-tuned IndicConformer-CTC) | Base-model terms | Recitation-focused; reports CER 7.7% → 4.4% on its held-out set |

**Conclusion:** good ASR exists. The open question is cost: a server costs money, so evaluate running the 120M model on-device or in the browser (quantized ONNX) before P1.

### Open speech data

- **Vāksañcayaḥ:** 78+ hours, ~46k sentences, 22 kHz, listed as CC0 on AIKosh. Mostly śāstra readings, plus stories and radio.
- A 107-hour transcribed Sanskrit speech corpus (WILDRE 2026; license to check).

## Listening-test protocol (TTS)

1. **Test set:** 50 sentences from `content/` covering the pronunciation pitfalls in [pronunciation.md](../pronunciation.md):
   - final visarga echo;
   - schwa retention;
   - dental vs. retroflex;
   - aspiration;
   - vowel length;
   - ऋ and ज्ञ;
   - anusvāra before different consonants.
2. **Raters:** at least 5 volunteer Sanskrit reviewers, blind to the system. Mix in human recordings as a reference.
3. **Scores:** MOS (1–5) for naturalness, plus a pass/fail checklist per pitfall per sentence.
4. **Bar:**
   - MOS ≥ 4.0;
   - zero schwa-deletion errors;
   - ≥ 95% of checklist items pass.

   A TTS that fails stays out of lessons.

## Next steps

1. Recruit voice volunteers (see [CONTRIBUTING](../../CONTRIBUTING.md)): one male adult, one female adult, one child voice (with parental consent).
2. Record Akṣara unit 1 and adult unit 1 first (≈ 40 clips, normal and slow).
3. When GPU time is available, run the protocol on Indic Parler-TTS and on a Vāksañcayaḥ fine-tune.
