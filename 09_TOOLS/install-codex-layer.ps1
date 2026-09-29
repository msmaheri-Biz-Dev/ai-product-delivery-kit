# Installs the AI Product Delivery Kit into Codex (CODEX_HOME or %USERPROFILE%\.codex). Requires Node.js 18+.
[CmdletBinding()]
param([string]$TargetCodexHome,[switch]$Force)
$ErrorActionPreference = 'Stop'
$kitRoot = Split-Path $PSScriptRoot -Parent
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js 18+ is required (https://nodejs.org).' }
$nodeArgs = @((Join-Path $kitRoot '09_TOOLS/install.mjs'), 'codex')
if ($TargetCodexHome) { $nodeArgs += @('--home', $TargetCodexHome) }
if ($Force) { $nodeArgs += '--force' }
& node @nodeArgs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
