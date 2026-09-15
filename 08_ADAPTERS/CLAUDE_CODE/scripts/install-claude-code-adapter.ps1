param(
  [Parameter(Mandatory=$true)][string]$TargetProject,
  [switch]$Force
)
$ErrorActionPreference = "Stop"
$AdapterRoot = Split-Path -Parent $PSScriptRoot
$Source = Join-Path $AdapterRoot "generated"
$Dest = Join-Path $TargetProject ".claude\skills"
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
Get-ChildItem $Source -Directory | ForEach-Object {
  $target = Join-Path $Dest $_.Name
  if ((Test-Path $target) -and -not $Force) { throw "Skill already exists: $target. Re-run with -Force to replace adapters." }
  if (Test-Path $target) { Remove-Item -Recurse -Force $target }
  Copy-Item -Recurse -Force $_.FullName $target
}
Write-Host "Installed Claude Code adapters to $Dest"
