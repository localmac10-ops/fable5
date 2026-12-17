"""Re-date the programme after the pause (user choice, 17 Dec 2026: 2 chapters a day).

Keeps rows 1-9 (already written) exactly as they are, then rebuilds every later row:
- Chapters 10-85 at 06:00 and 21:00 IST (Ch10 at 12:00 on Thu 17 Dec 2026, user asked to start at once), with the weekly revision of that
  week's chapters on Sundays at 21:15. Current affairs and monthly tests are also at 21:15, so every
  item falls due at one of the two daily runs (05:20 and 20:20 IST).
- Then the 4 core mock papers and the core audit, two a day.
- Then revision cycles to Aug 2027 with the original phase rules (daily sheets to 17 Feb, Mon/Wed/Fri
  sheets to Prelims on 23 May, daily sheets after), full mocks, audits on 17 Feb, 23 May and 15 Aug,
  monthly tests on the 15th from Jan 2027, current affairs on the 1st (Jan edition covers Nov-Dec 2026).
The tests and current-affairs edition missed during the pause are dropped or folded in.
Runs are driven by the recurring task at 23:50 and 14:50 UTC (05:20 and 20:20 IST).
Usage: python3 tools/reschedule_2026_12.py [book_dir]
"""
import json, sys, datetime as dt
from pathlib import Path

BOOK = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
sched = json.loads((BOOK / "schedule.json").read_text())
old = sched["rows"]
keep = [r for r in old if r["ed"] <= 9]
assert [r["kind"] for r in keep] == ["ch"] * 9
chrow = {r["ch"]: r for r in old if r["kind"] == "ch"}
mock_old = [r for r in old if r["kind"] == "mock"]
assert len(mock_old) == 4

IST = dt.timedelta(hours=5, minutes=30)
def row_time(d, slot):
    h, m = map(int, slot.split(":"))
    utc = dt.datetime(d.year, d.month, d.day, h, m) - IST
    return utc.strftime("%Y-%m-%dT%H:%MZ"), (utc - dt.timedelta(minutes=40)).strftime("%Y-%m-%dT%H:%M:00Z")

rows = []
def add(d, slot, kind, **kw):
    utc, send = row_time(d, slot)
    r = {"ed": 0, "date": d.isoformat(), "day": d.strftime("%a"), "slot_ist": slot, "slot_utc": utc,
         "send_later_at": send, "kind": kind}
    r.update(kw); rows.append(r)

CH_KEYS = ("ch", "sec", "title", "pyq_tags", "pyq_kw")
# Phase 1: chapters 10-85, two a day
start = dt.date(2026, 12, 17); d = start; nextch = 10; week = []
while nextch <= 85:
    sunday = d.weekday() == 6
    for slot in (("12:00", "21:00") if d == start else ("06:00", "21:00")):
        if nextch > 85: break
        c = chrow[nextch]; add(d, slot, "ch", **{k: c[k] for k in CH_KEYS}); week.append(nextch); nextch += 1
    if sunday or nextch > 85:
        if nextch > 85 and not sunday:
            pass
        first = 1 if not any(r["kind"] == "rev" for r in rows) else week[0]
        add(d, "21:15", "rev", chapters=list(range(first, week[-1] + 1)),
            title=f"Weekly revision: chapters {first:02d}–{week[-1]:02d}")
        week = []
    d += dt.timedelta(days=1)
last_ch_day = dt.date.fromisoformat(rows[-1]["date"])
# Mocks and core audit, two a day
pend = [("mock", {k: m[k] for k in ("paper", "title")}) for m in mock_old] + \
       [("audit", {"title": "Audit: every syllabus subtopic and every PYQ 2013–2026 against the book", "scope": "core"})]
d = last_ch_day + dt.timedelta(days=1)
while pend:
    for slot in ("06:00", "21:00"):
        if pend:
            k, kw = pend.pop(0); add(d, slot, k, **kw)
    d += dt.timedelta(days=1)

# Phase 2: revision cycles to 19 Aug 2027 (rules as in tools/make_schedule.py)
cyc = [0]
def nextpair():
    a = cyc[0] % 85 + 1; b = (cyc[0] + 1) % 85 + 1; cyc[0] += 2; return [a, b]
fmn = [4]; fmp = ["I"]
def add_fm(d, s):
    fmn[0] += 1; p = fmp[0]; fmp[0] = "II" if p == "I" else "I"
    add(d, s, "fm", paper=p, title=f"Full mock {fmn[0]}: Paper {p}")
last = dt.date(2027, 8, 19); sat = 0
while d <= last:
    A = d <= dt.date(2027, 2, 17); B = dt.date(2027, 2, 18) <= d <= dt.date(2027, 5, 23); C = d >= dt.date(2027, 5, 24)
    if A or C or (B and d.weekday() in (0, 2, 4)):
        ch = nextpair(); add(d, "06:00", "rv", chapters=ch, title=f"Revision sheet: chapters {ch[0]:02d} and {ch[1]:02d}")
    if d in (dt.date(2027, 2, 17), dt.date(2027, 5, 23), dt.date(2027, 8, 15)):
        add(d, "21:00", "audit", title="Audit: every syllabus subtopic and every PYQ 2013–2026 against the book", scope="full")
    elif A and d.weekday() == 5:
        add_fm(d, "21:00")
    elif B and d.weekday() == 5:
        sat += 1
        if sat % 2 == 1: add_fm(d, "21:00")
    elif C and d.weekday() in (2, 5):
        add_fm(d, "21:00")
    d += dt.timedelta(days=1)

# Current affairs on the 1st (Jan 2027 edition covers Nov and Dec 2026), monthly tests on the 15th
for y, m in [(2027, 1), (2027, 2), (2027, 3), (2027, 4), (2027, 5), (2027, 6), (2027, 7), (2027, 8)]:
    dd = dt.date(y, m, 1); month = (dd - dt.timedelta(days=1)).strftime("%B %Y")
    if (y, m) == (2027, 1): month = "November and December 2026"
    add(dd, "21:15", "ca", month=month, title=f"PSIR current affairs: {month}")
for i, (y, m) in enumerate([(2027, 1), (2027, 2), (2027, 3), (2027, 4), (2027, 5), (2027, 6), (2027, 7), (2027, 8)], 1):
    add(dt.date(y, m, 15), "21:15", "mt", title=f"Monthly cumulative test {i}: all chapters to date")

rows.sort(key=lambda r: r["slot_utc"])
assert len({r["slot_utc"] for r in rows}) == len(rows), "two rows in one slot"
allrows = keep + rows
for i, r in enumerate(allrows, 1):
    if i <= 9: assert r["ed"] == i
    r["ed"] = i
assert [r["ch"] for r in allrows if r["kind"] == "ch"] == list(range(1, 86))
sched["rows"] = allrows
sched["rebuilt"] = sched["rebuilt"] + "; re-dated 17 Dec 2026 after pause: 2 chapters a day from noon 17 Dec (user choice)"
tmp = BOOK / "schedule.json.tmp"; tmp.write_text(json.dumps(sched, ensure_ascii=False, indent=1)); tmp.replace(BOOK / "schedule.json")
from collections import Counter
print(len(allrows), Counter(r["kind"] for r in allrows))
