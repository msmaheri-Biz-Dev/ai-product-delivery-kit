# Validates the Kit (all checks live in validate.mjs). Requires Node.js 18+.
[CmdletBinding()]
param([string]$KitRoot = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
& node (Join-Path $KitRoot '09_TOOLS/validate.mjs')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
