#!/usr/bin/env python3
"""Rewrite the question cell of every PYQ table row so it matches the bank exactly.
Usage: python3 sync_pyq_tables.py NN   (keeps any '*(also in ch. ...)*' suffix)"""
import json, os, re, sys
from pathlib import Path
BOOK = Path(__file__).resolve().parent
n = int(sys.argv[1]); f = BOOK / "chapters" / f"{n:02d}.md"
row = next(r for r in json.loads((BOOK / "schedule.json").read_text())["rows"] if r["kind"] == "ch" and r["ch"] == n)
paper = "I" if row["sec"].startswith("1") else "II"
bank = json.loads((BOOK / "data" / "pyq.json").read_text())
old = json.loads((BOOK / "data" / "pyq_2008_2012.json").read_text())
lk = {(p["y"], p["q"]): p["x"] for p in bank if p["p"] == paper}
lk.update({(p["y"], p["q"]): p["x"] for p in old.get(paper, [])})
ch = 0
def fix(m):
    global ch
    y, q, mk, x = m.groups()
    want = lk.get((int(y), q))
    if want is None:
        return m.group(0)
    suf = re.search(r"\s*\*\(also in ch\.[^)]*\)\*\s*$", x)
    new = want.replace("|", "\\|") + (suf.group(0) if suf else "")
    if new != x:
        ch += 1
    return f"| {y} | {q} | {mk} | {new} |"
s = re.sub(r"^\| (\d{4}) \| (\w+) \| (\d+) \| (.+?) \|\s*$", fix, f.read_text(), flags=re.M)
tmp = f.with_suffix(".tmp"); tmp.write_text(s); os.replace(tmp, f)
print(f"{f.name}: {ch} rows rewritten to the bank wording")
