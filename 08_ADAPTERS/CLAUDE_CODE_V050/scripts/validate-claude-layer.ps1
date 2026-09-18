[CmdletBinding()]
param([string]$LayerRoot = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
$errors = [Collections.Generic.List[string]]::new()
$wrappers = @(Get-ChildItem -LiteralPath (Join-Path $LayerRoot 'generated') -Filter 'SKILL.md' -File -Recurse)
if ($wrappers.Count -ne 42) { $errors.Add("Expected 42 generated wrappers; found $($wrappers.Count).") }
$names = @()
foreach ($wrapper in $wrappers) {
  $text = Get-Content -Raw -LiteralPath $wrapper.FullName
  $name = Split-Path $wrapper.DirectoryName -Leaf
  $names += $name
  if (-not $text.StartsWith("---`nname: $name") -and -not $text.StartsWith("---`r`nname: $name")) { $errors.Add("Invalid frontmatter: $name") }
  $match = [regex]::Match($text, '`(02_SKILLS/[^`]+/SKILL\.md)`')
  if (-not $match.Success) { $errors.Add("Canonical target missing: $name") }
  else {
    $kitRoot = Split-Path (Split-Path $LayerRoot -Parent) -Parent
    if (-not (Test-Path -LiteralPath (Join-Path $kitRoot $match.Groups[1].Value))) { $errors.Add("Broken canonical target: $name") }
  }
}
if (($names | Sort-Object -Unique).Count -ne 42) { $errors.Add('Generated wrapper names are not unique.') }
$ragWrappers = @($wrappers | Where-Object { $_.FullName -match '\\generated\\(agentic-rag|chunking-strategy|citation-grounding|context-construction|document-ingestion|document-processing|embedding-selection|grounded-generation|hybrid-retrieval|indexing|metadata-design|query-rewriting|query-routing|rag-architecture|rag-evaluation|rag-observability|reranking|semantic-retrieval|vector-store-design)\\SKILL\.md$' })
if ($ragWrappers.Count -ne 19) { $errors.Add("Expected 19 RAG wrappers; found $($ragWrappers.Count).") }
foreach ($wrapper in $ragWrappers) { if (-not (Get-Content -Raw $wrapper.FullName).Contains('RAG-CROSS-SKILL-CONTRACT.md')) { $errors.Add("RAG contract missing in $($wrapper.Directory.Name)") } }
$pluginSkills = @(Get-ChildItem -LiteralPath (Join-Path $LayerRoot 'skills') -Filter 'SKILL.md' -File -Recurse)
if ($pluginSkills.Count -ne 42) { $errors.Add("Expected 42 self-contained plugin skills; found $($pluginSkills.Count).") }
$aipdkPluginSkill = Join-Path $LayerRoot 'skills/aipdk/SKILL.md'
$aipdkPluginReference = Join-Path $LayerRoot 'skills/aipdk/references/state-and-routing.md'
if (-not (Test-Path -LiteralPath $aipdkPluginSkill) -or -not (Test-Path -LiteralPath $aipdkPluginReference)) { $errors.Add('Claude /aipdk orchestrator or its routing reference is missing.') }
$kitRoot = Split-Path (Split-Path $LayerRoot -Parent) -Parent
foreach ($pluginSkill in $pluginSkills) {
  $name = Split-Path $pluginSkill.DirectoryName -Leaf
  $text = Get-Content -Raw -LiteralPath $pluginSkill.FullName
  $canonicalFile = Get-ChildItem -LiteralPath (Join-Path $kitRoot '02_SKILLS') -Filter 'SKILL.md' -File -Recurse | Where-Object { (Split-Path $_.DirectoryName -Leaf) -eq $name }
  if (-not $text.Contains('## Claude Layer Runtime')) { $errors.Add("Runtime prelude missing: $name") }
  if ($null -eq $canonicalFile -or -not $text.EndsWith((Get-Content -Raw -LiteralPath $canonicalFile.FullName))) { $errors.Add("Canonical snapshot mismatch: $name") }
}
if (-not (Test-Path -LiteralPath (Join-Path $LayerRoot 'runtime/05_RULES/RAG-CROSS-SKILL-CONTRACT.md'))) { $errors.Add('Plugin runtime RAG contract missing.') }
foreach ($file in @('.claude-plugin/plugin.json','README.md','ARCHITECTURE.md','scripts/install-claude-layer.ps1','scripts/install-claude-layer.sh')) { if (-not (Test-Path -LiteralPath (Join-Path $LayerRoot $file))) { $errors.Add("Missing layer artifact: $file") } }
$manifest = Get-Content -Raw -LiteralPath (Join-Path $LayerRoot '.claude-plugin/plugin.json') | ConvertFrom-Json
if ($manifest.version -ne '0.5.0' -or $manifest.name -ne 'ai-product-delivery-kit') { $errors.Add('Invalid Claude plugin manifest identity/version.') }
if ($errors.Count) { foreach ($item in $errors) { Write-Error $item }; exit 1 }
Write-Output 'PASS: Claude Layer v0.5.0 has 42 self-contained plugin skills, 42 wrappers, the /aipdk orchestrator, and 19 contract-aware RAG wrappers.'
Write-Output 'PASS: plugin metadata, canonical targets, documentation, and installers validated.'
