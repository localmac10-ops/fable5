#!/usr/bin/env python3
"""Write one JSON file with every text file of the book (state, data, scripts, chapters) for a Drive backup.
Usage: python3 make_backup.py  ->  out/PSIR_state_backup.json (prints path and size). Fonts are not included
chapters, data/ and schedule.json are not included either: they live on GitHub (branch psir-book) and the chapters are also Drive Docs. Restore: python3 make_backup.py --restore <file>"""
import json, sys, os
from pathlib import Path
BOOK = Path(__file__).resolve().parent
SKIP = {"out", "backup", "fonts", "__pycache__", "chapters", "data", "tools"}
BIG = {"schedule.json"}   # kept on GitHub only (chapters are also in the Drive Docs)
if len(sys.argv) > 2 and sys.argv[1] == "--restore":
    d = json.loads(Path(sys.argv[2]).read_text())
    for rel, txt in d["files"].items():
        f = BOOK / rel; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt)
    print("restored", len(d["files"]), "files"); sys.exit(0)
files = {}
for f in sorted(BOOK.rglob("*")):
    rel = f.relative_to(BOOK)
    if f.is_file() and rel.parts[0] not in SKIP and str(rel) not in BIG and f.suffix in {".json", ".py", ".md", ".css", ".sh", ".txt"}:
        files[str(rel)] = f.read_text()
out = BOOK / "out" / "PSIR_state_backup.json"; out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({"made": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(timespec="seconds"), "files": files}, ensure_ascii=False))
print(out, out.stat().st_size, "bytes,", len(files), "files")
