#!/usr/bin/env bash
# Copies two finished builds into unmarked checkouts for two reviewers, in random order.
# usage: blind.sh <base commit> <build 1 checkout> <build 2 checkout> <new folder>
# Prints which build is A and which is B. Keep that line from the reviewers.
set -euo pipefail
base=$(git rev-parse "$1"); out=$4
[ ! -e "$out" ] || { echo "$out already exists" >&2; exit 1; }
for build in "$2" "$3"; do
  [ -z "$(git -C "$build" status --porcelain)" ] || { echo "$build has uncommitted work" >&2; exit 1; }
  [ "$(git -C "$build" rev-parse HEAD)" != "$base" ] || { echo "$build has no commits after $1" >&2; exit 1; }
done
mapfile -t order < <(shuf -e "$2" "$3")
for reviewer in 1 2; do
  for i in 0 1; do
    label=$([ "$i" = 0 ] && echo A || echo B); dir="$out/reviewer-$reviewer/$label"
    git worktree add -q --detach "$dir" "$base"
    git -C "${order[$i]}" diff --binary "$base" HEAD | git -C "$dir" apply --index
    git -C "$dir" commit -q -m "chore(review): version $label"
  done
done
echo "A=${order[0]} B=${order[1]}"
