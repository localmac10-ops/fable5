#!/usr/bin/env python3
"""Build the PSIR book PDF for a given edition.

Usage: python3 build.py <ed>
Every edition contains everything scheduled up to it: all chapter files for
rows with ed <= <ed> (in chapter order), then all practice/revision files for rows with
ed <= <ed>, then the answer appendix.
"""
import html as htmlmod, json, os, re, sys, datetime as dt
from pathlib import Path
import markdown
from weasyprint import HTML

BOOK = Path(__file__).resolve().parent
CH_DIR = BOOK / "chapters"
OUT = BOOK / "out"


def content_file(row):
    if row["kind"] == "ch":
        return CH_DIR / f"{row['ch']:02d}.md"
    return CH_DIR / f"{row['kind']}{row['ed']:03d}.md"


def md(text):
    return markdown.markdown(
        text,
        extensions=["extra", "sane_lists", "toc"],
        extension_configs={"toc": {"permalink": False}},
        output_format="html5",
    )


def section_html(row, body_md, anchor):
    html = md(body_md)
    # Prefix ids inside a section so anchors stay unique across chapters.
    html = re.sub(r'id="([^"]+)"', lambda m: f'id="{anchor}-{m.group(1)}"', html)
    html = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{anchor}-{m.group(1)}"', html)
    return f'<section class="unit kind-{row["kind"]}" id="{anchor}">{html}</section>'


def main():
    if len(sys.argv) != 2:
        sys.exit("usage: build.py <ed>")
    ed = int(sys.argv[1])
    sched = json.loads((BOOK / "schedule.json").read_text())
    rows = sched["rows"]
    row_by_ed = {r["ed"]: r for r in rows}
    if ed not in row_by_ed:
        sys.exit(f"no row {ed}")
    this = row_by_ed[ed]

    # only rows scheduled at or before this edition: rebuilding an old edition never pulls in later work
    chapters = sorted((r for r in rows if r["kind"] == "ch" and r["ed"] <= ed and content_file(r).exists()),
                      key=lambda r: r["ch"])
    practice = [r for r in rows if r["kind"] != "ch" and r["ed"] <= ed and content_file(r).exists()]
    answers = [(r, CH_DIR / f"{r['ch']:02d}.answers.md") for r in chapters
               if (CH_DIR / f"{r['ch']:02d}.answers.md").exists()]

    missing = [r["ed"] for r in rows if r["ed"] <= ed and not content_file(r).exists()]
    if missing:
        print(f"WARNING: rows without content: {missing}", file=sys.stderr)

    parts = []
    # Front matter
    front = (BOOK / "front.md").read_text()
    # Stamp with the actual build time (IST): runs may go ahead of the schedule.
    stamp = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None) + dt.timedelta(hours=5, minutes=30)
    done = len(chapters)
    front = (front.replace("{{EDITION}}", str(ed))
                  .replace("{{DATE}}", stamp.strftime("%d %B %Y, %I:%M %p IST").replace(" 0", " "))
                  .replace("{{NEW}}", this["title"])
                  .replace("{{CHAPTERS_DONE}}", str(done)))
    parts.append(f'<section class="front">{md(front)}</section>')

    # Contents
    toc = ['<section class="toc"><h1 class="toc-title">Contents</h1><ul>']
    for r in chapters:
        toc.append(f'<li class="toc-ch"><a href="#ch{r["ch"]:02d}"><span class="sec">{r["sec"]}</span> '
                   f'{r["ch"]:02d}. {r["title"]}</a></li>')
    if practice:
        toc.append('<li class="toc-part">Revision, practice and audit</li>')
        for r in practice:
            toc.append(f'<li class="toc-ch"><a href="#ed{r["ed"]:03d}">{r["title"]}</a></li>')
    if answers:
        toc.append('<li class="toc-part"><a href="#answers">Answers to Check yourself</a></li>')
    toc.append("</ul></section>")
    parts.append("".join(toc))

    sec_names = {"1A": "Paper I · Section A · Political Theory",
                 "1B": "Paper I · Section B · Indian Government and Politics",
                 "2A": "Paper II · Section A · Comparative Politics and International Relations",
                 "2B": "Paper II · Section B · India and the World"}
    cur_sec = None
    for r in chapters:
        if r["sec"] != cur_sec:
            cur_sec = r["sec"]
            parts.append(f'<div class="part-title"><p class="part-kicker">{cur_sec}</p><h1>{sec_names[cur_sec]}</h1></div>')
        parts.append(section_html(r, content_file(r).read_text(), f"ch{r['ch']:02d}"))

    for r in practice:
        parts.append(section_html(r, content_file(r).read_text(), f"ed{r['ed']:03d}"))

    if answers:
        parts.append('<section class="answers" id="answers"><h1>Answers to Check yourself</h1>')
        for r, p in answers:
            parts.append(section_html(r, p.read_text(), f"ans{r['ch']:02d}"))
        parts.append("</section>")

    css = (BOOK / "book.css").read_text().replace("{{FONTS}}", (BOOK / "fonts").as_uri())
    html = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>PSIR Book, edition {ed}</title>'
            f'<style>{css}</style></head><body>{"".join(parts)}</body></html>')
    OUT.mkdir(exist_ok=True)
    (OUT / f"book_ed{ed:03d}.html").write_text(html)
    pdf = OUT / f"PSIR_Book_ed{ed:03d}.pdf"
    tmp = pdf.with_suffix(".part")          # a killed build never leaves a truncated PDF at the final path
    HTML(string=html, base_url=str(BOOK)).write_pdf(tmp)
    os.replace(tmp, pdf)
    print(pdf)
    # keep disk use flat: only the latest 3 full-book HTML/PDF editions are kept
    for pat in ("book_ed*.html", "PSIR_Book_ed*.pdf"):
        old = sorted(OUT.glob(pat))
        for f in old[:-3]:
            if f.name not in (f"book_ed{ed:03d}.html", pdf.name):
                f.unlink()

    # Stand-alone PDF of this edition's new unit (for the Drive "Chapters" folder).
    if content_file(this).exists():
        unit = [section_html(this, content_file(this).read_text(), "unit")]
        name = re.sub(r"[^A-Za-z0-9]+", "_", this["title"]).strip("_")
        if this["kind"] == "ch":
            ans = CH_DIR / f"{this['ch']:02d}.answers.md"
            if ans.exists():
                unit.append('<section class="answers"><h1>Answers to Check yourself</h1>'
                            + section_html(this, ans.read_text(), "unitans") + "</section>")
            fname = f"Ch{this['ch']:02d}_{name}.pdf"
        else:
            fname = f"Ed{ed:03d}_{this['kind']}_{name}.pdf"
        uhtml = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{htmlmod.escape(this["title"])}</title>'
                 f'<style>{css}</style></head><body>{"".join(unit)}</body></html>')
        (OUT / "units").mkdir(exist_ok=True)
        tmpu = OUT / "units" / (fname + ".part")
        HTML(string=uhtml, base_url=str(BOOK)).write_pdf(tmpu)
        os.replace(tmpu, OUT / "units" / fname)
        print(OUT / "units" / fname)


if __name__ == "__main__":
    main()
