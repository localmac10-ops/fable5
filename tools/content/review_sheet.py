#!/usr/bin/env python3
"""Write a review sheet for a Sanskrit teacher: one tab per unit, one row per sentence.

Usage: python tools/content/review_sheet.py 1 10 docs/outreach/review-sheet-units-01-10.xlsx
(first unit, last unit, output). Copy the teacher's corrections into content/ by hand.
"""
import sys
from pathlib import Path

import yaml
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.page import PageMargins

from validate import ROOT

HEAD = ["No.", "Sanskrit", "English", "Hindi", "✓ or correction", "Why / note"]
WIDTHS = [7, 34, 34, 34, 30, 26]
FONT = "Nirmala UI"  # comes with Windows and has Devanagari; other systems use their own
LINE = Border(bottom=Side(style="thin", color="BBBBBB"), right=Side(style="thin", color="DDDDDD"))
HOW = [
    ("Shuka (शुकः): review sheet", True),
    ("A free, non-profit course in Sanskrit for beginners, in English and Hindi. "
     "No Sanskrit teacher has checked these lessons yet.", False),
    ("How to use this sheet", True),
    ("1. Each tab is one unit. Do as many or as few as you like; one unit already helps.", False),
    ("2. In the column “✓ or correction”, put ✓ if the line is right, or write it as it should be.", False),
    ("3. “Correct, but nobody says it like this” is a very useful note.", False),
    ("4. The English and Hindi columns show the main accepted answers. Please mark any that is wrong.", False),
    ("5. Words are written apart on purpose (सः अत्र वसति). Joined writing is taught in units 41 to 50.", False),
    ("Three questions for the end", True),
    ("a. Is the order of topics right for a complete beginner? What would you move?", False),
    ("b. Which sentences would you replace first?", False),
    ("c. May we name you in the app as a reviewer? If yes, how should your name appear?", False),
    ("Reviewer:                                             Date:                              Institution:", True),
]


def rows(unit):
    for n, item in enumerate(unit["items"], 1):
        yield n, item["sa"], " / ".join(item["en"][:3]), " / ".join(item["hi"][:3])
    story = unit.get("story")
    if story:
        yield f"Conversation: {story['title']['en']} / {story['title']['hi']}"
        for n, line in enumerate(story["lines"], 1):
            yield f"C{n}", f"{line['who'].capitalize()}: {line['sa']}", line["en"], line["hi"]
    verse = unit.get("verse")
    if verse:
        yield f"Old text: {verse['source']['en']}"
        yield "V", verse["sa"], verse["en"], verse["hi"]


def style(cell, bold=False, size=11, fill=None, border=True):
    cell.font = Font(name=FONT, size=size, bold=bold)
    cell.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
    if border:
        cell.border = LINE
    if fill:
        cell.fill = PatternFill("solid", fgColor=fill)


def main(first, last, out):
    book = Workbook()
    page = book.active
    page.title = "Read me first"
    page.column_dimensions["A"].width = 120
    for n, (text, bold) in enumerate(HOW, 1):
        style(page.cell(n, 1, text), bold, 14 if bold else 12, border=False)
        page.row_dimensions[n].height = 40 if bold or len(text) > 110 else 24
    for path in sorted((Path(ROOT) / "content/courses/adult").glob("u*.yaml")):
        unit = yaml.safe_load(path.read_text(encoding="utf-8"))
        if not first <= int(path.name[1:3]) <= last:
            continue
        sheet = book.create_sheet(f"Unit {int(path.name[1:3])}")
        for letter, width in zip("ABCDEF", WIDTHS):
            sheet.column_dimensions[letter].width = width
        top = [f"Unit {int(path.name[1:3])}: {unit['title']['en']} / {unit['title']['hi']}",
               f"What we tell the learner: {unit['tip']['en']}", unit["tip"]["hi"]]
        for n, text in enumerate(top, 1):
            sheet.merge_cells(start_row=n, start_column=1, end_row=n, end_column=6)
            style(sheet.cell(n, 1, text), n == 1, 14 if n == 1 else 11, border=False)
            sheet.row_dimensions[n].height = 28 if n == 1 else 18 * (len(text) // 130 + 1)
        for c, text in enumerate(HEAD, 1):
            style(sheet.cell(4, c, text), True, fill="E8EAF6")
        n = 5
        for row in rows(unit):
            if isinstance(row, str):
                sheet.merge_cells(start_row=n, start_column=1, end_row=n, end_column=6)
                style(sheet.cell(n, 1, row), True, fill="F5F0E4")
                sheet.row_dimensions[n].height = 20
            else:
                for c, value in enumerate([*row, "", ""], 1):
                    style(sheet.cell(n, c, value), size=13 if c == 2 else 11)
                sheet.row_dimensions[n].height = 19 * max(1, *(-(-len(str(v)) // 34) for v in row[1:]))
            n += 1
        sheet.freeze_panes = "A5"
        sheet.print_title_rows = "4:4"
    for sheet in book:
        sheet.page_setup.orientation = "landscape"
        sheet.page_setup.paperSize = sheet.PAPERSIZE_A4
        sheet.page_setup.fitToHeight = 0
        sheet.page_margins = PageMargins(0.4, 0.4, 0.5, 0.6)
        sheet.sheet_properties.pageSetUpPr.fitToPage = True
        sheet.oddFooter.center.text = "Shuka · draft, not yet reviewed · &A · page &P"
    book.save(out)


if __name__ == "__main__":
    main(int(sys.argv[1]), int(sys.argv[2]), sys.argv[3])
