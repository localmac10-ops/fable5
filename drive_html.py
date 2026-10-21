#!/usr/bin/env python3
"""Make a compact HTML file of one unit for upload to Google Drive as a Google Doc.

Usage: python3 drive_html.py <ed>   ->  out/drive/<name>.html  (prints path and size)
Same Markdown source as the PDF; boxes become shaded one-cell tables so Docs keeps them.
"""
import html as htmlmod, json, re, sys
from pathlib import Path
import markdown

BOOK = Path(__file__).resolve().parent
ed = int(sys.argv[1])
rows = json.loads((BOOK / "schedule.json").read_text())["rows"]
row = next(r for r in rows if r["ed"] == ed)
if row["kind"] == "ch":
    src = [BOOK / "chapters" / f"{row['ch']:02d}.md", BOOK / "chapters" / f"{row['ch']:02d}.answers.md"]
    name = f"Ch{row['ch']:02d} · {row['title']}"
else:
    src = [BOOK / "chapters" / f"{row['kind']}{ed:03d}.md"]
    name = f"Ed{ed:03d} · {row['title']}"

if not src[0].exists():
    sys.exit(f"FAIL  source file missing: {src[0]}")
parts = []
for i, p in enumerate(src):
    if not p.exists():
        continue
    h = markdown.markdown(p.read_text(), extensions=["extra", "sane_lists"], output_format="html5")
    if i == 1:
        h = "<h2>Answers to Check yourself</h2>" + h
    parts.append(h)
html = "".join(parts)

shade = {"note": None, "glance": "#eef4f9", "model": "#f6f1e6", "task": "#edf6ef", "frame": "#f7f7f7",
         "pyq": None, "sources": None, "diagram": "#ffffff"}
def box(m):
    classes, inner = m.group(1).split(), m.group(2)
    col = next((shade[c] for c in classes if shade.get(c)), None)
    if not col:
        return inner
    # the Docs export drops block breaks inside table cells without a space: add one so words never merge
    # Docs strips plain trailing spaces, so the separator must be a non-breaking space
    inner = re.sub(r"\s*(</(?:p|h[1-6]|li|th|td)>)", r"&#160;\1", inner)
    inner = re.sub(r"\s*<br\s*/?>", "&#160;<br>", inner)
    return f'<table style="width:100%;border-collapse:collapse"><tr><td style="background-color:{col};padding:8px;border:1px solid #cccccc">{inner}</td></tr></table>'
# innermost divs first, so nested boxes of any depth are converted and closing tags pair correctly
INNER = re.compile(r'<div(?: class="([^"]*)")?[^>]*>((?:(?!<div[\s>]).)*?)</div>', re.S)
while INNER.search(html):
    html = INNER.sub(lambda m: box(m) if m.group(1) else m.group(2), html)
html = re.sub(r'<span class="unverified">†</span>', "†", html)
html = re.sub(r'<span class="(?:box|arrow)">(.*?)</span>', r"«\1» ", html, flags=re.S)
html = re.sub(r'<p class="kicker">(.*?)</p>', r"<p><i>\1</i></p>", html)
html = re.sub(r'<p class="note">(.*?)</p>', r"<p><i>\1</i></p>", html, flags=re.S)
html = re.sub(r'\s(?:id|class|rev|role)="[^"]*"', "", html)
html = re.sub(r'(?:&#160;)?<a href="#fnref[^"]*"[^>]*>&#8617;</a>', "", html)
html = re.sub(r'<sup><a href="#fn:[^"]*">(\d+)</a></sup>', r"<sup>\1</sup>", html)
html = re.sub(r"</?(?:thead|tbody)>", "", html)
html = html.replace("<hr>", "")
BLOCK = r"(?:p|div|table|tr|td|th|li|ul|ol|h[1-6]|blockquote|pre|sup)"
# drop newlines only next to block tags; between inline tags keep a space so words never merge
html = re.sub(r"(</?" + BLOCK + r"\b[^>]*>)\s*\n\s*<", r"\1<", html)
html = re.sub(r">\s*\n\s*(</?" + BLOCK + r"\b)", r">\1", html)
html = re.sub(r">\s*\n\s*<", "> <", html)
html = re.sub(r"(</(?:p|tr|li|h1|h2|h3|h4|table|ol|ul)>)", "\\1\n", html)
if "\\" in html:
    sys.exit("FAIL  a backslash survived into the Drive HTML; the verifier assumes none")
out = (f'<html><head><meta charset="utf-8"><title>{htmlmod.escape(name)}</title></head>'
       f'<body style="font-family:Georgia">{html}</body></html>')
od = BOOK / "out" / "drive"
od.mkdir(parents=True, exist_ok=True)
fn = od / (re.sub(r"[^A-Za-z0-9]+", "_", name).strip("_") + ".html")
fn.write_text(out)
print(fn, len(out), "chars")
print("TITLE:", name)
