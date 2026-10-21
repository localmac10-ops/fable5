#!/usr/bin/env python3
"""Compare a Drive Google Doc read-back with the HTML that was uploaded.

Usage: python3 verify_drive.py <uploaded.html> <read_file_content result (.txt/.json)>
Compares the word sequences (formatting marks ignored). Prints every difference; exit 1 if any.
"""
import difflib, html, json, re, sys

src = open(sys.argv[1]).read()
src = re.sub(r"<head>.*?</head>", " ", src, flags=re.S)
src = html.unescape(re.sub(r"<[^>]+>", " ", src))
src = re.sub(r"(?:\\?_){3,}", " BLANK ", src)   # fill-in blanks must survive as blanks

raw = open(sys.argv[2]).read()
try:
    doc = json.loads(raw)["fileContent"]
except Exception:
    doc = raw
doc = re.sub(r"(?:\\?_){3,}", " BLANK ", doc)
doc = re.sub(r"\\([\\`*_{}\[\]()#+\-.!|<>~])", r"\1", doc)   # markdown escapes only
doc = re.sub(r"\\(?=\s|$)", " ", doc)   # markdown hard line breaks (a lone backslash)
doc = doc.replace("\\", "")   # nested tables are escaped twice by the Docs export; book text has no backslashes (drive_html.py refuses any)
doc = re.sub(r"&#?10;", " ", doc)

def words(t):
    t = re.sub(r"[*#|_`>\[\]]", " ", t)
    t = re.sub(r":?-{3,}:?|:-:", " ", t)
    t = t.replace(" ", " ")
    return re.findall(r"[^\s]+", t)

MARK = re.compile(r"\d{1,2}\.|-|•")  # list numbers/bullets that Docs prints as text
a = [w for w in words(src) if not MARK.fullmatch(w)]
b = [w for w in words(doc) if not MARK.fullmatch(w)]
sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
bad = glued = 0
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        continue
    sa, sb = " ".join(a[i1:i2]), " ".join(b[j1:j2])
    if re.fullmatch(re.escape("".join(a[i1:i2])) + r"(?:\d{1,2}\.)+", "".join(b[j1:j2])):
        glued += 1
        continue  # a list number glued to the previous word (budget checked below)
    if "".join(a[i1:i2]) == "".join(b[j1:j2]) and any(re.search(r"\d", w) for w in a[i1:i2] + b[j1:j2]):
        continue  # only spacing differs, next to a footnote number
    bad += 1
    print(f"{op}: SOURCE[{sa[:200]}]  DOC[{sb[:200]}]")
n_li = len(re.findall(r"<li\b", open(sys.argv[1]).read()))
if glued > n_li:
    print(f"FAIL  {glued} glued numbers but only {n_li} list items in the source"); bad += 1
print(f"words source={len(a)} doc={len(b)} ratio={sm.ratio():.4f} differences={bad}")
sys.exit(1 if bad else 0)
