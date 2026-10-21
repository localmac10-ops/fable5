#!/bin/sh
# Run at the start of every scheduled run. Installs what a fresh container lacks; fails loudly otherwise.
cd "$(dirname "$0")"
python3 -c "import weasyprint, markdown" 2>/dev/null || pip install --break-system-packages -q -r requirements.txt
python3 -c "import weasyprint, markdown" || { echo "PREFLIGHT FAIL: weasyprint/markdown"; exit 1; }
for f in data/pyq.json data/pyq_2008_2012.json schedule.json cards.json syllabus.json beyond.json ledger.json; do
  [ -s "$f" ] || { echo "PREFLIGHT FAIL: $f missing (restore from the Drive backup 'PSIR_state_backup')"; exit 1; }
  python3 -c "import json,sys; json.load(open('$f'))" || { echo "PREFLIGHT FAIL: $f is not valid JSON (restore from backup/)"; exit 1; }
done
ls fonts/*.ttf >/dev/null 2>&1 || ls fonts/* >/dev/null 2>&1 || { echo "PREFLIGHT FAIL: fonts/ empty"; exit 1; }
fc-list | grep -qi "Inter" || echo "PREFLIGHT WARN: Inter font not installed; headings fall back to sans-serif"
echo "PREFLIGHT OK"
