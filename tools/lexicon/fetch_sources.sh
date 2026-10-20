#!/usr/bin/env bash
# Download the source files build_lexicon.py needs into a cache directory (default: .cache/lexicon).
set -euo pipefail

out="${1:-.cache/lexicon}"
mkdir -p "$out"
raw=https://raw.githubusercontent.com

curl -fsSL -o "$out/dcs_dictionary.csv" \
  "$raw/OliverHellwig/sanskrit/master/dcs/data/conllu/lookup/dictionary.csv"
for d in mw ap90 md; do
  curl -fsSL -o "$out/$d.txt" "$raw/sanskrit-lexicon/csl-orig/master/v02/$d/$d.txt"
done
echo "sources in $out"
