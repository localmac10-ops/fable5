#!/usr/bin/env python3
"""Per-edition progress, so a crashed run is finished instead of skipped.

  python3 state.py next [--due]      -> the edition this run must work on, and its missing steps
                                       (--due: a new edition only if its send time is within the hour)
  python3 state.py set <ed> <step> [key=value ...]   mark a step done (and store e.g. doc=<drive id>)
  python3 state.py show [<ed>]

Steps, in order: written audited checked built logged sent uploaded verified indexed scheduled
A row counts as done only when every step is marked. `next` returns the lowest edition that is
started-but-unfinished; if none, the lowest edition never started.
"""
import json, os, sys, datetime as dt
from pathlib import Path

BOOK = Path(__file__).resolve().parent
ST = BOOK / "state.json"
STEPS = ["written", "audited", "checked", "built", "logged", "sent", "uploaded", "verified", "indexed", "scheduled"]
rows = json.loads((BOOK / "schedule.json").read_text())["rows"]


def load():
    return json.loads(ST.read_text()) if ST.exists() else {}


def save(s):
    tmp = ST.with_suffix(".tmp"); tmp.write_text(json.dumps(s, indent=1)); os.replace(tmp, ST)


def missing(s, ed):
    done = s.get(str(ed), {})
    steps = [x for x in STEPS if x not in done]
    if rows_by[ed]["kind"] != "ch":
        steps = [x for x in steps if x != "audited"]
    return steps


rows_by = {r["ed"]: r for r in rows}
cmd = sys.argv[1] if len(sys.argv) > 1 else "next"
s = load()
if cmd == "set":
    ed, step = int(sys.argv[2]), sys.argv[3]
    assert step in STEPS, f"unknown step {step}"
    rec = s.setdefault(str(ed), {})
    rec[step] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    for kv in sys.argv[4:]:
        k, v = kv.split("=", 1); rec[k] = v
    save(s); print(ed, "->", step, "| still to do:", missing(s, ed))
elif cmd == "next":
    started = sorted(int(e) for e in s if missing(s, int(e)))
    if started:
        ed = started[0]
    else:
        todo = [r["ed"] for r in rows if str(r["ed"]) not in s]
        if not todo:
            print("ALL DONE"); sys.exit(0)
        ed = todo[0]
    r = rows_by[ed]
    if "--due" in sys.argv and not started:
        # a fresh edition starts only once its send time has come (runs may be ahead by up to one slot)
        due_at = dt.datetime.fromisoformat(r["send_later_at"].replace("Z", "+00:00"))
        if dt.datetime.now(dt.timezone.utc) < due_at - dt.timedelta(hours=1):
            print(json.dumps({"wait_until": r["send_later_at"], "next_ed": ed, "title": r["title"]})); sys.exit(0)
    print(json.dumps({"ed": ed, "kind": r["kind"], "ch": r.get("ch"), "title": r["title"], "date": r["date"],
                      "slot_ist": r.get("slot_ist"), "missing_steps": missing(s, ed),
                      "drive_doc": s.get(str(ed), {}).get("doc")}))
elif cmd == "show":
    eds = [sys.argv[2]] if len(sys.argv) > 2 else sorted(s, key=int)
    for e in eds:
        print(e, json.dumps(s.get(e, {})))
