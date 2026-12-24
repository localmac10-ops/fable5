"""Tests for the content validator. Run: python -m unittest discover -s tools/content"""

import csv
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(__file__))
from validate import ROOT, Validator  # noqa: E402


class ValidatorTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base = Validator()

    def setUp(self):
        self.base.errors = []
        self.v = self.base

    def word(self, **w):
        w.setdefault("hint", {"en": "x", "hi": "x"})
        self.v.check_word("t", w)
        return self.v.errors

    def test_correct_nominal_passes(self):
        self.assertEqual(self.word(w="रामः", stem="rAma", g="m", case=1, num=1), [])

    def test_wrong_case_ending_is_caught(self):
        errors = self.word(w="रामम्", stem="rAma", g="m", case=1, num=1)
        self.assertEqual(len(errors), 1)
        self.assertIn("rAmaH", errors[0])  # tells the author what the engine expects

    def test_feminine_aa_stem(self):
        self.assertEqual(self.word(w="बालिका", stem="bAlikA", g="f", case=1, num=1), [])

    def test_verb_and_wrong_person(self):
        self.assertEqual(self.word(w="गच्छति", dhatu="01.1137", lakara="lat", person=3, num=1), [])
        self.assertEqual(len(self.word(w="गच्छति", dhatu="01.1137", lakara="lat", person=1, num=1)), 1)

    def test_unknown_stem_is_caught(self):
        errors = self.word(w="कखगः", stem="kaKaga", g="m", case=1, num=1)
        self.assertTrue(any("not in the lexicon" in e for e in errors))

    def test_indeclinable_with_visarga(self):
        self.assertEqual(self.word(w="पुनः", ind=True), [])

    def test_exception_must_match_form(self):
        self.assertEqual(self.word(w="भवान्", exception="bhavan"), [])
        self.assertEqual(len(self.word(w="भवन्", exception="bhavan")), 1)

    def test_hints_required(self):
        self.v.check_word("t", {"w": "रामः", "stem": "rAma", "g": "m", "case": 1, "num": 1})
        self.assertTrue(any("hint" in e for e in self.v.errors))

    def test_syllable(self):
        unit = {"unit": "akshara-u99", "course": "akshara", "section": 1, "order": 99,
                "title": {"en": "x", "hi": "x"},
                "goal": {"en": "x", "hi": "x"}, "tip": {"en": "x", "hi": "x"},
                "items": [{"id": "akshara-u99-001", "type": "syllable", "parts": ["क", "ा"], "sa": "का",
                           "iast": "kā", "source": "drafted", "status": "draft"},
                          {"id": "akshara-u99-002", "type": "syllable", "parts": ["क", "ि"], "sa": "की",
                           "iast": "kī", "source": "drafted", "status": "draft"}]}
        self.v.check_unit("t.yaml", unit, set())
        self.assertEqual(len(self.v.errors), 1)
        self.assertIn("do not join", self.v.errors[0])

    def test_distractors_are_other_forms(self):
        d = self.v.distractors({"w": "फलम्", "stem": "Pala", "g": "n", "case": 2, "num": 1})
        self.assertIn("फलस्य", d)
        self.assertNotIn("फलम्", d)
        self.assertEqual(self.v.distractors({"w": "भवतः", "stem": "Bavat", "g": "m", "case": 6, "num": 1}), [])
        self.assertNotIn("अह", self.v.distractors({"w": "अहम्", "stem": "asmad", "g": "m", "case": 1, "num": 1}))
        self.assertEqual(self.v.distractors({"w": "द्वे", "stem": "dvi", "g": "n", "case": 1, "num": 2}), [])

    def test_distractors_leave_out_equally_right_forms(self):
        etat = self.v.distractors({"w": "एतत्", "stem": "etad", "g": "n", "case": 1, "num": 1})
        self.assertNotIn("एतद्", etat)
        self.assertIn("एतस्य", etat)
        pathatu = self.v.distractors({"w": "पठतु", "dhatu": "01.0381", "lakara": "lot", "person": 3, "num": 1})
        self.assertNotIn("पठतात्", pathatu)
        self.assertIn("पठन्तु", pathatu)

    def test_prefixes_infinitive_and_absolutive(self):
        self.assertEqual(self.word(w="आगच्छति", pre=["AN"], dhatu="01.1137", lakara="lat", person=3, num=1), [])
        self.assertEqual(self.word(w="पठितुम्", dhatu="01.0381", krt="tumun"), [])
        self.assertEqual(self.word(w="गत्वा", dhatu="01.1137", krt="ktvA"), [])
        self.assertEqual(self.word(w="आगत्य", pre=["AN"], dhatu="01.1137", krt="ktvA"), [])
        self.assertEqual(len(self.word(w="गमितुम्", dhatu="01.1137", krt="tumun")), 1)
        self.assertIn("पठित्वा", self.v.distractors({"w": "पठितुम्", "dhatu": "01.0381", "krt": "tumun"}))

    def test_participles_and_passive(self):
        have_gone = {"dhatu": "01.1137", "krt": "ktavatu", "case": 1, "num": 1}
        self.assertEqual(self.word(w="गतवान्", g="m", **have_gone), [])
        self.assertEqual(self.word(w="गतवती", g="f", **have_gone), [])
        self.assertEqual(self.word(w="गच्छन्", dhatu="01.1137", krt="Satf", g="m", case=1, num=1), [])
        self.assertEqual(self.word(w="कर्तव्यम्", dhatu="08.0010", krt="tavya", g="n", case=1, num=1), [])
        self.assertEqual(self.word(w="पठ्यते", dhatu="01.0381", lakara="lat", person=3, num=1, passive=True), [])
        self.assertEqual(len(self.word(w="गतवती", g="m", **have_gone)), 1)
        self.assertIn("गतवती", self.v.distractors({"w": "गतवान्", "g": "m", **have_gone}))

    def test_having_doer_and_conditional(self):
        self.assertEqual(self.word(w="बुद्धिमान्", stem="budDi", matup=True, g="m", case=1, num=1), [])
        self.assertEqual(self.word(w="बलवन्तः", stem="bala", matup=True, g="m", case=1, num=3), [])
        self.assertEqual(self.word(w="वक्तारः", dhatu="02.0058", krt="tfc", g="m", case=1, num=3), [])
        self.assertEqual(self.word(w="अभविष्यत्", dhatu="01.0001", lakara="lrn", person=3, num=1), [])
        self.assertTrue(self.word(w="बुद्धिमान्", stem="budDi", g="m", case=1, num=1))

    def test_causative(self):
        teaches = {"w": "पाठयति", "dhatu": "01.0381", "lakara": "lat", "person": 3, "num": 1}
        self.assertEqual(self.word(**teaches, causative=True), [])
        self.assertEqual(self.word(w="दर्शयितुम्", dhatu="01.1143", krt="tumun", causative=True), [])
        self.assertEqual(self.word(w="पाठितवान्", dhatu="01.0381", krt="ktavatu", g="m", case=1, num=1, causative=True), [])
        self.assertEqual(len(self.word(**teaches)), 1)  # पठति needs the flag to become पाठयति
        wrong = self.v.distractors({**teaches, "causative": True})
        self.assertIn("पठति", wrong)
        self.assertIn("पाठयन्ति", wrong)
        self.assertNotIn("पाठयते", wrong)  # equally right

    def test_someone_something(self):
        some = {"stem": "kim", "cit": True}
        for w, g, case, num in (("कश्चित्", "m", 1, 1), ("काचित्", "f", 1, 1), ("किञ्चित्", "n", 1, 1),
                                ("केचित्", "m", 1, 3), ("कञ्चित्", "m", 2, 1), ("कांश्चित्", "m", 2, 3),
                                ("कस्मिंश्चित्", "m", 7, 1), ("कस्माच्चित्", "m", 5, 1), ("कैश्चित्", "m", 3, 3)):
            self.assertEqual(self.word(w=w, g=g, case=case, num=num, **some), [])
        self.assertEqual(len(self.word(w="कः", g="m", case=1, num=1, **some)), 1)
        self.assertTrue(any("cit goes with" in e for e in self.word(w="रामः", stem="rAma", cit=True, g="m", case=1, num=1)))
        self.assertIn("केचित्", self.v.distractors({"w": "कश्चित्", "g": "m", "case": 1, "num": 1, **some}))

    def test_passive_needs_the_passive_flag(self):
        self.assertEqual(len(self.word(w="पठ्यते", dhatu="01.0381", lakara="lat", person=3, num=1)), 1)

    def test_feminine_adjective(self):
        self.assertEqual(self.word(w="नूतना", stem="nUtanA", g="f", case=1, num=1), [])

    def test_story_and_verse(self):
        rama = {"w": "रामः", "stem": "rAma", "g": "m", "case": 1, "num": 1, "hint": {"en": "x", "hi": "x"}}
        text = {"en": "x", "hi": "x"}
        good = {"story": {"title": text, "lines": [{"who": "ravi", "sa": "रामः।", "words": [rama], **text},
                                                    {"picture": "🐘 🐁", "sa": "रामः।", "words": [rama], **text}],
                          "questions": [{"q": text, "options": [text, {"en": "y", "hi": "y"}], "answer": 1}]}}
        self.v.check_story("t", good)
        self.assertEqual(self.v.errors, [])
        bad = {"story": {"title": text, "lines": [{"who": "nobody", "sa": "रामम्।", "words": [rama], **text}],
                         "questions": [{"q": text, "options": [text, text], "answer": 2}]},
               "verse": {"sa": "रामः।", "words": [rama], **text}}
        self.v.check_story("t", bad)
        found = "\n".join(self.v.errors)
        for expected in ("needs a picture, or who", "should be 'रामः'", "options are the same", "answer must be", "source.en missing"):
            self.assertIn(expected, found)

    def test_unit_and_answer_shapes(self):
        unit = {"unit": "adult-u99", "course": "adult", "section": 1, "order": 99, "title": {"en": "x", "hi": "x"},
                "goal": {"en": "x"}, "tip": {"en": "x", "hi": "x"},
                "items": [{"id": "adult-u99-001", "type": "translate", "sa": "रामः", "en": "Rama", "hi": ["राम"],
                           "word_order": "fixed", "source": "drafted", "status": "draft",
                           "words": [{"w": "रामः", "stem": "rAma", "g": "m", "case": 1, "num": 1,
                                      "hint": {"en": "Rama", "hi": "राम"}}]}]}
        self.v.check_unit("t.yaml", unit, set())
        self.assertTrue(any("goal.hi" in e for e in self.v.errors))
        self.assertTrue(any("en must be a non-empty list" in e for e in self.v.errors))

    def test_word_without_analysis(self):
        self.assertEqual(len(self.word(w="रामः")), 1)

    def test_anusvara_before_consonant_required(self):
        words = [{"w": "बालकः"}, {"w": "फलम्"}, {"w": "खादति"}]
        self.v.check_sentence("t", "बालकः फलं खादति।", words)
        self.assertEqual(self.v.errors, [])
        self.v.check_sentence("t", "बालकः फलम् खादति।", words)
        self.assertEqual(len(self.v.errors), 1)

    def test_comma_blocks_anusvara(self):
        self.v.check_sentence("t", "आम्, तत् पुस्तकम्।", [{"w": "आम्"}, {"w": "तत्"}, {"w": "पुस्तकम्"}])
        self.assertEqual(self.v.errors, [])

    def test_root_with_changed_final_vowel(self):
        self.assertTrue(self.v.root_in_lexicon("01.1065"))  # gE (sings) → lexicon gA
        self.assertEqual(self.word(w="गायति", dhatu="01.1065", lakara="lat", person=3, num=1), [])

    def test_final_m_stays_at_sentence_end(self):
        self.v.check_sentence("t", "सुप्रभातम्।", [{"w": "सुप्रभातम्"}])
        self.assertEqual(self.v.errors, [])

    def test_approved_needs_reviewers(self):
        unit = {"unit": "kids-u99", "course": "kids", "section": 1, "order": 99, "title": {"en": "x", "hi": "x"},
                "goal": {"en": "x", "hi": "x"}, "tip": {"en": "x", "hi": "x"},
                "items": [{"id": "kids-u99-001", "type": "picture_choice", "picture": "🐘", "sa": "गजः",
                           "en": ["elephant"], "hi": ["हाथी"], "source": "drafted",
                           "words": [{"w": "गजः", "stem": "gaja", "g": "m", "case": 1, "num": 1,
                                      "hint": {"en": "elephant", "hi": "हाथी"}}],
                           "status": "approved", "reviewers": ["r1"]}]}
        self.v.check_unit("t.yaml", unit, set())
        self.assertTrue(any("2 reviewer" in e for e in self.v.errors))

    def test_sample_content_is_valid(self):
        v = Validator()
        v.run()
        self.assertEqual(v.errors, [])


class LexiconTest(unittest.TestCase):
    def test_shape(self):
        with open(os.path.join(ROOT, "data/lexicon/lexicon.tsv"), encoding="utf-8") as f:
            rows = list(csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE))
        self.assertEqual(len(rows), 50000)
        self.assertEqual([int(r["rank"]) for r in rows], list(range(1, 50001)))
        self.assertTrue(all(r["gloss"] and r["deva"] and r["slp1"] for r in rows))


if __name__ == "__main__":
    unittest.main()
