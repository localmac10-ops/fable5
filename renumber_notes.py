#!/usr/bin/env python3
"""Renumber numeric footnote labels [^n] in a Markdown file to 1..N in order of first citation.
Usage: python3 renumber_notes.py chapters/NN.md   (rewrites in place, atomically)"""
import os, re, sys
from pathlib import Path

p = Path(sys.argv[1]); s = p.read_text()
order = []
for m in re.finditer(r"\[\^(\d+)\](?!:)", s):
    if m.group(1) not in order:
        order.append(m.group(1))
for d in re.findall(r"^\[\^(\d+)\]:", s, re.M):
    if d not in order:
        order.append(d)
mp = {old: str(i + 1) for i, old in enumerate(order)}
s = re.sub(r"\[\^(\d+)\]", lambda m: f"[^@{mp[m.group(1)]}]", s).replace("[^@", "[^")
# collect the (single-line) definitions wherever they are and put them, in order,
# inside the <div class="sources"> block (or at the end if there is none)
lines = s.split("\n")
defs = sorted((l for l in lines if re.match(r"^\[\^\d+\]:", l)), key=lambda l: int(re.match(r"^\[\^(\d+)", l).group(1)))
lines = [l for l in lines if not re.match(r"^\[\^\d+\]:", l)]
at = next((i for i, l in enumerate(lines) if l.startswith('<div class="sources"')), None)
if at is None:
    lines = lines + [""] + defs
else:
    lines = lines[:at + 1] + [""] + defs + [""] + lines[at + 1:]
txt = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).rstrip("\n") + "\n"
lines = txt.split("\n")
tmp = p.with_suffix(".tmp"); tmp.write_text("\n".join(lines)); os.replace(tmp, p)
print(f"{p.name}: {len(mp)} notes renumbered")
