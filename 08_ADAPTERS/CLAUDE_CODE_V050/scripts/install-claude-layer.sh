#!/usr/bin/env bash
set -euo pipefail
TARGET="${1:?usage: install-claude-layer.sh <target-project> [--force]}"; FORCE="${2:-}"
[ -d "$TARGET" ] || { echo "Target project does not exist: $TARGET" >&2; exit 2; }
HERE="$(cd "$(dirname "$0")/.." && pwd)"; KIT="$(cd "$HERE/../.." && pwd)"
CLAUDE="$TARGET/.claude"; DEST="$CLAUDE/skills"; RUNTIME="$CLAUDE/aipdk"
mapfile -t FILES < <(find "$KIT/02_SKILLS" -type f -name SKILL.md | sort)
[ "${#FILES[@]}" -eq 41 ] || { echo "Expected 41 canonical skills; found ${#FILES[@]}" >&2; exit 3; }
mkdir -p "$CLAUDE"; STAGE="$(mktemp -d "$CLAUDE/.aipdk-stage-XXXXXX")"; trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$STAGE/skills" "$STAGE/aipdk"
for f in "${FILES[@]}"; do
  name="$(basename "$(dirname "$f")")"; family="$(basename "$(dirname "$(dirname "$f")")")"
  [ ! -e "$DEST/$name" ] || [ "$FORCE" = "--force" ] || { echo "Existing skill: $name (use --force)" >&2; exit 4; }
  mkdir -p "$STAGE/skills/$name"
  { printf '%s\n' '---' "name: $name" "description: AIPDK v0.5.0 $family skill. Use for $name; obey canonical gates, outputs, and routing." '---' '' '## Claude Layer Runtime' 'Resolve kit-relative references against `.claude/aipdk/`. For every RAG skill, read `.claude/aipdk/05_RULES/RAG-CROSS-SKILL-CONTRACT.md` before execution.' ''; cat "$f"; } > "$STAGE/skills/$name/SKILL.md"
done
[ ! -e "$RUNTIME" ] || [ "$FORCE" = "--force" ] || { echo "Existing AIPDK runtime (use --force)" >&2; exit 5; }
for d in 00_CORE 01_PERSONAS 03_WORKFLOWS 04_TEMPLATES 05_RULES; do cp -R "$KIT/$d" "$STAGE/aipdk/"; done
for f in README.md SKILL-MAP.md RAG-FAMILY-DEEP-AUDIT-v0.5.0.md SKILL-COVERAGE-v0.5.0.md RELEASE-MANIFEST-v0.5.0.md; do cp "$KIT/$f" "$STAGE/aipdk/"; done
printf '{"layer":"aipdk-claude-layer","version":"0.5.0","skills":41,"rag_contract":"05_RULES/RAG-CROSS-SKILL-CONTRACT.md"}\n' > "$STAGE/aipdk/LAYER-RECEIPT.json"
mkdir -p "$DEST"
if [ "$FORCE" = "--force" ]; then for f in "${FILES[@]}"; do rm -rf "$DEST/$(basename "$(dirname "$f")")"; done; rm -rf "$RUNTIME"; fi
for d in "$STAGE/skills"/*; do mv "$d" "$DEST/"; done; mv "$STAGE/aipdk" "$RUNTIME"
echo "Installed AIPDK Claude Layer v0.5.0: 41 skills -> $DEST"
