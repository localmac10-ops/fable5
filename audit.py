#!/usr/bin/env python3
"""Mechanical audit of a chapter file.

Usage: python3 audit.py NN
Checks: (1) every PYQ row in the chapter's PYQ table matches the question bank
word for word (2013-2026: /home/claude/pyq.json; 2008-2012: /home/claude/pyq_2008_2012.json);
(2) every bank question tagged to the chapter appears; (3) every beyond.json thinker
and every syllabus.json subtopic heading is listed for manual tick-off;
(4) every footnote reference has a definition and vice versa.
Exit code 1 on any mechanical failure.
"""
import json, re, sys
from pathlib import Path

BOOK = Path(__file__).resolve().parent
n = int(sys.argv[1])
text = (BOOK / "chapters" / f"{n:02d}.md").read_text()
sched = json.loads((BOOK / "schedule.json").read_text())["rows"]
row = next((r for r in sched if r["kind"] == "ch" and r["ch"] == n), None)
if row is None:
    sys.exit(f"FAIL  no chapter {n} in schedule.json")
ans_path = BOOK / "chapters" / f"{n:02d}.answers.md"
if not ans_path.exists():
    print(f"FAIL  {ans_path.name} missing (the chapter promises answers at the back)")
    sys.exit(1)
ans = ans_path.read_text()
paper = "I" if row["sec"].startswith("1") else "II"
bank = json.loads((BOOK / "data" / "pyq.json").read_text())
old = json.loads((BOOK / "data" / "pyq_2008_2012.json").read_text())
fail = 0

def norm(s):
    s = re.sub(r"\*\(also in ch\.[^)]*\)\*", "", s)
    s = s.replace("\\|", "|")
    return re.sub(r"\s+", " ", s).strip()

# Expected questions for this chapter
kw = re.compile(row["pyq_kw"]) if row.get("pyq_kw") else None
others = [r for r in sched if r["kind"] == "ch" and r["ch"] != n and r.get("pyq_kw")
          and set(r["pyq_tags"]) & set(row["pyq_tags"])]
expected = {}
for p in bank:
    if p["p"] != paper or p["t"] not in row["pyq_tags"]:
        continue
    if kw:
        if not kw.search(p["x"]):
            continue
    else:
        # questions pulled away by any sibling chapter's keyword rule
        if any(re.search(o["pyq_kw"], p["x"]) for o in others):
            continue
    expected[(p["y"], p["q"])] = p["x"]
for p in old.get(paper, []):
    if p["ch"] == n:
        expected[(p["y"], p["q"])] = p["x"]

lookup = {(p["y"], p["q"]): p["x"] for p in bank if p["p"] == paper}
lookup.update({(p["y"], p["q"]): p["x"] for p in old.get(paper, [])})
marks = {(p["y"], p["q"]): p["m"] for p in bank if p["p"] == paper}
marks.update({(p["y"], p["q"]): p.get("m") for p in old.get(paper, [])})

rows = re.findall(r"^\| (\d{4}) \| (\w+) \| (\d+) \| (.+?) \|\s*$", text, re.M)
seen = set()
for y, q, m, x in rows:
    key = (int(y), q)
    seen.add(key)
    want = lookup.get(key)
    got = norm(re.sub(r"^Comment: (?=\")", "", x)) if want and not want.startswith("Comment") else norm(x)
    if want is None:
        print(f"FAIL  {y} {q}: not in any bank for Paper {paper}"); fail = 1
    elif norm(want) != got:
        print(f"FAIL  {y} {q}: wording differs\n   bank: {want}\n   book: {x}"); fail = 1
    if want is not None and marks.get(key) is not None and int(m) != int(marks[key]):
        print(f"FAIL  {y} {q}: marks {m} in book, {marks[key]} in bank"); fail = 1
if len(seen) != len(rows):
    print("FAIL  a PYQ appears twice in the table"); fail = 1
if paper == "II" and re.search(r"Previous year questions, 2008", text) and not old.get("II"):
    print("FAIL  heading says 2008 but the bank has no Paper II questions before 2013"); fail = 1
missing = sorted(set(expected) - seen, reverse=True)
for k in missing:
    print(f"FAIL  missing PYQ {k[0]} {k[1]}: {expected[k]}"); fail = 1
print(f"PYQ rows: {len(rows)} in table, {len(expected)} expected, {len(missing)} missing")

for name in json.loads((BOOK / "beyond.json").read_text()).get(f"{n:02d}", []):
    key = name.split(" and ")[0].split(" (")[0].split()[-1]
    ok = re.search(r"(?<![A-Za-z])" + re.escape(key) + r"(?![a-z])", text) is not None
    print(("ok    " if ok else "FAIL  ") + "thinker: " + name)
    fail |= not ok
for line in json.loads((BOOK / "syllabus.json").read_text()):
    for s, c in line.get("sub", []):
        if c == n:
            print("tick  subtopic: " + s)

for label, src in (("chapter", text), ("answers", ans)):
    refs = set(re.findall(r"\[\^([^\]]+)\](?!:)", src))
    deflist = re.findall(r"^\[\^([^\]]+)\]:", src, re.M)
    defs = set(deflist)
    if refs - defs:
        print(f"FAIL  {label}: footnote refs without definitions:", sorted(refs - defs)); fail = 1
    if defs - refs:
        print(f"FAIL  {label}: footnote definitions never cited:", sorted(defs - refs)); fail = 1
    if len(deflist) != len(defs):
        print(f"FAIL  {label}: a footnote is defined twice"); fail = 1
    nums = sorted(int(d) for d in defs if d.isdigit())
    if nums and nums != list(range(1, len(nums) + 1)):
        print(f"WARN  {label}: footnote labels are not 1..{len(nums)} (run renumber_notes.py)")
print("RESULT:", "FAIL" if fail else "PASS")
sys.exit(fail)
