#!/bin/sh
# Rebuild /home/claude/book from GitHub on a fresh machine. Needs repo localmac10-ops/fable5 attached (add_repo, push access).
set -e
[ -f /home/claude/book/state.json ] && { echo "restore: book already present"; exit 0; }
git clone --depth 1 --branch psir-book https://github.com/localmac10-ops/fable5 /home/claude/fable5 2>/dev/null || true
mkdir -p /home/claude/book
(cd /home/claude/fable5 && tar cf - --exclude=.git .) | (cd /home/claude/book && tar xf -)
mkdir -p /home/claude/book/out
echo "restore: book restored from GitHub ($(git -C /home/claude/fable5 rev-parse --short HEAD))"
