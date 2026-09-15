[CmdletBinding()]
param(
  [string]$KitRoot = (Split-Path $PSScriptRoot -Parent),
  [string]$OutputZip = (Join-Path (Split-Path $KitRoot -Parent) 'AI-Product-Delivery-Kit-v0.5.0.zip')
)

$ErrorActionPreference = 'Stop'
& (Join-Path $PSScriptRoot 'validate-v0.5.0.ps1') -KitRoot $KitRoot
if (Test-Path -LiteralPath $OutputZip) { Remove-Item -LiteralPath $OutputZip -Force }
Compress-Archive -LiteralPath $KitRoot -DestinationPath $OutputZip -CompressionLevel Optimal

Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead($OutputZip)
try {
  $entries = @($archive.Entries | Where-Object { -not [string]::IsNullOrEmpty($_.Name) })
  if ($entries.Count -lt 265) { throw "ZIP incomplete: expected at least 265 files, found $($entries.Count)." }
  $duplicates = @($entries | Group-Object FullName | Where-Object Count -gt 1)
  if ($duplicates.Count) { throw "ZIP contains duplicate paths: $($duplicates.Name -join ', ')" }
  foreach ($entry in $entries) {
    $stream = $entry.Open()
    try { $buffer = New-Object byte[] 8192; while ($stream.Read($buffer, 0, $buffer.Length) -gt 0) {} } finally { $stream.Dispose() }
  }
  foreach ($required in @('README.md','RAG-CROSS-SKILL-CONTRACT.md','RAG-FAMILY-DEEP-AUDIT-v0.5.0.md','agentic-rag/SKILL.md','CLAUDE_CODE/README.md')) {
    if (-not ($entries.FullName -match [regex]::Escape($required))) { throw "ZIP missing required artifact: $required" }
  }
  Write-Output "PASS: ZIP CRC/read integrity and completeness ($($entries.Count) files): $OutputZip"
} finally { $archive.Dispose() }
