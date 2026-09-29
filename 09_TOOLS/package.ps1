# Validates, then writes dist/AI-Product-Delivery-Kit-v<version>.zip and the standalone Claude layer ZIP.
[CmdletBinding()]
param([string]$KitRoot = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
& node (Join-Path $KitRoot '09_TOOLS/build.mjs') --check
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
& node (Join-Path $KitRoot '09_TOOLS/validate.mjs')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
$version = (Get-Content -Raw (Join-Path $KitRoot 'VERSION')).Trim()
$dist = Join-Path $KitRoot 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$stage = Join-Path ([IO.Path]::GetTempPath()) ('aipdk-pkg-' + [guid]::NewGuid().ToString('N'))
try {
  $kitStage = Join-Path $stage 'ai-product-delivery-kit'
  New-Item -ItemType Directory -Force -Path $kitStage | Out-Null
  Get-ChildItem -LiteralPath $KitRoot -Force | Where-Object { $_.Name -notin @('.git','dist') } | Copy-Item -Destination $kitStage -Recurse -Force
  $kitZip = Join-Path $dist "AI-Product-Delivery-Kit-v$version.zip"
  $layerZip = Join-Path $dist "AI-Product-Delivery-Kit-Claude-Layer-v$version.zip"
  foreach ($z in @($kitZip, $layerZip)) { if (Test-Path -LiteralPath $z) { Remove-Item -LiteralPath $z -Force } }
  Compress-Archive -LiteralPath $kitStage -DestinationPath $kitZip -CompressionLevel Optimal
  Compress-Archive -LiteralPath (Join-Path $KitRoot '08_ADAPTERS/CLAUDE_CODE_LAYER') -DestinationPath $layerZip -CompressionLevel Optimal
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  foreach ($z in @($kitZip, $layerZip)) {
    $archive = [IO.Compression.ZipFile]::OpenRead($z)
    try {
      $entries = @($archive.Entries | Where-Object { $_.Name })
      foreach ($entry in $entries) { $s = $entry.Open(); try { $b = New-Object byte[] 8192; while ($s.Read($b, 0, $b.Length) -gt 0) {} } finally { $s.Dispose() } }
      Write-Output "PASS: $([IO.Path]::GetFileName($z)) read/CRC integrity ($($entries.Count) files)"
    } finally { $archive.Dispose() }
  }
} finally { if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force } }
