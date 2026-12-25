"""Further instruction languages: Marathi today, more later.

The unit files hold Sanskrit, English and Hindi. Every other language has a folder of its own,
content/translations/<lang>/, so that a native speaker can read and correct it in one place:

    words.tsv        en, hi, <lang>: the meaning of each word, once for each pair of English and Hindi hints
    <unit>.yaml      title, goal, tip; `items` by id; `story` and `verse` in the order of the unit file

Accepted answers use the short form of author.py: `a / b` for two answers, `{x,y}` for choices.
merge() puts the language beside `en` and `hi` in every unit and reports whatever is missing.
"""

import csv
import glob
import itertools
import os
import re

import yaml

MAX_ANSWERS = 24


def expand(s):
    parts = re.split(r"\{([^}]*)\}", s)
    choices = [[p] if i % 2 == 0 else [x.replace("§", ",") for x in p.split(",")] for i, p in enumerate(parts)]
    return [re.sub(r"\s+", " ", "".join(c)).strip() for c in itertools.product(*choices)]


def answers(s):
    out = []
    for a in s.split(" / "):
        out += [e for e in expand(a.strip()) if e not in out]
    if len(out) > MAX_ANSWERS:
        raise ValueError(f"{len(out)} answers: {s}")
    return out


def languages(root):
    return sorted(os.path.basename(d) for d in glob.glob(os.path.join(root, "content/translations/*")) if os.path.isdir(d))


def lines_of(unit):
    return (unit.get("story") or {}).get("lines", []) + ([unit["verse"]] if unit.get("verse") else [])


def merge(root, units, error):
    """Add every further language to the units, in place. error(where, message) is called for each gap."""
    for lang in languages(root):
        folder = os.path.join(root, "content/translations", lang)
        with open(os.path.join(folder, "words.tsv"), encoding="utf-8") as f:
            words = {(r["en"], r["hi"]): r[lang] for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE)}
        unused = set(words)
        for unit in units:
            path = os.path.join(folder, f"{unit['unit']}.yaml")
            if not os.path.exists(path):
                error(f"{lang} {unit['unit']}", "not translated")
                continue
            with open(path, encoding="utf-8") as f:
                merge_unit(unit, yaml.safe_load(f), lang, error)
            for owner in unit["items"] + lines_of(unit):
                for word in owner.get("words") or []:
                    key = (word["hint"]["en"], word["hint"]["hi"])
                    unused.discard(key)
                    if words.get(key):
                        word["hint"][lang] = words[key]
                    else:
                        error(f"{lang} words.tsv", f"no meaning for {word['w']} {key}")
        for key in sorted(unused):
            error(f"{lang} words.tsv", f"no lesson uses {key}")


def merge_unit(unit, tr, lang, error):
    where = f"{lang} {unit['unit']}"

    def put(owner, text, what):
        if isinstance(text, str) and text.strip():
            owner[lang] = text
        else:
            error(where, f"{what} missing")

    def pairs(ours, theirs, what):
        if len(ours) != len(theirs or []):
            error(where, f"{len(theirs or [])} {what}, the unit has {len(ours)}")
        return zip(ours, theirs or [])

    for key in ("title", "goal", "tip"):
        put(unit[key], tr.get(key), key)
    items = dict(tr.get("items") or {})
    for item in unit["items"]:
        text = items.pop(item["id"], None)
        put(item, text, item["id"])
        if item["type"] in ("translate", "picture_choice") and item.get(lang):
            try:
                item[lang] = answers(text)
            except ValueError as e:
                error(where, f"{item['id']}: {e}")
    for iid in items:
        error(where, f"{iid} is not in the unit")

    story, verse = unit.get("story"), unit.get("verse")
    if story:
        ts = tr.get("story") or {}
        put(story["title"], ts.get("title"), "story title")
        for n, (line, text) in enumerate(pairs(story["lines"], ts.get("lines"), "story lines"), 1):
            put(line, text, f"story line {n}")
        for n, (q, tq) in enumerate(pairs(story["questions"], ts.get("questions"), "questions"), 1):
            put(q["q"], tq.get("q"), f"question {n}")
            for option, text in pairs(q["options"], tq.get("options"), f"options in question {n}"):
                put(option, text, f"option in question {n}")
            if len({o.get(lang) for o in q["options"]}) != len(q["options"]):
                error(where, f"two options are the same in question {n}")
    if verse:
        tv = tr.get("verse") or {}
        put(verse, tv.get("text"), "verse")
        put(verse["source"], tv.get("source"), "verse source")
