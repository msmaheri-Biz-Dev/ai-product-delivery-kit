#!/usr/bin/env bash
# Installs the AI Product Delivery Kit into a Claude Code project. Requires Node.js 18+.
set -euo pipefail
TARGET="${1:?usage: install-claude-layer.sh <target-project> [--force]}"
KIT="$(cd "$(dirname "$0")/../../.." && pwd)"
command -v node >/dev/null || { echo "Node.js 18+ is required (https://nodejs.org)" >&2; exit 2; }
exec node "$KIT/09_TOOLS/install.mjs" claude "$TARGET" ${2:+"$2"}
