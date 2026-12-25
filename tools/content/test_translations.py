"""Tests for the further instruction languages. Run: python -m unittest discover -s tools/content"""

import copy
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(__file__))
from translations import answers, merge  # noqa: E402

UNIT = {
    "unit": "kids-u99", "title": {"en": "t", "hi": "t"}, "goal": {"en": "g", "hi": "g"}, "tip": {"en": "t", "hi": "t"},
    "items": [{"id": "kids-u99-001", "type": "translate", "sa": "x", "en": ["He reads."], "hi": ["x"],
               "words": [{"w": "पठति", "hint": {"en": "reads", "hi": "पढ़ता है"}}]}],
    "story": {"title": {"en": "s", "hi": "s"}, "lines": [{"sa": "x", "en": "x", "hi": "x"}],
              "questions": [{"q": {"en": "q", "hi": "q"}, "options": [{"en": "a", "hi": "a"}, {"en": "b", "hi": "b"}], "answer": 0}]},
}
GOOD = """title: शीर्षक
goal: ध्येय
tip: सूचना
items: {kids-u99-001: "तो {वाचतो,शिकतो}."}
story: {title: गोष्ट, lines: [ओळ], questions: [{q: "कोण?", options: [ससा, कासव]}]}
"""
WORDS = "en\thi\tmr\nreads\tपढ़ता है\tवाचतो\n"


class TranslationsTest(unittest.TestCase):
    def run_merge(self, text, words=WORDS):
        with tempfile.TemporaryDirectory() as root:
            folder = os.path.join(root, "content/translations/mr")
            os.makedirs(folder)
            for name, body in (("kids-u99.yaml", text), ("words.tsv", words)):
                if body is not None:
                    with open(os.path.join(folder, name), "w", encoding="utf-8") as f:
                        f.write(body)
            unit, errors = copy.deepcopy(UNIT), []
            merge(root, [unit], lambda where, msg: errors.append(f"{where}: {msg}"))
            return unit, errors

    def test_a_complete_translation_is_merged(self):
        unit, errors = self.run_merge(GOOD)
        self.assertEqual(errors, [])
        self.assertEqual(unit["items"][0]["mr"], ["तो वाचतो.", "तो शिकतो."])
        self.assertEqual(unit["items"][0]["words"][0]["hint"]["mr"], "वाचतो")
        self.assertEqual(unit["story"]["questions"][0]["options"][1]["mr"], "कासव")

    def test_every_gap_is_reported(self):
        for text, words, expected in (
            (None, WORDS, "not translated"),
            (GOOD.replace("tip: सूचना\n", ""), WORDS, "tip missing"),
            (GOOD.replace("kids-u99-001", "kids-u99-002"), WORDS, "kids-u99-001 missing"),
            (GOOD.replace("lines: [ओळ]", "lines: [ओळ, ओळ]"), WORDS, "2 story lines"),
            (GOOD.replace("कासव", "ससा"), WORDS, "two options are the same"),
            (GOOD, "en\thi\tmr\n", "no meaning for पठति"),
            (GOOD, WORDS + "old\tपुराना\tजुना\n", "no lesson uses"),
        ):
            with self.subTest(expected):
                self.assertTrue(any(expected in e for e in self.run_merge(text, words)[1]))

    def test_answers(self):
        self.assertEqual(answers("{a,b} c / d"), ["a c", "b c", "d"])
        with self.assertRaises(ValueError):
            answers("{a,b,c,d,e} {a,b,c,d,e}")


if __name__ == "__main__":
    unittest.main()
