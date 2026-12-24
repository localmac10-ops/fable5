"""Turn a short, hand-written unit draft into content/courses/<course>/uNN-<slug>.yaml.

A draft names each word once; every sentence then finds its words among those taught in this unit or
an earlier one, and the tool refuses anything untaught, unused or ambiguous. Run validate.py after it.

    python tools/content/author.py path/to/a41.txt ...     # a = adult, k = kids; 41 = unit number

Draft format (| separates fields, # starts a comment line):

    == head
    slug: words-hold-hands          section, order, title: en | hi, goal_en, goal_hi, tip_en, tip_hi
    joins: m_vowel visarga_o        joining rules this unit teaches; with any, sentences get `joined`
    == words
    सरः | n saras n 1 1 | lake | सरोवर, झील
        analysis:  i                              indeclinable
                   n stem gender case number      noun, adjective, pronoun
                   v root lakara person number [prefix+prefix]      vp: passive
                   p root participle gender case number [prefixes]
                   k root tumun|ktvA [prefixes]   "to do", "having done"
                   c gender case number           किम् + चित्
                   m stem gender case number      "having" the stem: m budDi m 1 1 = बुद्धिमान्
                   x key                          a listed exception
                   cv, cvp, cp, ck                the same, causative
    == items
    sentence | English / answers {with,having} choices | Hindi | [picture, or `fixed` word order]
    + 🏃 | धावति | v 01.0685 lat 3 1 | runs / is running | दौड़ता है / दौड़ती है
        a new word and its picture item in one row (Kids World).
        फलम्@2 picks case 2 when a form is ambiguous; @m1 also gives the gender. § is a comma inside {}.
    == story
    Title | शीर्षक
    ravi | sentence | English | Hindi          in a picture book, 1–3 pictures in place of the speaker
    == questions
    Q? | प्रश्न? | wrong=गलत | *right=सही | wrong=गलत     (=🐢 adds a picture)
    == verse
    same_as: adult-u04                         a line already used in the main course, or
    sa: …   src_en: …   src_hi: …   en: …   hi: …     then its words, as above
"""

import glob
import itertools
import os
import re
import sys

import yaml

from validate import ROOT, SPEAKERS, Validator

COURSES = {"a": "adult", "k": "kids"}
NAMES = [("शुकः", "Suka", "m", 1, "Shuka, the parrot", "शुक, तोता"), ("शुक", "Suka", "m", 8, "Shuka!", "हे शुक!"),
         ("सीते", "sItA", "f", 8, "Sītā!", "हे सीता!"), ("मीरे", "mIrA", "f", 8, "Mīrā!", "हे मीरा!"),
         ("लते", "latA", "f", 8, "Latā!", "हे लता!"), ("रवे", "ravi", "m", 8, "Ravi!", "हे रवि!"),
         ("अर्जुन", "arjuna", "m", 8, "Arjuna!", "हे अर्जुन!"), ("कबीर", "kabIra", "m", 8, "Kabīra!", "हे कबीर!")]
ANALYSIS = ("case", "num", "dhatu", "krt", "ind", "lakara", "person", "causative")


def expand(s):
    parts = re.split(r"\{([^}]*)\}", s)
    choices = [[p] if i % 2 == 0 else [x.replace("§", ",") for x in p.split(",")] for i, p in enumerate(parts)]
    return [re.sub(r"\s+", " ", "".join(c)).strip() for c in itertools.product(*choices)]


def answers(s):
    out = []
    for a in s.split(" / "):
        out += [e for e in expand(a.strip()) if e not in out]
    if len(out) > 24:
        raise ValueError(f"{len(out)} answers: {s}")
    return out


def parse(analysis):
    t = analysis.split()
    kind = t[0]
    if kind == "i":
        return {"ind": True}
    if kind == "x":
        return {"exception": t[1]}
    if kind == "n":
        return {"stem": t[1], "g": t[2], "case": int(t[3]), "num": int(t[4])}
    if kind == "c":
        return {"stem": "kim", "cit": True, "g": t[1], "case": int(t[2]), "num": int(t[3])}
    if kind == "m":
        return {"stem": t[1], "matup": True, "g": t[2], "case": int(t[3]), "num": int(t[4])}
    causative, kind = kind[0] == "c", kind.removeprefix("c")
    n = {"v": 5, "vp": 5, "p": 6, "k": 3}[kind]
    word = {"pre": t[n].split("+")} if len(t) > n else {}
    word["dhatu"] = t[1]
    if causative:
        word["causative"] = True
    if kind == "k":
        return word | {"krt": t[2]}
    if kind == "p":
        return word | {"krt": t[2], "g": t[3], "case": int(t[4]), "num": int(t[5])}
    return word | {"lakara": t[2], "person": int(t[3]), "num": int(t[4])} | ({"passive": True} if kind == "vp" else {})


def fmt(word):
    def value(k, x):
        if k == "hint":
            return f'{{en: "{x["en"]}", hi: "{x["hi"]}"}}'
        if k == "dhatu":
            return f'"{x}"'
        if k == "pre":
            return f"[{', '.join(x)}]"
        return str(x).lower() if isinstance(x, bool) else str(x)
    return "{" + ", ".join(f"{k}: {value(k, x)}" for k, x in word.items()) + "}"


def lexeme(w):
    return (*w.get("pre", []), w.get("stem") or w.get("dhatu") or w["w"], w.get("cit"), w.get("causative"), w.get("matup"), w.get("krt") == "tfc")


class Draft:
    def __init__(self, path, val):
        name = re.fullmatch(r"([ak])(\d+)\.txt", os.path.basename(path))
        self.course, self.n, self.val, self.errors = COURSES[name[1]], int(name[2]), val, []
        self.sec = {}
        with open(path, encoding="utf-8") as f:
            for m in re.finditer(r"^== (\w+)\n(.*?)(?=^== |\Z)", f.read(), re.S | re.M):
                self.sec[m[1]] = [x for x in m[2].split("\n") if x.strip() and not x.startswith("#")]
        self.earlier = []
        for f in sorted(glob.glob(f"{ROOT}/content/courses/{self.course}/u*.yaml")):
            if int(re.search(r"/u(\d+)", f)[1]) < self.n:
                with open(f, encoding="utf-8") as fh:
                    self.earlier = [w for i in yaml.safe_load(fh)["items"] for w in i.get("words", [])][::-1] + self.earlier
        rows = self.sec["items"]
        for i, row in enumerate(rows):
            if row.startswith("+ "):  # a new word with its picture
                picture, w, analysis, en, hi = (x.strip() for x in row[2:].split("|"))
                short = lambda s: ", ".join(answers(s)[:2])
                self.sec.setdefault("words", []).append(f"{w} | {analysis} | {short(en)} | {short(hi)}")
                rows[i] = f"{w}@@{len(self.sec['words']) - 1} | {en} | {hi} | {picture}"
        self.new = [self.word(x) for x in self.sec.get("words", [])]
        self.used = set()

    @staticmethod
    def word(row):
        w, analysis, en, hi = (x.strip() for x in row.split("|"))
        return {"w": w, **parse(analysis), "hint": {"en": en, "hi": hi}}

    def find(self, token, story):
        w, _, tag = token.partition("@")
        if tag.startswith("@"):  # a "+" row names its own word
            self.used.add(id(self.new[int(tag[1:])]))
            return self.new[int(tag[1:])]
        known = [x for x in self.new + self.earlier if x["w"] == w]
        if tag:
            known = [x for x in known if tag in (str(x.get("case")), f"{x.get('g')}{x.get('case')}", f"c{x.get('case')}" if x.get("cit") else "")
                     or (not re.fullmatch(r"[mfn]?\d", tag) and tag in x["hint"]["en"])]
        elif len({tuple(str(x.get(k)) for k in ANALYSIS) for x in known}) > 1:
            raise ValueError(f"{w} is ambiguous: {sorted({(x['hint']['en'], str(x.get('case'))) for x in known})}")
        for x in known:
            if any(x is y for y in self.new):
                if story and id(x) not in self.used:
                    raise ValueError(f"{token} is used only in the story")
                self.used.add(id(x))
            return x
        for form, stem, g, case, en, hi in NAMES:
            if form == w:
                return {"w": w, "stem": stem, "g": g, "case": case, "num": 1, "hint": {"en": f"{en} (a name)", "hi": f"{hi} (नाम)"}}
        raise ValueError(f"{token} is not taught")

    def words(self, sa, story=False):
        out = []
        for raw in re.sub(r"[।॥,?!]", " ", sa).split():
            w, at, tag = raw.partition("@")
            try:
                out.append(self.find(re.sub("ं$", "म्", w) + at + tag, story))
            except ValueError as e:
                self.errors.append(f"{e}  ← {sa}")
        return out

    def joined(self, sa, words, indent):
        if "joins" not in self.head or len(words) < 2 or self.errors:
            return ""
        try:
            return f'{indent}joined: "{self.val.join_words(sa, words)[0]}"\n'
        except ValueError as e:
            self.errors.append(f"{e}  ← {sa}")
            return ""

    def build(self):
        h = self.head = dict(x.split(": ", 1) for x in self.sec["head"])
        uid = f"{self.course}-u{self.n:02d}"
        quoted = lambda xs: "[" + ", ".join(f'"{x}"' for x in xs) + "]"
        clean = lambda sa: re.sub(r"@@?\w+", "", sa)
        title = h["title"].split(" | ")
        o = f'unit: {uid}\ncourse: {self.course}\nsection: {h["section"]}\norder: {h["order"]}\ntitle: {{en: "{title[0]}", hi: "{title[1]}"}}\n'
        for k in ("goal", "tip"):
            o += f'{k}:\n  en: "{h[k + "_en"]}"\n  hi: "{h[k + "_hi"]}"\n'
        if h.get("joins", "-") != "-":
            o += f"# Joining rules taught here (tools/content/sandhi.py).\njoins: [{', '.join(h['joins'].split())}]\n"
        o += "items:\n"
        for i, row in enumerate(self.sec["items"], 1):
            p = [x.strip() for x in row.split("|")]
            if len(p) not in (3, 4):
                raise SystemExit(f"{uid}: {row}")
            picture = p[3] if len(p) == 4 and p[3] != "fixed" else None
            sa, words = clean(p[0]), self.words(p[0])
            o += f"  - id: {uid}-{i:03d}\n    type: {'picture_choice' if picture else 'translate'}\n"
            o += f'    picture: "{picture}"\n' if picture else ""
            o += f'    sa: "{sa}"\n' + self.joined(sa, words, "    ")
            o += f"    en: {quoted(answers(p[1]))}\n    hi: {quoted(answers(p[2]))}\n"
            o += "" if picture else f"    word_order: {'fixed' if len(p) == 4 else 'free'}\n"
            o += "    words:\n" + "".join(f"      - {fmt(w)}\n" for w in words) + "    source: drafted\n    status: draft\n    reviewers: []\n\n"
        self.errors += [f"{x['w']} is never used" for x in self.new if id(x) not in self.used]
        o = o.rstrip("\n") + "\n"
        if "story" in self.sec:
            o += self.story(clean) + self.verse()
        print(f"{uid}: {len(self.sec['items'])} items, {len({lexeme(x) for x in self.new} - {lexeme(x) for x in self.earlier})} new words, {len(self.errors)} errors")
        for e in self.errors:
            print("  ", e)
        if not self.errors:
            with open(f"{ROOT}/content/courses/{self.course}/u{self.n:02d}-{h['slug']}.yaml", "w", encoding="utf-8") as f:
                f.write(o)
        return not self.errors

    def story(self, clean):
        title, *lines = self.sec["story"]
        en, hi = title.split(" | ")
        o = f'\n# Read after the unit is finished: only words taught by now, and names.\nstory:\n  title: {{en: "{en}", hi: "{hi}"}}\n  lines:\n'
        for row in lines:
            who, sa, en, hi = (x.strip() for x in row.split("|"))
            words = self.words(sa, story=True)
            o += f"    - who: {who}\n" if who in SPEAKERS else f'    - picture: "{who}"\n'
            o += f'      sa: "{clean(sa)}"\n{self.joined(clean(sa), words, "      ")}      en: "{en}"\n      hi: "{hi}"\n      words:\n'
            o += "".join(f"        - {fmt(w)}\n" for w in words)
        o += "  questions:\n"
        option = lambda a, b, pic="": f'{{en: "{a.lstrip("*")}", hi: "{b}"' + (f', picture: "{pic}"' if pic else "") + "}"
        for row in self.sec["questions"]:
            en, hi, *options = (x.strip() for x in row.split("|"))
            options = [x.split("=") for x in options]
            right = [k for k, x in enumerate(options) if x[0].startswith("*")]
            assert len(right) == 1, row
            o += f'    - q: {{en: "{en}", hi: "{hi}"}}\n      options: [' + ", ".join(option(*x) for x in options) + f"]\n      answer: {right[0]}\n"
        return o

    def verse(self):
        if "verse" not in self.sec:
            return ""
        v = dict(x.split(": ", 1) for x in self.sec["verse"] if "|" not in x)
        if "same_as" in v:
            path, = glob.glob(f"{ROOT}/content/courses/{v['same_as'].replace('-', '/')}-*.yaml")
            with open(path, encoding="utf-8") as f:
                return "\n" + re.search(r"^(# [^\n]*\n)?verse:\n(  .*\n)+", f.read(), re.M)[0]
        words = [self.word(x) for x in self.sec["verse"] if "|" in x]
        o = f'\n# From an old text (out of copyright), word by word.\nverse:\n  sa: "{v["sa"]}"\n{self.joined(v["sa"], words, "  ")}'
        o += f'  source:\n    en: "{v["src_en"]}"\n    hi: "{v["src_hi"]}"\n  en: "{v["en"]}"\n  hi: "{v["hi"]}"\n  words:\n'
        return o + "".join(f"    - {fmt(w)}\n" for w in words)


if __name__ == "__main__":
    validator = Validator()
    sys.exit(0 if all([Draft(p, validator).build() for p in sorted(sys.argv[1:])]) else 1)
