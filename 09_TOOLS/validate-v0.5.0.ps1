[CmdletBinding()]
param([string]$KitRoot = (Split-Path $PSScriptRoot -Parent))

$ErrorActionPreference = 'Stop'
$errors = [Collections.Generic.List[string]]::new()
$ragOrder = @('document-ingestion','document-processing','chunking-strategy','metadata-design','embedding-selection','vector-store-design','indexing','semantic-retrieval','hybrid-retrieval','query-rewriting','query-routing','reranking','context-construction','grounded-generation','citation-grounding','rag-evaluation','rag-observability','agentic-rag')
$allRag = @($ragOrder + 'rag-architecture')

$skillFiles = @(Get-ChildItem -LiteralPath (Join-Path $KitRoot '02_SKILLS') -Filter 'SKILL.md' -File -Recurse)
if ($skillFiles.Count -ne 42) { $errors.Add("Expected 42 canonical skills; found $($skillFiles.Count).") }
$orchestratorSkill = Join-Path $KitRoot '02_SKILLS/CORE/aipdk/SKILL.md'
$orchestratorReference = Join-Path $KitRoot '02_SKILLS/CORE/aipdk/references/state-and-routing.md'
if (-not (Test-Path -LiteralPath $orchestratorSkill) -or -not (Test-Path -LiteralPath $orchestratorReference)) { $errors.Add('AIPDK selector/state-manager skill or routing reference missing.') }
else {
  $orchestratorText = Get-Content -Raw -LiteralPath $orchestratorSkill
  foreach ($token in @('single entry point','.aipdk/','Select the smallest valid workflow','Internal skill selection','Continue through subsequent ready steps','Fatal Gate','HANDOFF.md')) { if (-not $orchestratorText.Contains($token)) { $errors.Add("AIPDK orchestrator missing behavior: $token") } }
}

$mandatory = @('## 1. Purpose','## 4. Required Inputs','## 7. Roles / Persona','## 9. Step-by-Step Execution Protocol','## 10. Decision Rules','## 12. Output Contract','## 14. Quality / Fatal Gates','## 15. Failure & Escalation Rules','## 17. Next-Skill Routing','## 18. Minimal Execution Example')
foreach ($skill in $allRag) {
  $path = Join-Path $KitRoot "02_SKILLS/RAG/$skill/SKILL.md"
  if (-not (Test-Path -LiteralPath $path)) { $errors.Add("Missing RAG skill: $skill"); continue }
  $text = Get-Content -Raw -LiteralPath $path
  foreach ($heading in $mandatory) { if (-not $text.Contains($heading)) { $errors.Add("$skill missing $heading") } }
  if ($skill -ne 'rag-architecture') {
    foreach ($token in @('## 19. Deep Audit Addendum','**Personas:**','**Mandatory schema:**','**Execution loop:**','**Metrics:**','**Failure modes:**','**Example:**','**Gates:**','**Route:**')) {
      if (-not $text.Contains($token)) { $errors.Add("$skill missing deep-audit token $token") }
    }
  }
}

$contractPath = Join-Path $KitRoot '05_RULES/RAG-CROSS-SKILL-CONTRACT.md'
if (-not (Test-Path -LiteralPath $contractPath)) { $errors.Add('Cross-Skill Contract missing.') }
else {
  $contract = Get-Content -Raw -LiteralPath $contractPath
  foreach ($token in @('source_ids','document_ids','chunk_ids','corpus_id','index_id','config_id','evaluation_dataset_id','locators','classification','license','parents','next_skill')) {
    if (-not $contract.Contains($token)) { $errors.Add("Contract missing token: $token") }
  }
  $route = $ragOrder -join ' -> '
  if (-not $contract.Contains($route)) { $errors.Add('Canonical end-to-end route mismatch.') }
}

$requiredReleaseFiles = @('README.md','RAG-FAMILY-DEEP-AUDIT-v0.5.0.md','SKILL-COVERAGE-v0.5.0.md','RELEASE-MANIFEST-v0.5.0.md','03_WORKFLOWS/knowledge-base-to-rag.md')
foreach ($item in $requiredReleaseFiles) { if (-not (Test-Path -LiteralPath (Join-Path $KitRoot $item))) { $errors.Add("Missing release file: $item") } }
$codexInstaller = Join-Path $KitRoot '09_TOOLS/install-codex-layer.ps1'
if (-not (Test-Path -LiteralPath $codexInstaller)) { $errors.Add('Codex Layer installer missing.') }
else {
  $installerText = Get-Content -Raw -LiteralPath $codexInstaller
  foreach ($token in @('TargetCodexHome','CODEX_HOME','Expected 42 canonical skills','entrypoint=','$aipdk','RAG-CROSS-SKILL-CONTRACT.md','-Force')) { if (-not $installerText.Contains($token)) { $errors.Add("Codex installer missing safety token: $token") } }
}
$releaseManifest = Get-Content -Raw -LiteralPath (Join-Path $KitRoot 'RELEASE-MANIFEST-v0.5.0.md')
if (-not $releaseManifest.Contains('Direct parent / release baseline: `AI-Product-Delivery-Kit-v0.4.3.zip`')) { $errors.Add('Release manifest direct parent must be v0.4.3.') }
if (-not $releaseManifest.Contains('Original audited source: `ai-product-delivery-kit-v0.4.2.zip`')) { $errors.Add('Release manifest must preserve v0.4.2 as historical source provenance.') }

$adapterRoot = Join-Path $KitRoot '08_ADAPTERS/CLAUDE_CODE'
$adapterFiles = @(Get-ChildItem -LiteralPath $adapterRoot -File -Recurse | Sort-Object FullName)
$lines = foreach ($file in $adapterFiles) {
  $relative = $file.FullName.Substring($adapterRoot.Length).TrimStart('\').Replace('\','/')
  $hash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
  "$hash $relative"
}
$bytes = [Text.Encoding]::UTF8.GetBytes(($lines -join "`n"))
$sha = [Security.Cryptography.SHA256]::Create()
try { $adapterTreeHash = [BitConverter]::ToString($sha.ComputeHash($bytes)).Replace('-','').ToLowerInvariant() } finally { $sha.Dispose() }
$expectedAdapterHash = '6d3438f978c2598d83a3a491356d943e85063af567ee9500b0fb9ea10108e649'
if ($adapterFiles.Count -ne 45) { $errors.Add("Claude Code adapter file count changed: $($adapterFiles.Count).") }
if ($adapterTreeHash -ne $expectedAdapterHash) { $errors.Add("Claude Code adapter changed: $adapterTreeHash") }

$claudeLayerValidator = Join-Path $KitRoot '08_ADAPTERS/CLAUDE_CODE_V050/scripts/validate-claude-layer.ps1'
if (-not (Test-Path -LiteralPath $claudeLayerValidator)) { $errors.Add('Claude Layer v0.5.0 validator missing.') }
else { & $claudeLayerValidator -LayerRoot (Join-Path $KitRoot '08_ADAPTERS/CLAUDE_CODE_V050') }

if ($errors.Count) { foreach ($item in $errors) { Write-Error $item }; exit 1 }
Write-Output "PASS: 42 skills present, including the AIPDK orchestrator; 19 RAG skills validated; 18 deep-audit addenda complete."
Write-Output "PASS: Cross-Skill Contract and canonical route validated."
Write-Output "PASS: Claude Code adapter frozen (45 files; tree SHA-256 $adapterTreeHash)."
Write-Output 'PASS: Claude Layer v0.5.0 is present and validated beside the frozen baseline.'
