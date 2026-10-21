#!/bin/sh
# Push the book's state to GitHub (private repo localmac10-ops/fable5, branch psir-book).
# Usage: sh git_sync.sh "<commit message>"     Run at the end of every run (and after any fix).
set -e
BOOK=/home/claude/book
REPO=/home/claude/fable5
if [ ! -d "$REPO/.git" ]; then
  git clone --depth 1 --branch psir-book https://github.com/localmac10-ops/fable5 "$REPO"
fi
cd "$REPO"
git checkout -q psir-book
git pull -q --rebase origin psir-book || true
# mirror the book (minus build output and local backups) into the repo
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
(cd "$BOOK" && tar cf - --exclude=./out --exclude=./backup --exclude='*.tmp' --exclude='*.part' --exclude=__pycache__ .) | tar xf -
printf 'out/\nbackup/\n*.tmp\n*.part\n__pycache__/\n' > .gitignore
git add -A
if git diff --cached --quiet; then echo "git_sync: nothing to commit"; exit 0; fi
git -c user.name="PSIR book runner" -c user.email="270746292+localmac10-ops@users.noreply.github.com" \
    commit -qm "${1:-PSIR book update}"
git push -q origin psir-book
echo "git_sync: pushed $(git rev-parse --short HEAD)"
