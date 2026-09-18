[CmdletBinding()]
param(
  [string]$LayerRoot = (Split-Path $PSScriptRoot -Parent),
  [string]$OutputZip = (Join-Path (Split-Path (Split-Path (Split-Path $LayerRoot -Parent) -Parent) -Parent) 'AI-Product-Delivery-Kit-Claude-Layer-v0.5.0.zip')
)
$ErrorActionPreference = 'Stop'
& (Join-Path $PSScriptRoot 'validate-claude-layer.ps1') -LayerRoot $LayerRoot
if (Test-Path -LiteralPath $OutputZip) { Remove-Item -LiteralPath $OutputZip -Force }
Compress-Archive -LiteralPath $LayerRoot -DestinationPath $OutputZip -CompressionLevel Optimal
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead($OutputZip)
try {
  $entries = @($archive.Entries | Where-Object { -not [string]::IsNullOrEmpty($_.Name) })
  if ($entries.Count -lt 128) { throw "Claude Layer ZIP incomplete: $($entries.Count) files." }
  foreach ($entry in $entries) { $stream=$entry.Open(); try {$buffer=New-Object byte[] 8192; while($stream.Read($buffer,0,$buffer.Length)-gt 0){}} finally {$stream.Dispose()} }
  Write-Output "PASS: Claude Layer ZIP read/CRC integrity ($($entries.Count) files): $OutputZip"
} finally { $archive.Dispose() }
