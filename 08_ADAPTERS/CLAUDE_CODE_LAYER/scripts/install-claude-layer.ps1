# Installs the AI Product Delivery Kit into a Claude Code project. Requires Node.js 18+.
[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$TargetProject,[switch]$Force)
$ErrorActionPreference = 'Stop'
$kitRoot = Split-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) -Parent
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js 18+ is required (https://nodejs.org).' }
$nodeArgs = @((Join-Path $kitRoot '09_TOOLS/install.mjs'), 'claude', $TargetProject)
if ($Force) { $nodeArgs += '--force' }
& node @nodeArgs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
