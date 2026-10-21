#!/usr/bin/env python3
"""Revision engine: spaced recall, drill rotation, and the no-repeat ledger.

  python3 revise.py due <ed>         cards due for this edition (with the format each must take)
  python3 revise.py drill <ed>       today's drill type (7-type rotation; never the same type twice running)
  python3 revise.py check <ed>       compare this unit's questions with the ledger; FAIL on repeats
  python3 revise.py log <ed>         record this unit's questions, PYQs and card reviews in the ledger
  python3 revise.py weak <id> ...    mark cards the user got wrong (they come back at the next unit)
  python3 revise.py status           cards per chapter, reviews done, weak list

Spacing: a card comes back 1, 3, 7, 14, 30, 60, 120 and 240 days after its chapter's study date
(never twice on one day).
Daily blocks (in each chapter) take reviews 1-3, capped at 30 cards (bundle 2-4 cards per item);
Sunday revisions (150), monthly tests (400) and revision sheets (80) sweep everything due. Each review of a card uses the next format in FORMATS, and
`check` rejects any question whose content words are >= 80% similar to one already used
(or to another question in the same unit). PYQ keys carry the paper: "I 2023 1a", "II 2023 1a".
"""
import datetime as dt, difflib, json, os, re, sys
from pathlib import Path

BOOK = Path(__file__).resolve().parent
LEDGER = BOOK / "ledger.json"
WEAK = BOOK / "weak.json"
INTERVALS = [1, 3, 7, 14, 30, 60, 120, 240]   # 8 reviews: last ones land before Mains (Aug 2027)
FORMATS = ["fill in the blank", "identify (who / which work / which year)",
           "explain in two lines", "apply (link to an Indian example or a PYQ)"]
DRILLS = [
    "Openings and closings: write only the first 2 and last 2 lines for three PYQs (6 min)",
    "Diagram: draw one flow chart or table you could put inside an answer (5 min)",
    "Thinker grid: from memory, thinker / work / year / one-line idea for six names (6 min)",
    "Compare: two thinkers or theories in a four-row comparison table (6 min)",
    "India hook: attach two Indian or current examples to three theory claims (6 min)",
    "Rewrite: rewrite the weakest paragraph you wrote this week, then compare (8 min)",
    "Directive decoding: for four PYQs, name the directive (discuss, examine, comment...) and write a one-line thesis (5 min)",
]
CAPS = {"ch": 30, "rev": 150, "mt": 400, "rv": 80, "mock": 0, "fm": 0, "audit": 0, "ca": 0}
DAILY_STAGES = 3   # chapter blocks handle reviews 1-3 (+1, +3, +7 days); Sunday revisions, monthly tests
                   # and revision sheets sweep reviews 4-8 (+14 ... +240) in bundled grids. Caps sized by
                   # simulation of the full schedule (see README in the audit log).
SIM = 0.80
STOP = set("a an the of in on and or to for by with from as at is are was were be been its it this that "
           "these those which who whom what how why when where does do did can could should would may "
           "his her their your our any some two three four five one all not no than then into upon about "
           "discuss examine comment explain critically analyse analyze evaluate assess elucidate".split())
BANK = BOOK / "data" / "pyq.json"
OLD = BOOK / "data" / "pyq_2008_2012.json"


def load(p, default):
    return json.loads(p.read_text()) if p.exists() else default


def save(p, obj, indent=None):
    """Atomic write with a dated backup (state must survive a crash mid-write)."""
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=indent))
    if p.exists():
        (BOOK / "backup").mkdir(exist_ok=True)
        bk = BOOK / "backup" / f"{p.stem}_{dt.date.today().isoformat()}.json"
        if not bk.exists():
            bk.write_text(p.read_text())
    os.replace(tmp, p)


rows = json.loads((BOOK / "schedule.json").read_text())["rows"]
by_ed = {r["ed"]: r for r in rows}
ch_date = {r["ch"]: dt.date.fromisoformat(r["date"]) for r in rows if r["kind"] == "ch"}
cards = {k: v for k, v in load(BOOK / "cards.json", {}).items() if not k.startswith("_")}
ledger = load(LEDGER, [])
weak = load(WEAK, [])


def unit_file(r):
    if r["kind"] == "ch":
        return BOOK / "chapters" / f"{r['ch']:02d}.md"
    return BOOK / "chapters" / f"{r['kind']}{r['ed']:03d}.md"


def reviews(cid, before_ed=None):
    # any logged item that tagged the card counts (chapter recall blocks, Sunday revisions,
    # monthly tests, revision sheets); one review per edition at most. Only editions
    # before `before_ed` count, so re-checking or re-logging an old edition is idempotent.
    return len({e["ed"] for e in ledger if cid in e.get("cards", [])
                and (before_ed is None or e["ed"] < before_ed)})


def last_review(cid, before_ed):
    ds = [dt.date.fromisoformat(e["date"]) for e in ledger
          if cid in e.get("cards", []) and e["ed"] < before_ed]
    return max(ds) if ds else None


def due(ed):
    r = by_ed[ed]
    today = dt.date.fromisoformat(r["date"])
    cap = CAPS.get(r["kind"], 0)
    out = []
    for chk, lst in cards.items():
        c = int(chk)
        if c not in ch_date or (r["kind"] == "ch" and c >= r["ch"]):
            continue
        for card in lst:
            if card.get("added_ed", 0) > ed:     # a card written later is not due in an earlier edition
                continue
            n = reviews(card["id"], ed)
            if card["id"] in weak:
                out.append((dt.date.min, card, n, "WEAK"))
                continue
            if n >= len(INTERVALS) or (r["kind"] == "ch" and n >= DAILY_STAGES):
                continue
            nd = ch_date[c] + dt.timedelta(days=INTERVALS[n])
            lr = last_review(card["id"], ed)
            if lr and nd <= lr:          # never two reviews of one card on the same day
                nd = lr + dt.timedelta(days=1)
            if nd <= today:
                out.append((nd, card, n, "due " + nd.isoformat()))
    out.sort(key=lambda t: (t[0], t[1]["id"]))
    return out[:cap], len(out)


def drill(ed):
    r = by_ed[ed]
    if r["kind"] != "ch":
        return None
    return r["ch"], DRILLS[(r["ch"] - 1) % len(DRILLS)]


def sections(text):
    parts, cur, buf = {}, "_", []
    for line in text.replace("\u2019", "'").splitlines():
        m = re.match(r"^(#{2,3}) (.+)", line)
        if m:
            parts.setdefault(cur, []).extend(buf)
            cur, buf = m.group(2).strip(), []
        else:
            buf.append(line)
    parts.setdefault(cur, []).extend(buf)
    return parts


PYQ_REF = re.compile(r"\b((?:19|20)\d\d),?\s*(?:Paper\s*(?:I{1,2}|1|2),?\s*)?Q\.?\s*(\d)\s*(?:\(?([a-e])\)?)?(?![a-z])")


def paper_of(r):
    return "I" if r.get("sec", "1").startswith("1") else "II"


def pyq_key(paper, y, q, sub=""):
    return f"{paper} {y} {q}{sub or ''}"


def refs(text, paper):
    """PYQ references in text. 'Paper II'/'Paper I' written next to a ref overrides the unit's paper."""
    out = []
    for m in PYQ_REF.finditer(text):
        pp = paper
        mp = re.search(r"Paper\s*(II|2|I|1)\b", m.group(0))
        if mp:
            pp = "II" if mp.group(1) in ("II", "2") else "I"
        out.append(pyq_key(pp, m.group(1), m.group(2), m.group(3)))
    return out


def extract(ed):
    """Return list of {kind, text, key?, cards?} used by this unit."""
    r = by_ed[ed]
    f = unit_file(r)
    if not f.exists():
        sys.exit(f"FAIL  content file missing: {f}")
    text = f.read_text().replace("\u2019", "'")
    secs = sections(text)
    items = []
    paper = paper_of(r)

    def listed(lines):
        for ln in lines:
            m = re.match(r"^\s*(?:\d+\.|[-*]|\([a-z]\))\s+(.{15,})", ln)
            if m:
                yield m.group(1).strip()

    if r["kind"] == "ch":
        for t in listed(secs.get("Check yourself", [])):
            items.append({"kind": "check", "text": t})
        for t in listed(secs.get("Recall from earlier chapters", [])):
            ids = re.findall(r"\b\d\d-\d\d\b", t)
            items.append({"kind": "recall", "text": re.sub(r"<[^>]+>", "", t), "cards": ids})
        for k in refs("\n".join(secs.get("Today's task", [])), paper):
            items.append({"kind": "task", "key": k})
        drill_sec = next((k for k in secs if k.startswith("Today's drill")), None)
        if drill_sec:
            for k in refs("\n".join(secs[drill_sec]), paper):
                items.append({"kind": "drill", "key": k})
            items.append({"kind": "drilltype", "text": drill_sec})
        bank = json.loads(BANK.read_text())
        old = json.loads(OLD.read_text())
        pool = [(p["p"], p["y"], p["q"], p["x"]) for p in bank] + \
               [(k, p["y"], p["q"], p["x"]) for k in ("I", "II") for p in old.get(k, [])]
        for mm in re.finditer(r'<div class="model"[^>]*>(.*?)</div>', text, re.S):
            q = re.search(r"\*\*Q\. (.+?)\*\*\s*\(((?:19|20)\d\d)", mm.group(1))
            if q:
                key, best = None, 0.9
                for pp, y, qq, x in pool:
                    if str(y) != q.group(2):
                        continue
                    sc = difflib.SequenceMatcher(a=norm(x), b=norm(q.group(1))).ratio()
                    # prefer the unit's own paper on a tie
                    if sc > best or (sc == best and pp == paper and key and not key.startswith(paper)):
                        key, best = pyq_key(pp, y, qq), sc
                if key is None:
                    print(f"WARN  model question not matched to a PYQ: {q.group(1)[:80]}")
                items.append({"kind": "model", "text": q.group(1), "key": key})
    else:
        # questions only: list items and table rows that end in '?' or carry a directive / marks,
        # under headings other than instructions
        skip = re.compile(r"(?i)instruction|how to use|before you start|scoring|answers?$")
        for head, lines in secs.items():
            if skip.search(head):
                continue
            for t in listed(lines):
                ids = re.findall(r"\b\d\d-\d\d\b", t)
                items.append({"kind": r["kind"], "text": re.sub(r"<[^>]+>", "", t), "cards": ids})
            for ln in lines:
                m = re.match(r"^\|\s*(?:\d+[a-z]?\.?)?\s*\|?\s*(.{25,}?)\s*\|", ln)
                if m and not set(m.group(1)) <= set("-: |"):
                    ids = re.findall(r"\b\d\d-\d\d\b", ln)
                    items.append({"kind": r["kind"], "text": re.sub(r"<[^>]+>", "", m.group(1)), "cards": ids})
        for k in refs(text, paper):
            items.append({"kind": "paper", "key": k})
    return items


def norm(s):
    return re.findall(r"[a-z0-9]+", s.lower())


def content(s):
    return [w for w in norm(s) if w not in STOP]


def similar(a, b):
    """Repeat test on content words. Short items (< 6 content words) only fail when the
    content-word sets are identical; longer ones when the sequence ratio is >= SIM."""
    ca, cb = content(a), content(b)
    if len(ca) < 6 or len(cb) < 6:
        return 1.0 if ca and set(ca) == set(cb) else 0.0
    return difflib.SequenceMatcher(a=ca, b=cb, autojunk=False).ratio()


def drill_heading_ok(heading, ed):
    x = drill(ed)
    if not x:
        return True
    n = (x[0] - 1) % len(DRILLS) + 1
    name = DRILLS[n - 1].split(":")[0]
    return f"type {n} of {len(DRILLS)}" in heading and name in heading


def check(ed):
    r = by_ed[ed]
    items = extract(ed)
    prior = [e for e in ledger if e.get("ed") < ed]
    fail = 0
    known = {c["id"] for lst in cards.values() for c in lst}
    for it in items:
        if it.get("key"):
            # a PYQ may be set as a task once and given a model once (a task's own model
            # belongs in the answers file); never the same role twice. Mock/full-mock papers
            # ('paper') must not reuse a PYQ already set in an earlier paper.
            same = [e for e in prior if e.get("key") == it["key"] and e["kind"] == it["kind"]
                    and it["kind"] in ("task", "model", "paper")]
            other = [e for e in prior if e.get("key") == it["key"] and e not in same]
            if same:
                print(f"FAIL  PYQ {it['key']} already used as {it['kind']} in ed {same[0]['ed']}"); fail = 1
            elif other:
                print(f"note  PYQ {it['key']} used before as {other[0]['kind']} (ed {other[0]['ed']})")
    texts = [it for it in items if it.get("text") and it["kind"] != "drilltype"]
    for i, it in enumerate(texts):
        for e in prior + texts[:i]:
            if not e.get("text") or e["kind"] == "drilltype":
                continue
            s = similar(it["text"], e["text"])
            if s >= SIM:
                where = f"ed {e['ed']}" if "ed" in e else "this unit"
                print(f"FAIL  {s:.2f} similar to {where} {e['kind']}: {it['text'][:90]} || {e['text'][:90]}"); fail = 1
                break
    if r["kind"] == "ch":
        mine = [it for it in items if it["kind"] == "drilltype"]
        if not mine:
            print("FAIL  no 'Today's drill' section"); fail = 1
        elif not drill_heading_ok(mine[0]["text"], ed):
            print(f"FAIL  drill heading '{mine[0]['text']}' is not today's type: {drill(ed)[1].split(':')[0]}"); fail = 1
        n_check = sum(1 for it in items if it["kind"] == "check")
        if n_check < 5:
            print(f"FAIL  only {n_check} 'Check yourself' items found (need >= 5; heading spelt exactly?)"); fail = 1
        if not any(it["kind"] == "task" for it in items):
            print("FAIL  no PYQ reference found under 'Today's task' (write refs as '2023 Q1(a)')"); fail = 1
        n_cards = len(cards.get(f"{r['ch']:02d}", []))
        if n_cards < 15:
            print(f"FAIL  chapter {r['ch']:02d} has {n_cards} cards in cards.json (need 15: ~10 fact, ~5 argument)"); fail = 1
    if r["kind"] in ("ch", "rev", "mt", "rv"):
        d, total = due(ed)
        want = {c["id"] for _, c, _, _ in d}
        got = {i for it in items if it.get("cards") for i in it["cards"]}
        if want - got:
            print(f"FAIL  due cards not tested: {sorted(want - got)}"); fail = 1
        if got - known:
            print(f"FAIL  card ids that do not exist in cards.json: {sorted(got - known)}"); fail = 1
        if (got & known) - want:
            print(f"WARN  cards tested but not due (they will count as a review): {sorted((got & known) - want)}")
        if total > len(d):
            print(f"WARN  {total - len(d)} due cards over this unit's cap; they roll to the next sweep")
    print(f"items: {len(items)}  RESULT: {'FAIL' if fail else 'PASS'}")
    return fail


def log(ed):
    global ledger, weak
    r = by_ed[ed]
    known = {c["id"] for lst in cards.values() for c in lst}
    ledger = [e for e in ledger if e.get("ed") != ed]  # re-logging an edition replaces its entries
    stamp = dt.date.today().isoformat()
    for it in extract(ed):
        if it.get("cards"):
            it["cards"] = [c for c in it["cards"] if c in known]
        it.update({"ed": ed, "ch": r.get("ch"), "date": r["date"], "logged": stamp})
        ledger.append(it)
        if it.get("cards"):
            weak = [w for w in weak if w not in it["cards"]]
    ledger.sort(key=lambda e: e["ed"])
    save(LEDGER, ledger, indent=1)
    save(WEAK, weak)
    print(f"logged ed {ed}: {sum(1 for e in ledger if e['ed'] == ed)} items; ledger total {len(ledger)}")


def main():
    cmd = sys.argv[1]
    if cmd == "due":
        ed = int(sys.argv[2]); d, total = due(ed)
        print(f"ed {ed} ({by_ed[ed]['kind']}): {len(d)} cards selected of {total} due")
        for when, c, n, why in d:
            print(f"[{c['id']}] review {n + 1} | format: {FORMATS[n % len(FORMATS)]} | {why}\n   Q: {c['q']}\n   A: {c['a']}")
    elif cmd == "drill":
        x = drill(int(sys.argv[2])); print(x if x else "no drill for this kind")
    elif cmd == "check":
        sys.exit(check(int(sys.argv[2])))
    elif cmd == "log":
        log(int(sys.argv[2]))
    elif cmd == "weak":
        known = {c["id"] for lst in cards.values() for c in lst}
        bad = [x for x in sys.argv[2:] if x not in known]
        if bad:
            sys.exit(f"unknown card ids: {bad}")
        w = sorted(set(weak) | set(sys.argv[2:])); save(WEAK, w); print("weak:", w)
    elif cmd == "status":
        for k, lst in sorted(cards.items()):
            print(k, len(lst), "cards; reviews:", [reviews(c["id"]) for c in lst])
        print("weak:", weak, "| ledger entries:", len(ledger))


if __name__ == "__main__":
    main()
