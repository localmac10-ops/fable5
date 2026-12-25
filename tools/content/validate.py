"""Validate course content and (optionally) export the app content pack.

For every unit file under content/courses/ it checks:
  - schema: required fields, allowed values, unique ids;
  - grammar: every Sanskrit word is derived by vidyut-prakriya from its stated analysis
    (stem + gender/case/number, or dhatu code + lakara/person/number, active or passive, or an
    infinitive/absolutive/participle, with any prefixes, plain or causative), or is a listed exception;
  - vocabulary: every stem/root is in the base lexicon or a reviewed supplement
    (data/lexicon/supplement/*.tsv);
  - spelling: the sentence equals its words, with म् written as ं before a consonant;
  - joined text (`joined`, the sentence as books print it): equals its words joined by the rules in
    sandhi.py, and uses only the rules listed in `joins` of its unit or an earlier one;
  - hints: every analysed word has an English and a Hindi hint;
  - review status: approved items need reviewers (two for kids);
  - further instruction languages (content/translations/, see translations.py): nothing is missing.
The export adds IAST, lexicon glosses, engine-generated wrong forms of each word (`distractors`,
for "pick the right ending" exercises), and for joined text which words are inside each written word
(`chunks`) and the pairs that change, with wrong ways to join them (`pairs`).

Usage:
    python tools/content/validate.py [--export app/src/content/pack.json]
Exit code 1 if any error.
"""

import argparse
import csv
import glob
import json
import os
import re
import sys

import yaml
from vidyut.lipi import Scheme, transliterate
from vidyut.prakriya import (Dhatu, Gana, Krt, Lakara, Linga, Pada, Pratipadika, Prayoga, Purusha,
                             Sanadi, Taddhita, Vacana, Vibhakti, Vyakarana)

import sandhi
import translations

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COURSES = ("akshara", "adult", "kids")
STATUSES = ("draft", "reviewed", "approved")
TYPE_FIELDS = {
    "translate": ("sa", "en", "hi", "words", "word_order"),
    "picture_choice": ("sa", "en", "hi", "words", "picture"),
    "letter": ("letter", "iast", "en", "hi"),
    "sound_contrast": ("pair", "en", "hi"),
    "syllable": ("parts", "sa", "iast"),
}
GENDERS = {"m": Linga.Pum, "f": Linga.Stri, "n": Linga.Napumsaka}
CASES = {1: Vibhakti.Prathama, 2: Vibhakti.Dvitiya, 3: Vibhakti.Trtiya, 4: Vibhakti.Caturthi,
         5: Vibhakti.Panchami, 6: Vibhakti.Sasthi, 7: Vibhakti.Saptami, 8: Vibhakti.Sambodhana}
NUMBERS = {1: Vacana.Eka, 2: Vacana.Dvi, 3: Vacana.Bahu}
PERSONS = {1: Purusha.Uttama, 2: Purusha.Madhyama, 3: Purusha.Prathama}  # 1 = "I"
LAKARAS = {"lat": Lakara.Lat, "lrt": Lakara.Lrt, "lot": Lakara.Lot, "lan": Lakara.Lan,
           "vidhilin": Lakara.VidhiLin, "lit": Lakara.Lit, "lrn": Lakara.Lrn}
# Verb forms that never change: "to do" (tumun) and "having done" (ktvA; -ya after a prefix, 7.1.37).
KRTS = {"tumun": Krt.tumun, "ktvA": Krt.ktvA}
# Participles, which take gender, case and number: "gone" (kta), "has gone" (ktavatu), "going" (Satf),
# "to be done" (tavya, anIyar), and the doer (tfc: vaktA "speaker"), which takes the same endings.
PARTICIPLES = {"kta": Krt.kta, "ktavatu": Krt.ktavatu, "Satf": Krt.Satf, "tavya": Krt.tavya,
               "anIyar": Krt.anIyar, "tfc": Krt.tfc}
GANAS = [Gana.Bhvadi, Gana.Adadi, Gana.Juhotyadi, Gana.Divadi, Gana.Svadi, Gana.Tudadi,
         Gana.Rudhadi, Gana.Tanadi, Gana.Kryadi, Gana.Curadi]
# Grammar-engine stems whose DCS lemma is spelled differently.
LEXICON_ALIASES = {"asmad": "mad", "yuzmad": "tvad", "kim": "ka"}
# Stems whose full paradigm vidyut 0.4.0 derives wrongly from a simple analysis (e.g. *Bavatam for
# Bavantam, *dIrGAyusam for dIrGAyuzam), and numerals 2-10 and the pair mAtApitf, whose forms outside
# their own number are non-words (*dvasya).
# No distractors are exported for them, so learners never see a non-word.
NO_DISTRACTORS = {"Bavat", "dvi", "tri", "catur", "paYcan", "zaz", "saptan", "azwan", "navan", "daSan",
                  "dvAdaSan", "dIrGAyus", "mAtApitf"}
# Who can speak in a story: the drawings in app/src/components/art/people.ts, and the parrot.
SPEAKERS = ("ravi", "mira", "lata", "arjuna", "kabira", "shuka")
PUNCT = "?!.,।॥"
JOIN_RULES = ("m_vowel", "visarga_o", "visarga_avagraha", "visarga_gone", "sa", "visarga_r", "visarga_s",
              "vowels_a", "vowels_same", "vowels_glide", "e_avagraha", "e_vowel", "au",
              "stop_soft", "stop_nasal", "t_like", "n_double", "n_vowel", "n_s", "n_like")
# Not asked as "how are these two written together?": the other spelling (वनयिति) is also allowed.
NOT_ASKED = ("e_vowel", "au")


def slp1(deva):
    return transliterate(deva, Scheme.Devanagari, Scheme.Slp1)


def is_consonant(ch):
    return "क" <= ch <= "ह" or "क़" <= ch <= "य़"


class Validator:
    def __init__(self, root=ROOT):
        self.root = root
        self.v = Vyakarana()
        self.errors = []
        self.lexicon = {}  # slp1 -> first (most frequent) row
        self.dhatu_in_lexicon = set()
        supplements = sorted(glob.glob(os.path.join(root, "data/lexicon/supplement/*.tsv")))
        for path in [os.path.join(root, "data/lexicon/lexicon.tsv")] + supplements:
            with open(path, encoding="utf-8") as f:
                for row in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
                    if path in supplements and slp1(row["deva"]) != row["slp1"]:
                        self.error(os.path.relpath(path, root),
                                   f"{row['deva']} is {slp1(row['deva'])} in SLP1, not {row['slp1']}")
                    self.lexicon.setdefault(row["slp1"], row)
                    self.dhatu_in_lexicon.update(filter(None, row.get("dhatu", "").split(",")))
        with open(os.path.join(root, "data/grammar/dhatupatha.tsv"), encoding="utf-8") as f:
            self.dhatupatha = {r["code"]: r["dhatu"] for r in csv.DictReader(f, delimiter="\t")}
        self.exceptions = {}
        for path in sorted(glob.glob(os.path.join(root, "content/exceptions/*.yaml"))):
            with open(path, encoding="utf-8") as f:
                for key, exc in (yaml.safe_load(f) or {}).items():
                    if key in self.exceptions:
                        self.error(os.path.relpath(path, root), f"exception {key!r} defined twice")
                    self.exceptions[key] = exc

    def error(self, where, msg):
        self.errors.append(f"{where}: {msg}")

    # --- grammar -------------------------------------------------------------------------

    def derive_nominal(self, stem, gender, case, number, matup=False):
        """matup: "having" the stem: budDi → budDimAn, bala → balavAn (5.2.94)."""
        if matup:
            prati = Pratipadika.taddhitanta(Pratipadika.basic(stem), Taddhita.matup)
        elif gender == "f" and stem[-1] in "AI":  # ā/ī feminines take ṭāp/ṅīp (e.g. bAlikA)
            prati = Pratipadika.nyap(stem)
        else:
            prati = Pratipadika.basic(stem)
        pada = Pada.Subanta(prati, GENDERS[gender], CASES[case], NUMBERS[number])
        return {p.text for p in self.v.derive(pada)}

    def root_in_lexicon(self, code):
        """Is this dhātupāṭha root a lexicon verb? The lexicon links most roots by code; roots whose
        final e/ai/au becomes ā (6.1.45, gE → gA) are found by their clean form instead."""
        if code in self.dhatu_in_lexicon:
            return True
        dhatu = Dhatu.mula(self.dhatupatha[code], GANAS[int(code[:2]) - 1])
        for p in self.v.derive(dhatu):
            for form in (p.text, re.sub("[eEO]$", "A", p.text)):
                row = self.lexicon.get(form)
                if row and row["pos"] == "verb":
                    return True
        return False

    def in_lexicon(self, stem, gender):
        """The lexicon lists an adjective once, by its -a stem: feminine nUtanA, kIdfSI count as nUtana, kIdfSa."""
        if LEXICON_ALIASES.get(stem, stem) in self.lexicon:
            return True
        row = self.lexicon.get(stem[:-1] + "a") if gender == "f" and stem[-1] in "AI" else None
        return bool(row and row["pos"] in ("adj", "pron"))

    def derive_some(self, case, gender, number):
        """kim + cit, "someone, something": kaScit, kAcit, kiYcit, kasmiMScit (8.3.34, 8.4.40, 8.3.7, 8.4.59)."""
        joined = {"H": "S", "m": "Y", "n": "MS", "t": "c", "d": "c"}
        return {(f[:-1] + joined[f[-1]] if f[-1] in joined else f) + "cit"
                for f in self.derive_nominal("kim", gender, case, number)}

    def dhatu(self, code, prefixes=(), causative=False):
        dhatu = Dhatu.mula(self.dhatupatha[code], GANAS[int(code[:2]) - 1], prefixes=list(prefixes))
        return dhatu.with_sanadi([Sanadi.Ric]) if causative else dhatu

    def derive_krt(self, code, krt, prefixes=(), causative=False):
        return {p.text for p in self.v.derive(Pratipadika.krdanta(self.dhatu(code, prefixes, causative), KRTS[krt]))}

    def derive_participle(self, code, krt, gender, case, number, prefixes=(), causative=False):
        prati = Pratipadika.krdanta(self.dhatu(code, prefixes, causative), PARTICIPLES[krt])
        pada = Pada.Subanta(prati, GENDERS[gender], CASES[case], NUMBERS[number])
        return {p.text for p in self.v.derive(pada)}

    def derive_verb(self, code, lakara, person, number, prefixes=(), passive=False, causative=False):
        dhatu = self.dhatu(code, prefixes, causative)
        prayoga = Prayoga.Karmani if passive else Prayoga.Kartari
        pada = Pada.Tinanta(dhatu=dhatu, prayoga=prayoga, lakara=LAKARAS[lakara],
                            purusha=PERSONS[person], vacana=NUMBERS[number])
        return {p.text for p in self.v.derive(pada)}

    def own_forms(self, word):
        """Every correct form of the word's own analysis (paWatu also has paWatAt)."""
        if word.get("cit"):
            return self.derive_some(word["case"], word["g"], word["num"])
        if "stem" in word:
            return self.derive_nominal(word["stem"], word["g"], word["case"], word["num"], word.get("matup", False))
        pre, causative = word.get("pre", []), word.get("causative", False)
        if word.get("krt") in PARTICIPLES:
            return self.derive_participle(word["dhatu"], word["krt"], word["g"], word["case"], word["num"], pre, causative)
        if "krt" in word:
            return self.derive_krt(word["dhatu"], word["krt"], pre, causative)
        return self.derive_verb(word["dhatu"], word["lakara"], word["person"], word["num"], pre,
                                word.get("passive", False), causative)

    def check_word(self, where, word):
        w = word.get("w")
        if not w:
            return self.error(where, "word without `w`")
        hint = word.get("hint") or {}
        if not (hint.get("en") and hint.get("hi")):
            self.error(where, f"{w}: needs hint.en and hint.hi")
        form = slp1(w)
        if "exception" in word:
            exc = self.exceptions.get(word["exception"])
            if not exc:
                return self.error(where, f"unknown exception {word['exception']!r}")
            if exc.get("form") != w:
                self.error(where, f"exception {word['exception']!r} is for {exc.get('form')}, not {w}")
            return
        if word.get("ind"):
            # Lexicon stores the stem (punar, namas); the written form ends in visarga (punaH).
            stems = [form] + ([form[:-1] + "r", form[:-1] + "s"] if form.endswith("H") else [])
            row = next((self.lexicon[s] for s in stems if s in self.lexicon), None)
            if not row or row["pos"] != "ind":
                self.error(where, f"{w}: not an indeclinable in the lexicon")
            return
        if "dhatu" in word:
            code = word["dhatu"]
            if code not in self.dhatupatha:
                return self.error(where, f"{w}: unknown dhatu code {code}")
            if not self.root_in_lexicon(code):
                self.error(where, f"{w}: root {code} not in the lexicon")
            try:
                forms = self.own_forms(word)
            except KeyError as e:
                return self.error(where, f"{w}: bad verb analysis {e}")
            if form not in forms:
                what = word.get("krt") or f"{word['lakara']} {word['person']}/{word['num']}"
                self.error(where, f"{w} is not {'+'.join([*word.get('pre', []), code])} {what} "
                                  f"(engine gives {', '.join(sorted(forms)) or 'nothing'})")
            return
        if "stem" in word:
            stem = word["stem"]
            if word.get("cit") and stem != "kim":
                self.error(where, f"{w}: cit goes with stem kim only")
            if not self.in_lexicon(stem, word.get("g")):
                self.error(where, f"{w}: stem {stem} not in the lexicon")
            try:
                forms = self.own_forms(word)
            except KeyError as e:
                return self.error(where, f"{w}: bad nominal analysis {e}")
            if form not in forms:
                self.error(where, f"{w} is not {stem} {word['g']} case {word['case']} num {word['num']} "
                                  f"(engine gives {', '.join(sorted(forms)) or 'nothing'})")
            return
        self.error(where, f"{w}: no analysis (need stem, dhatu, ind, or exception)")

    def check_sentence(self, where, sa, words):
        tokens, pause = [], []  # pause[i]: punctuation after word i (a comma or daṇḍa blocks sandhi)
        for raw in sa.split():
            tok = raw.strip(PUNCT)
            if tok:
                tokens.append(tok)
                pause.append(raw.rstrip() != raw.rstrip(PUNCT))
            elif pause:
                pause[-1] = True
        expected = [w.get("w", "") for w in words]
        if len(tokens) != len(expected):
            return self.error(where, f"sentence has {len(tokens)} words, analysis has {len(expected)}")
        for i, (tok, exp) in enumerate(zip(tokens, expected)):
            before_consonant = not pause[i] and i + 1 < len(expected) and is_consonant(expected[i + 1][0])
            if exp.endswith("म्") and before_consonant:
                exp = exp[:-2] + "ं"  # 8.3.23 mo 'nusvāraḥ
            if tok != exp:
                self.error(where, f"sentence word {tok!r} should be {exp!r}")

    # --- joined text ---------------------------------------------------------------------

    def join_words(self, sa, words):
        """The sentence as books print it. Returns (text, chunks, joints): see sandhi.join."""
        pauses, after, n = set(), {}, -1
        for raw in sa.split():
            tok = raw.strip(PUNCT)
            n += bool(tok)
            tail = raw[len(raw.rstrip(PUNCT)):] if tok else raw
            if tail:
                pauses.add(n)
                after[n] = after.get(n, "") + ("" if tok else " ") + tail
        pads = []
        for w in words:
            form = slp1(w["w"])
            r_stem = bool(w.get("ind") and form.endswith("H")
                          and self.lexicon.get(form[:-1] + "r", {}).get("pos") == "ind")
            pads.append((form, {"sa": w.get("stem") in ("tad", "etad") and form in ("saH", "ezaH"),
                                "r": r_stem, "dual": w.get("num") == 2}))
        chunks, joints = sandhi.join(pads, pauses)
        text = " ".join(transliterate(t, Scheme.Slp1, Scheme.Devanagari) + after.get(idx[-1], "") for t, idx in chunks)
        return text, chunks, joints

    def check_joined(self, at, line, taught):
        """taught: the joining rules learners know by this unit, or None for an old verse (any rule)."""
        try:
            text, _, joints = self.join_words(line["sa"], line["words"])
        except sandhi.SandhiError as e:
            return self.error(at, f"cannot join: {e}")
        if line["joined"] != text:
            self.error(at, f"joined is {line['joined']!r}, the rules give {text!r}")
        for i, j in joints:
            if taught is not None and j.rule not in taught:
                self.error(at, f"{line['words'][i]['w']} {line['words'][i + 1]['w']}: joining rule {j.rule} not taught yet")

    # --- units ---------------------------------------------------------------------------

    def check_unit(self, path, unit, seen_ids, taught=frozenset()):
        where = os.path.relpath(path, self.root)
        for rule in unit.get("joins") or []:
            if rule not in JOIN_RULES:
                self.error(where, f"unknown joining rule {rule!r}")
        for key in ("unit", "course", "section", "order", "title", "items"):
            if key not in unit:
                self.error(where, f"missing {key}")
        if unit.get("course") not in COURSES:
            self.error(where, f"course must be one of {COURSES}")
        for key in ("title", "goal", "tip"):
            for lang in ("en", "hi"):
                if not isinstance((unit.get(key) or {}).get(lang), str):
                    self.error(where, f"{key}.{lang} missing")
        for item in unit.get("items") or []:
            iid = item.get("id", "?")
            at = f"{where} {iid}"
            if iid in seen_ids:
                self.error(at, "duplicate id")
            seen_ids.add(iid)
            if not str(iid).startswith(f"{unit.get('unit')}-"):
                self.error(at, f"id must start with {unit.get('unit')}-")
            fields = TYPE_FIELDS.get(item.get("type"))
            if fields is None:
                self.error(at, f"unknown type {item.get('type')!r}")
                continue
            for f in fields:
                if not item.get(f):
                    self.error(at, f"missing {f}")
            if item.get("type") in ("translate", "picture_choice"):
                for lang in ("en", "hi"):  # accepted answers: the app needs a list of strings
                    answers = item.get(lang)
                    if not (isinstance(answers, list) and answers and all(isinstance(a, str) and a for a in answers)):
                        self.error(at, f"{lang} must be a non-empty list of strings")
            if item.get("type") == "sound_contrast" and len(item.get("pair") or []) != 2:
                self.error(at, "pair needs exactly 2 letters")
            if item.get("status") not in STATUSES:
                self.error(at, f"status must be one of {STATUSES}")
            needed = 2 if unit.get("course") == "kids" else 1
            if item.get("status") == "approved" and len(item.get("reviewers") or []) < needed:
                self.error(at, f"approved items need {needed} reviewer(s)")
            if not item.get("source"):
                self.error(at, "missing source")
            if item.get("word_order") not in (None, "free", "fixed"):
                self.error(at, "word_order must be free or fixed")
            if item.get("type") == "syllable" and item.get("parts") and item.get("sa"):
                if "".join(item["parts"]) != item["sa"]:
                    self.error(at, f"parts {item['parts']} do not join to {item['sa']}")
                iast = transliterate(item["sa"], Scheme.Devanagari, Scheme.Iast)
                if iast != item.get("iast"):
                    self.error(at, f"{item['sa']} is {iast!r} in IAST, not {item.get('iast')!r}")
            if item.get("type") == "letter" and item.get("letter"):
                iast = transliterate(item["letter"], Scheme.Devanagari, Scheme.Iast)
                if iast != item.get("iast"):
                    self.error(at, f"{item['letter']} is {iast!r} in IAST, not {item.get('iast')!r}")
            if item.get("words"):
                for word in item["words"]:
                    self.check_word(at, word)
                if item.get("sa"):
                    self.check_sentence(at, item["sa"], item["words"])
                    if item.get("joined"):
                        self.check_joined(at, item, taught)

        self.check_story(where, unit, taught)

    def check_localized(self, at, value, what):
        for lang in ("en", "hi"):
            if not isinstance((value or {}).get(lang), str) or not value[lang]:
                self.error(at, f"{what}{lang} missing")

    def check_line(self, at, line, taught=None):
        """A sentence shown to read (story turn or verse): analysed like an item, with one translation."""
        self.check_localized(at, line, "")
        for word in line.get("words") or []:
            self.check_word(at, word)
        self.check_sentence(at, line.get("sa") or "", line.get("words") or [])
        if line.get("joined"):
            self.check_joined(at, line, taught)

    def check_story(self, where, unit, taught=frozenset()):
        story, verse = unit.get("story"), unit.get("verse")
        if story:
            self.check_localized(f"{where} story", story.get("title"), "title.")
            if not story.get("lines"):
                self.error(f"{where} story", "no lines")
            for n, line in enumerate(story.get("lines") or [], 1):
                at = f"{where} story line {n}"
                if line.get("who") not in SPEAKERS and not line.get("picture"):
                    self.error(at, f"needs a picture, or who: one of {SPEAKERS}")
                self.check_line(at, line, taught)
            for n, q in enumerate(story.get("questions") or [], 1):
                at = f"{where} story question {n}"
                self.check_localized(at, q.get("q"), "q.")
                options = q.get("options") or []
                for o in options:
                    self.check_localized(at, o, "option ")
                for lang in ("en", "hi"):
                    if len({o.get(lang) for o in options}) != len(options):
                        self.error(at, f"two options are the same in {lang}")
                if len(options) < 2 or not isinstance(q.get("answer"), int) or not 0 <= q["answer"] < len(options):
                    self.error(at, "answer must be the position (from 0) of one of at least 2 options")
        if verse:
            at = f"{where} verse"
            if not story:
                self.error(at, "a verse needs a story: the app shows it after one")
            self.check_localized(at, verse.get("source"), "source.")
            self.check_line(at, verse)

    def run(self):
        units, seen, taught = [], set(), {}
        for path in sorted(glob.glob(os.path.join(self.root, "content/courses/*/*.yaml"))):
            with open(path, encoding="utf-8") as f:
                unit = yaml.safe_load(f)
            rules = taught.setdefault(unit.get("course"), set())  # files sort in teaching order
            rules.update(unit.get("joins") or [])
            self.check_unit(path, unit, seen, frozenset(rules))
            units.append(unit)
        if not self.errors:  # the translations follow the units: check them once the units are right
            translations.merge(self.root, units, self.error)
        return units

    def distractors(self, word):
        """Other forms of the same stem/root, all wrong in this sentence (for "pick the ending")."""
        forms = set()
        if word.get("stem") in NO_DISTRACTORS:
            return []
        pre, causative = word.get("pre", []), word.get("causative", False)
        if "stem" in word:
            for case in CASES:
                if case == 8:  # vocative: not taught in Section 1, and pronouns have none (*aha)
                    continue
                for num in NUMBERS:
                    forms |= (self.derive_some(case, word["g"], num) if word.get("cit")
                              else self.derive_nominal(word["stem"], word["g"], case, num, word.get("matup", False)))
        elif word.get("krt") in PARTICIPLES:  # other cases, and the other genders of the doer
            for num in NUMBERS:
                for case in CASES:
                    if case != 8:
                        forms |= self.derive_participle(word["dhatu"], word["krt"], word["g"], case, num, pre, causative)
            for g in GENDERS:
                forms |= self.derive_participle(word["dhatu"], word["krt"], g, word["case"], word["num"], pre, causative)
        elif "krt" in word:  # "to read" against "having read", "reads", "will read"
            for krt in KRTS:
                forms |= self.derive_krt(word["dhatu"], krt, pre, causative)
            for lakara in ("lat", "lrt"):
                forms |= self.derive_verb(word["dhatu"], lakara, 3, 1, pre, causative=causative)
        elif "dhatu" in word:
            for person in PERSONS:
                for num in NUMBERS:
                    forms |= self.derive_verb(word["dhatu"], word["lakara"], person, num, pre,
                                              word.get("passive", False), causative)
            if word.get("passive"):  # "is read" against "reads"
                forms |= self.derive_verb(word["dhatu"], word["lakara"], 3, word["num"], pre)
            if causative:  # "teaches" against "reads"
                forms |= self.derive_verb(word["dhatu"], word["lakara"], word["person"], word["num"], pre)
        if "stem" in word or "dhatu" in word:
            forms -= self.own_forms(word)  # an equally right form is not a wrong answer (etad for etat)
        forms.discard(slp1(word["w"]))
        return sorted(transliterate(f, Scheme.Slp1, Scheme.Devanagari) for f in forms)

    def export_joined(self, line):
        """Which words are inside each written word, and the pairs that change (with wrong answers)."""
        _, chunks, joints = self.join_words(line["sa"], line["words"])
        line["joined_iast"] = transliterate(line["joined"], Scheme.Devanagari, Scheme.Iast)
        line["chunks"] = [idx for _, idx in chunks]
        deva = lambda s: transliterate(s, Scheme.Slp1, Scheme.Devanagari)
        line["pairs"] = []
        for i, j in joints:
            a, b = slp1(line["words"][i]["w"]), slp1(line["words"][i + 1]["w"])
            wrong = [] if j.rule in NOT_ASKED else sandhi.wrong_joints(a, b, j)
            line["pairs"].append({"at": i, "rule": j.rule, "right": deva(j.first + ("" if j.glue else " ") + j.second),
                                  "wrong": [deva(w) for w in wrong]})

    def export(self, units, out):
        """Write the app content pack: units plus IAST, lexicon glosses and distractor forms."""
        for unit in units:
            lines = (unit.get("story") or {}).get("lines", []) + ([unit["verse"]] if unit.get("verse") else [])
            for item in unit["items"] + lines:
                if item.get("sa"):
                    item["sa_iast"] = transliterate(item["sa"], Scheme.Devanagari, Scheme.Iast)
                if item.get("joined"):
                    self.export_joined(item)
                for word in item.get("words") or []:
                    word["iast"] = transliterate(word["w"], Scheme.Devanagari, Scheme.Iast)
                    key = word.get("stem") or slp1(word["w"])
                    if "dhatu" in word:
                        key = next((k for k, r in self.lexicon.items()
                                    if word["dhatu"] in r.get("dhatu", "").split(",")), key)
                    row = self.lexicon.get(LEXICON_ALIASES.get(key, key))
                    derived = word.get("causative") or word.get("matup") or word.get("krt") == "tfc"
                    if row and "gloss" not in word and not derived:  # the gloss is of the plain word
                        word["gloss"] = row["gloss"]
                    word["distractors"] = self.distractors(word)
        units.sort(key=lambda u: (COURSES.index(u["course"]), u["section"], u["order"]))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, "w", encoding="utf-8") as f:
            json.dump({"units": units}, f, ensure_ascii=False, indent=1)
            f.write("\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--export")
    args = ap.parse_args()
    val = Validator()
    units = val.run()
    items = [i for u in units for i in u.get("items") or []]
    by_status = {s: sum(i.get("status") == s for i in items) for s in STATUSES}
    for e in val.errors:
        print(f"ERROR {e}")
    print(f"{len(units)} units, {len(items)} items {by_status}, {len(val.errors)} errors")
    if val.errors:
        sys.exit(1)
    if args.export:
        val.export(units, args.export)
        print(f"exported {args.export}")


if __name__ == "__main__":
    main()
