"""Stream every chapter of the Digital Corpus of Sanskrit (DCS) and count lemma frequencies.

Source: https://github.com/OliverHellwig/sanskrit (dcs/data/conllu). Files are read
over raw.githubusercontent.com and never stored; only counts are written.

Output (TSV, sorted by frequency):
    lemma_id  lemma  upos  freq  n_texts

Usage:
    python tools/lexicon/fetch_dcs_counts.py data/lexicon/sources/dcs_lemma_counts.tsv
"""

import collections
import concurrent.futures
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://raw.githubusercontent.com/OliverHellwig/sanskrit/master/dcs/data/conllu"
WORKERS = 32


def fetch(url, retries=4):
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(url, timeout=120) as r:
                return r.read().decode("utf-8")
        except Exception as e:
            if attempt == retries - 1 or getattr(e, "code", None) == 404:
                raise
            time.sleep(2 ** (attempt + 1))


def chapter_paths():
    xml = fetch(f"{BASE}/lookup/chapter-info.xml")
    paths = re.findall(r"<path>([^<]+)</path>", xml)
    text_ids = re.findall(r"<textId>(\d+)</textId>", xml)
    assert len(paths) == len(text_ids)
    return list(zip(paths, text_ids))


def count_chapter(path):
    """Return {lemma_id: (lemma, upos, count)} for one chapter."""
    counts = {}
    text = fetch(f"{BASE}/files/{urllib.parse.quote(path)}")
    for line in text.splitlines():
        if not line or line[0] == "#":
            continue
        cols = line.split("\t")
        if len(cols) < 10 or "-" in cols[0]:  # skip multi-word (sandhi) rows
            continue
        m = re.search(r"LemmaId=(\d+)", cols[9])
        if not m:
            continue
        lid = int(m.group(1))
        lemma, upos, n = counts.get(lid, (cols[2], cols[3], 0))
        counts[lid] = (lemma, upos, n + 1)
    return counts


def main(out_path):
    chapters = chapter_paths()
    print(f"{len(chapters)} chapters", file=sys.stderr)
    freq = collections.Counter()
    texts = collections.defaultdict(set)
    info = {}
    failed = []
    missing = []
    with concurrent.futures.ThreadPoolExecutor(WORKERS) as pool:
        futures = {pool.submit(count_chapter, p): (p, t) for p, t in chapters}
        for i, fut in enumerate(concurrent.futures.as_completed(futures), 1):
            path, text_id = futures[fut]
            try:
                for lid, (lemma, upos, n) in fut.result().items():
                    freq[lid] += n
                    texts[lid].add(text_id)
                    info.setdefault(lid, (lemma, upos))
            except urllib.error.HTTPError as e:
                if e.code != 404:
                    failed.append((path, repr(e)))
                else:  # listed in chapter-info.xml but absent upstream
                    missing.append(path)
            except Exception as e:
                failed.append((path, repr(e)))
            if i % 1000 == 0:
                print(f"{i}/{len(chapters)} chapters, {sum(freq.values())} tokens", file=sys.stderr)
    if failed:
        for p, e in failed:
            print(f"FAILED {p}: {e}", file=sys.stderr)
        sys.exit(f"{len(failed)} chapters failed; counts not written")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("lemma_id\tlemma\tupos\tfreq\tn_texts\n")
        for lid, n in freq.most_common():
            lemma, upos = info[lid]
            f.write(f"{lid}\t{lemma}\t{upos}\t{n}\t{len(texts[lid])}\n")
    for p in missing:
        print(f"MISSING upstream (skipped): {p}", file=sys.stderr)
    print(f"done: {len(freq)} lemmas, {sum(freq.values())} tokens, "
          f"{len(chapters) - len(missing)}/{len(chapters)} chapters", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
