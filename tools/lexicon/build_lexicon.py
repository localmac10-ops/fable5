"""Build the base lexicon: the N most frequent DCS lemmas, with spellings, POS, glosses and
cross-references to the Cologne dictionaries.

Inputs (fetch them with tools/lexicon/fetch_sources.sh):
    <src>/dcs_dictionary.csv   DCS lemma list (id, word, grammar, preverbs, meanings)
    <src>/mw.txt, ap90.txt, md.txt   Cologne source texts (Monier-Williams, Apte 1890, Macdonell)
    data/lexicon/sources/dcs_lemma_counts.tsv   from tools/lexicon/fetch_dcs_counts.py
    data/grammar/dhatupatha.tsv   vidyut's Dhatupatha (verb classes)

Glosses: for nouns, adjectives and verbs, Macdonell's student dictionary first (concise,
learner-oriented); for particles and pronouns, DCS first. DCS senses in German are removed.

Output: data/lexicon/lexicon.tsv (one row per lemma, sorted by rank).

Usage:
    python tools/lexicon/build_lexicon.py <src-dir> data/lexicon/lexicon.tsv [--size 50000]
"""

import argparse
import csv
import re
import sys

from vidyut.lipi import Scheme, transliterate
from vidyut.prakriya import Dhatu, Gana, Vyakarana

COUNTS = "data/lexicon/sources/dcs_lemma_counts.tsv"
DHATUPATHA = "data/grammar/dhatupatha.tsv"
DICTS = ("mw", "ap90", "md")  # column order in `dicts`
GENDERS = {"m", "f", "n", "mn", "mf", "fn", "mfn"}
VERB_RE = re.compile(r"^(\d+\.|Denom\.|Desid\.|Int\.|Caus\.)")
GLOSS_SENSES, GLOSS_CHARS = 3, 80
COLUMNS = ["rank", "dcs_id", "slp1", "iast", "deva", "pos", "gender", "root", "verb_class", "dhatu",
           "gloss", "gloss_src", "freq", "n_texts", "dicts", "meanings"]
GANAS = [Gana.Bhvadi, Gana.Adadi, Gana.Juhotyadi, Gana.Divadi, Gana.Svadi, Gana.Tudadi,
         Gana.Rudhadi, Gana.Tanadi, Gana.Kryadi, Gana.Curadi]
# DCS mixes in senses from German dictionaries (and some mojibake); drop those senses.
GERMAN_RE = re.compile(r"[äöüßÄÖÜ\ufffc]|\b(der|das|und|ein|eine|einer|eines|einem|einen|auf|mit|zu|"
                       r"von|vom|zum|zur|nicht|sich|als|dem|des|oder|bei|nach|wie|ist|werden|"
                       r"Weise|gleich|gleicher|etwas|jmd|jemand|machen)\b")
# Macdonell markup that carries no English gloss: grammar labels, forms, page marks.
MD_DROP_RE = re.compile(r"<hom>.*?</hom>|<cl>.*?</cl>|<lex>.*?</lex>|<ab>.*?</ab>|<per>.*?</per>|"
                        r"<lang>.*?</lang>|\{@.*?@\}|\{#.*?#\}|🞄", re.S)
MD_NOISE = {"and", "or", "strong", "weak", "id", "also", "rare", "&c"}


def headwords(path):
    """SLP1 headwords (<k1>) of a Cologne dictionary source file."""
    with open(path, encoding="utf-8") as f:
        return set(re.findall(r"<k1>([^<]+)<", f.read()))


def md_glosses(path):
    """{slp1 headword: [(is_verb_entry, gloss), ...]} from Macdonell's dictionary."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    out = {}
    for m in re.finditer(r"<k1>([^<]+)<[^\n]*\n(.*?)<LEND>", text, re.S):
        body = m.group(2).split("¦", 1)[-1]
        is_verb = "<cl>" in body
        s = re.sub(r"\{%(.*?)%\}", r"\1", MD_DROP_RE.sub(" ", body), flags=re.S)
        prev = None
        while prev != s:  # drop (possibly nested) parentheticals
            prev, s = s, re.sub(r"\([^()]*\)", " ", s)
        s = re.sub(r"<[^>]+>|\[[^\]]*\]|〈[^〉]*〉", " ", s).split(",", 1)[-1]  # tags, [etymology], headword
        senses = []
        for sense in s.split(";"):
            sense = sense.split(":", 1)[0]  # usage examples follow a colon
            parts = [p.strip(" .:+=—˚\n") for p in sense.split(",")]
            parts = [" ".join(p.split()) for p in parts if p.strip(" .:+=—˚\n") not in MD_NOISE]
            parts = [p for p in parts if p]
            if parts:
                senses.append(", ".join(parts))
        if senses:
            out.setdefault(m.group(1), []).append((is_verb, clip("; ".join(senses[:GLOSS_SENSES]))))
    return out


def dhatu_codes():
    """{clean SLP1 root: [Dhatupatha codes]} e.g. {"gam": ["01.1137"]}."""
    v = Vyakarana()
    out = {}
    with open(DHATUPATHA, encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            gana = GANAS[int(row["code"].split(".")[0]) - 1]
            try:
                prakriyas = v.derive(Dhatu.mula(row["dhatu"], gana))
            except Exception:  # a few entries vidyut cannot derive yet
                continue
            for p in prakriyas:
                codes = out.setdefault(p.text, [])
                if row["code"] not in codes:
                    codes.append(row["code"])
    return out


def root_of(slp1, has_preverbs, roots):
    """SLP1 root of a verb lemma, stripping preverbs (upa-diS -> diS, pra-Ram -> nam)."""
    if slp1 in roots or not has_preverbs:
        return slp1 if slp1 in roots else ""
    for i in range(1, len(slp1) - 1):  # longest suffix first
        cand = slp1[i:]
        undo_sandhi = [cand]
        if cand[0] == "R":  # n -> R after r/z in the preverb (pra-nam -> praRam)
            undo_sandhi.append("n" + cand[1:])
        if cand[:2] in ("zW", "zw"):  # s -> z after i/u (prati-sTA -> pratizWA)
            undo_sandhi.append({"zW": "sT", "zw": "st"}[cand[:2]] + cand[2:])
        for c in undo_sandhi:
            if c in roots:
                return c
    return ""


def pos_of(grammar, upos):
    """Map DCS `grammar` field (+ corpus UPOS as fallback) to (pos, gender)."""
    g = grammar.strip()
    if g in GENDERS:
        return "noun", g
    if g in ("adj", "ind", "pron", "num"):
        return g, ""
    if VERB_RE.match(g):
        return "verb", ""
    return {"VERB": "verb", "ADJ": "adj", "PRON": "pron", "NUM": "num"}.get(upos, "other"), ""


def clip(gloss):
    return gloss if len(gloss) <= GLOSS_CHARS else gloss[:GLOSS_CHARS - 1].rstrip() + "…"


def english_senses(meanings):
    return [s.strip() for s in meanings.split(";") if s.strip() and not GERMAN_RE.search(s)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--size", type=int, default=50000)
    args = ap.parse_args()

    entries = {}
    with open(f"{args.src}/dcs_dictionary.csv", encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
            entries[row["id"]] = row
    counts = []
    with open(COUNTS, encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
            counts.append(row)
    heads = {d: headwords(f"{args.src}/{d}.txt") for d in DICTS}
    md = md_glosses(f"{args.src}/md.txt")
    roots = dhatu_codes()

    # Rank by corpus frequency, then by spread across texts, then by id for stability.
    counts.sort(key=lambda r: (-int(r["freq"]), -int(r["n_texts"]), int(r["lemma_id"])))
    rows, skipped = [], {"not_in_dictionary": 0, "grammar_meta": 0, "no_meaning": 0}
    for c in counts:
        e = entries.get(c["lemma_id"])
        if e is None:
            skipped["not_in_dictionary"] += 1
            continue
        if (e["meanings"] or "").startswith("[gramm.]"):  # entries about grammar terms
            skipped["grammar_meta"] += 1
            continue
        iast = e["word"]
        slp1 = transliterate(iast, Scheme.Iast, Scheme.Slp1)
        pos, gender = pos_of(e["grammar"], c["upos"])
        senses = english_senses(e["meanings"] or "")
        md_pick = [g for is_verb, g in md.get(slp1, []) if is_verb == (pos == "verb")]
        options = [(md_pick[0], "md")] if md_pick else []
        if senses:
            dcs_option = (clip("; ".join(senses[:GLOSS_SENSES])), "dcs")
            options.insert(0 if pos in ("ind", "pron") else len(options), dcs_option)
        if not options:
            skipped["no_meaning"] += 1
            continue
        gloss, gloss_src = options[0]
        root = root_of(slp1, bool(e["preverbs"]), roots) if pos == "verb" else ""
        codes = roots.get(root, [])
        rows.append({
            "dcs_id": e["id"], "slp1": slp1, "iast": iast,
            "deva": transliterate(iast, Scheme.Iast, Scheme.Devanagari),
            "pos": pos, "gender": gender,
            "root": transliterate(root, Scheme.Slp1, Scheme.Iast) if root else "",
            "verb_class": ",".join(sorted({str(int(code[:2])) for code in codes}, key=int)),
            "dhatu": ",".join(codes), "gloss": gloss, "gloss_src": gloss_src,
            "freq": c["freq"], "n_texts": c["n_texts"],
            "dicts": ",".join(d for d in DICTS if slp1 in heads[d]),
            "meanings": "; ".join(senses),
        })
        if len(rows) == args.size:
            break

    with open(args.out, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, COLUMNS, delimiter="\t", quoting=csv.QUOTE_NONE,
                           escapechar="\\", lineterminator="\n")
        w.writeheader()
        for i, r in enumerate(rows, 1):
            w.writerow({"rank": i, **r})
    print(f"wrote {len(rows)} lemmas; skipped {skipped}", file=sys.stderr)


if __name__ == "__main__":
    main()
