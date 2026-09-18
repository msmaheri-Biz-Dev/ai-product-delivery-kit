[CmdletBinding()]
param(
  [string]$TargetCodexHome,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$kitRoot = Split-Path $PSScriptRoot -Parent
if ([string]::IsNullOrWhiteSpace($TargetCodexHome)) {
  if (-not [string]::IsNullOrWhiteSpace($env:CODEX_HOME)) { $TargetCodexHome = $env:CODEX_HOME }
  elseif (-not [string]::IsNullOrWhiteSpace($env:USERPROFILE)) { $TargetCodexHome = Join-Path $env:USERPROFILE '.codex' }
  else { throw 'Cannot determine Codex home. Pass -TargetCodexHome explicitly.' }
}
$codexRoot = [IO.Path]::GetFullPath($TargetCodexHome)
$skillFiles = @(Get-ChildItem -LiteralPath (Join-Path $kitRoot '02_SKILLS') -Filter 'SKILL.md' -File -Recurse)
if ($skillFiles.Count -ne 42) { throw "Expected 42 canonical skills; found $($skillFiles.Count)." }
$names = @($skillFiles | ForEach-Object { Split-Path $_.DirectoryName -Leaf })
if (($names | Sort-Object -Unique).Count -ne 42) { throw 'Flattened skill names are not unique.' }

$skillsDest = Join-Path $codexRoot 'skills'
$runtimeDest = Join-Path $codexRoot 'aipdk/v0.5.0'
if (-not $Force) {
  $collisions = @($names | Where-Object { Test-Path -LiteralPath (Join-Path $skillsDest $_) })
  if ($collisions.Count -or (Test-Path -LiteralPath $runtimeDest)) { throw 'Existing AIPDK/Codex content detected. Re-run with -Force only to refresh this installation.' }
}

New-Item -ItemType Directory -Force -Path $codexRoot | Out-Null
$stage = Join-Path $codexRoot ('.aipdk-stage-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path (Join-Path $stage 'skills') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $stage 'runtime') | Out-Null
try {
  foreach ($file in $skillFiles) {
    $name = Split-Path $file.DirectoryName -Leaf
    $family = Split-Path (Split-Path $file.DirectoryName -Parent) -Leaf
    $destDir = Join-Path (Join-Path $stage 'skills') $name
    New-Item -ItemType Directory -Force -Path $destDir | Out-Null
    $frontmatter = "---`nname: $name`ndescription: AIPDK v0.5.0 $family skill. Use for $name; obey canonical gates, outputs, and routing.`n---`n`n## Codex Layer Runtime`nResolve kit-relative references against the configured Codex home under ``aipdk/v0.5.0/``. For RAG work, read ``aipdk/v0.5.0/05_RULES/RAG-CROSS-SKILL-CONTRACT.md`` before execution.`n`n"
    [IO.File]::WriteAllText((Join-Path $destDir 'SKILL.md'), ($frontmatter + (Get-Content -Raw -LiteralPath $file.FullName)), [Text.UTF8Encoding]::new($false))
    Get-ChildItem -LiteralPath $file.DirectoryName -Force | Where-Object Name -ne 'SKILL.md' | Copy-Item -Destination $destDir -Recurse -Force
  }
  foreach ($folder in @('00_CORE','01_PERSONAS','03_WORKFLOWS','04_TEMPLATES','05_RULES')) { Copy-Item -LiteralPath (Join-Path $kitRoot $folder) -Destination (Join-Path $stage 'runtime') -Recurse -Force }
  foreach ($file in @('README.md','SKILL-MAP.md','RAG-FAMILY-DEEP-AUDIT-v0.5.0.md','SKILL-COVERAGE-v0.5.0.md','RELEASE-MANIFEST-v0.5.0.md')) { Copy-Item -LiteralPath (Join-Path $kitRoot $file) -Destination (Join-Path $stage 'runtime') -Force }
  $receipt = [ordered]@{layer='aipdk-codex-layer';version='0.5.0';installed_at=(Get-Date).ToUniversalTime().ToString('o');skills=42;entrypoint='$aipdk';rag_contract='05_RULES/RAG-CROSS-SKILL-CONTRACT.md'}
  [IO.File]::WriteAllText((Join-Path $stage 'runtime/LAYER-RECEIPT.json'), ($receipt | ConvertTo-Json), [Text.UTF8Encoding]::new($false))

  if ($Force) {
    foreach ($name in $names) { $existing=Join-Path $skillsDest $name; if (Test-Path -LiteralPath $existing) { Remove-Item -LiteralPath $existing -Recurse -Force } }
    if (Test-Path -LiteralPath $runtimeDest) { Remove-Item -LiteralPath $runtimeDest -Recurse -Force }
  }
  New-Item -ItemType Directory -Force -Path $skillsDest | Out-Null
  New-Item -ItemType Directory -Force -Path (Split-Path $runtimeDest -Parent) | Out-Null
  Get-ChildItem -LiteralPath (Join-Path $stage 'skills') -Directory | ForEach-Object { Move-Item -LiteralPath $_.FullName -Destination $skillsDest }
  Move-Item -LiteralPath (Join-Path $stage 'runtime') -Destination $runtimeDest
  Write-Output "Installed AIPDK Codex Layer v0.5.0: 42 skills -> $skillsDest"
  Write-Output 'Restart Codex, open a project, then invoke $aipdk. The orchestrator selects all internal skills.'
} finally { if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force } }
