#!/usr/bin/env bash
set -euo pipefail
TARGET="${1:?usage: install-claude-code-adapter.sh <target-project> [--force]}"
FORCE="${2:-}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$HERE/generated"
DEST="$TARGET/.claude/skills"
mkdir -p "$DEST"
for d in "$SRC"/*; do
  [ -d "$d" ] || continue
  name="$(basename "$d")"
  if [ -e "$DEST/$name" ] && [ "$FORCE" != "--force" ]; then echo "Skill already exists: $DEST/$name (use --force)" >&2; exit 2; fi
  rm -rf "$DEST/$name"
  cp -R "$d" "$DEST/$name"
done
echo "Installed Claude Code adapters to $DEST"
