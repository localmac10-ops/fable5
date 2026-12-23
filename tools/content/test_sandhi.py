"""The joining rules, against lines as printed in editions of old texts, and rule by rule."""

import unittest

from vidyut.lipi import Scheme, transliterate

from sandhi import SandhiError, join, joint, wrong_joints


def slp(s):
    return transliterate(s, Scheme.Devanagari, Scheme.Slp1)


def deva(s):
    return transliterate(s, Scheme.Slp1, Scheme.Devanagari)


R_WORDS = {"पुनः", "प्रातः", "अन्तः"}


def joined(line, dual=()):
    """Joins a line of separate words; | marks a pause."""
    words, pauses = [], []
    for w in line.split():
        if w == "|":
            pauses.append(len(words) - 1)
        else:
            words.append((slp(w), {"sa": w in ("सः", "एषः"), "r": w in R_WORDS, "dual": w in dual}))
    return " ".join(deva(t) for t, _ in join(words, pauses)[0])


class Attested(unittest.TestCase):
    """Separate words on the left, the printed line on the right."""

    LINES = [
        # Bhagavadgītā 2.47, 2.13, 2.20, 2.22, 2.23, 2.27, 4.7, 6.5, 18.66, 18.78
        ("कर्मणि एव अधिकारः ते मा फलेषु कदाचन", "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन"),
        ("मा कर्मफलहेतुः भूः मा ते सङ्गः अस्तु अकर्मणि", "मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि"),
        ("देहिनः अस्मिन् यथा देहे कौमारम् यौवनम् जरा", "देहिनोऽस्मिन् यथा देहे कौमारं यौवनं जरा"),
        ("तथा देहान्तरप्राप्तिः धीरः तत्र न मुह्यति", "तथा देहान्तरप्राप्तिर्धीरस्तत्र न मुह्यति"),
        ("अजः नित्यः शाश्वतः अयम् पुराणः", "अजो नित्यः शाश्वतोऽयं पुराणः"),
        ("नवानि गृह्णाति नरः अपराणि", "नवानि गृह्णाति नरोऽपराणि"),
        ("न एनम् छिन्दन्ति शस्त्राणि न एनम् दहति पावकः", "नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः"),
        ("न च एनम् क्लेदयन्ति आपः न शोषयति मारुतः", "न चैनं क्लेदयन्त्यापो न शोषयति मारुतः"),
        ("जातस्य हि ध्रुवः मृत्युः ध्रुवम् जन्म मृतस्य च", "जातस्य हि ध्रुवो मृत्युर्ध्रुवं जन्म मृतस्य च"),
        ("यदा यदा हि धर्मस्य ग्लानिः भवति भारत", "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत"),
        ("अभ्युत्थानम् अधर्मस्य तदा आत्मानम् सृजामि अहम्", "अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्"),
        ("उद्धरेत् आत्मना आत्मानम् न आत्मानम् अवसादयेत्", "उद्धरेदात्मनात्मानं नात्मानमवसादयेत्"),
        ("आत्मा एव हि आत्मनः बन्धुः आत्मा एव रिपुः आत्मनः", "आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः"),
        ("तत्र श्रीः विजयः भूतिः ध्रुवा नीतिः मतिः मम", "तत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम"),
        ("यत् यत् आचरति श्रेष्ठः तत् तत् एव इतरः जनः", "यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः"),  # 3.21
        ("सः यत् प्रमाणम् कुरुते लोकः तत् अनुवर्तते", "स यत्प्रमाणं कुरुते लोकस्तदनुवर्तते"),
        # Raghuvaṃśa 1.1, Hitopadeśa, Muṇḍaka 3.1.6
        ("वागर्थौ इव सम्पृक्तौ वागर्थप्रतिपत्तये", "वागर्थाविव सम्पृक्तौ वागर्थप्रतिपत्तये"),
        ("न हि सुप्तस्य सिंहस्य प्रविशन्ति मुखे मृगाः", "न हि सुप्तस्य सिंहस्य प्रविशन्ति मुखे मृगाः"),
        ("सत्यम् एव जयते न अनृतम्", "सत्यमेव जयते नानृतम्"),
    ]
    # Printed solid in the edition, apart here: t before a voiceless consonant does not change.
    SPACED = {"स यत्प्रमाणं कुरुते लोकस्तदनुवर्तते": "स यत् प्रमाणं कुरुते लोकस्तदनुवर्तते",
              "यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः": "यद्यदाचरति श्रेष्ठस्तत् तदेवेतरो जनः"}

    def test_lines(self):
        for apart, printed in self.LINES:
            self.assertEqual(joined(apart), self.SPACED.get(printed, printed))


class Rules(unittest.TestCase):
    CASES = [
        ("रामः गच्छति", "रामो गच्छति"), ("रामः अपि", "रामोऽपि"), ("रामः इच्छति", "राम इच्छति"),
        ("बालाः गच्छन्ति", "बाला गच्छन्ति"), ("बालाः अत्र", "बाला अत्र"), ("सः गच्छति", "स गच्छति"),
        ("सः अपि", "सोऽपि"), ("सः पठति", "स पठति"), ("रामः पठति", "रामः पठति"), ("रामः सरति", "रामः सरति"),
        ("रविः अस्ति", "रविरस्ति"), ("रविः गच्छति", "रविर्गच्छति"), ("रविः राजते", "रवी राजते"),
        ("पुनः अपि", "पुनरपि"), ("पुनः गच्छति", "पुनर्गच्छति"), ("पुनः च", "पुनश्च"), ("पुनः राजते", "पुना राजते"),
        ("कः चित्", "कश्चित्"), ("ततः तत्र", "ततस्तत्र"),
        ("न अस्ति", "नास्ति"), ("न इति", "नेति"), ("तत्र उपविशति", "तत्रोपविशति"), ("च एव", "चैव"),
        ("यथा ऋषिः", "यथर्षिः"), ("इति अपि", "इत्यपि"), ("इति इव", "इतीव"), ("खलु अत्र", "खल्वत्र"),
        ("वने अस्ति", "वनेऽस्ति"), ("वने इति", "वन इति"), ("तौ अपि", "तावपि"), ("तस्मै इति", "तस्मा इति"),
        ("तत् अपि", "तदपि"), ("तत् जलम्", "तज्जलम्"), ("तत् च", "तच्च"), ("तत् न", "तन्न"), ("तत् हि", "तद्धि"),
        ("तत् लभते", "तल्लभते"), ("तत् शृणोति", "तच्छृणोति"), ("तत् वनम्", "तद्वनम्"), ("तत् फलम्", "तत् फलम्"),
        ("सम्यक् अस्ति", "सम्यगस्ति"), ("षट् अपि", "षडपि"), ("षट् मासाः", "षण्मासाः"),
        ("तान् च", "तांश्च"), ("तान् तत्र", "तांस्तत्र"), ("तान् जनान्", "ताञ्जनान्"), ("तान् अपि", "तानपि"),
        ("पठन् अस्ति", "पठन्नस्ति"), ("पठन् गच्छति", "पठन् गच्छति"),
        ("अहम् अस्मि", "अहमस्मि"), ("अहम् गच्छामि", "अहं गच्छामि"),
        ("न | अहम् अस्मि", "न अहमस्मि"),
    ]

    def test_rules(self):
        for apart, together in self.CASES:
            self.assertEqual(joined(apart), together)

    def test_dual_stays_apart(self):
        self.assertEqual(joined("फले अत्र", dual=("फले",)), "फले अत्र")
        self.assertEqual(joined("फले अत्र"), "फलेऽत्र")

    def test_chunks_say_which_words_are_inside(self):
        words = [(slp(w), {}) for w in "अहम् अपि न अस्मि".split()]
        self.assertEqual([i for _, i in join(words)[0]], [[0, 1], [2, 3]])

    def test_uncovered_pairs_are_refused(self):
        with self.assertRaises(SandhiError):
            joint("tAn", "SfRoti")

    def test_wrong_answers_are_wrong_and_different(self):
        for apart, _ in self.CASES:
            if "|" in apart:
                continue
            words = apart.split()
            a, b = map(slp, words)
            j = joint(a, b, sa=words[0] == "सः", r=words[0] in R_WORDS)
            if j.rule in (None, "e_vowel", "au"):
                continue
            right = slp(joined(apart))
            wrong = wrong_joints(a, b, j)
            self.assertNotIn(right, wrong)
            self.assertNotIn(f"{a} {b}", wrong)
            self.assertGreaterEqual(len(wrong), 2, apart)
            self.assertEqual(len(set(wrong)), len(wrong))

    def test_allowed_spellings_are_never_wrong_answers(self):
        for a, b, allowed in (("tat", "SrutvA", "tacSrutvA"), ("tat", "na", "tadna"), ("saH", "asti", "so asti")):
            j = joint(a, b, sa=a == "saH")
            self.assertNotIn(allowed, wrong_joints(a, b, j))


if __name__ == "__main__":
    unittest.main()
