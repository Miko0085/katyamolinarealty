[CmdletBinding()]
param([Parameter(Mandatory=$true)][ValidatePattern('^[0-9a-f]{40}$')][string]$BaselineSha,[switch]$Deploy,[switch]$UseVariants)
$ErrorActionPreference='Stop'
$root=(git -C $PSScriptRoot rev-parse --show-toplevel).Trim()
if($LASTEXITCODE -ne 0){throw 'Git required'}
$sha=(git -C $root rev-parse HEAD).Trim()
if($LASTEXITCODE -ne 0){throw 'Cannot resolve HEAD'}
if(git -C $root status --porcelain --untracked-files=no){throw 'Tracked files modified'}
$releaseRoot='D:\Katya Molina\PRODUCTION-DEPLOYMENT\releases'
$base=Join-Path $releaseRoot "$BaselineSha\site"
$target=Join-Path $releaseRoot "$sha\site"
foreach($f in @('index.html','es/index.html','ru/index.html','real-estate.html','es/real-estate.html','ru/real-estate.html','property-mls.html','assets/idx-hub.js','assets/property-mls.js','_worker.js/index.js','_worker.js/bridge.mjs','_headers')){
 if(-not(Test-Path (Join-Path $base $f) -PathType Leaf)){throw "Missing baseline file: $f"}
}
if((Get-ChildItem $base -Recurse -File -Filter '*.html').Count -lt 600){throw 'Not a full production baseline'}
if(Test-Path $target){throw 'Target already exists; choose a fresh release revision'}
if(-not(Select-String -Quiet -SimpleMatch 'About the property' (Join-Path $base 'property-mls.html'))){throw 'Baseline does not include accepted IDX details'}
if(Select-String -Quiet -SimpleMatch 'id="idx-hub-search"' (Join-Path $base 'real-estate.html')){throw 'Baseline still has hub search'}
Push-Location $root
try {
 & node --test tests/idx-query.test.mjs tests/idx-pagination.test.mjs tests/idx-release-stamp.test.mjs tests/optimize-release.test.mjs
 if($LASTEXITCODE -ne 0){throw 'Tests failed'}
 New-Item -ItemType Directory -Force $target | Out-Null
 Get-ChildItem $base -Force | Copy-Item -Destination $target -Recurse -Force
 $optArgs=@('scripts/optimize-release.mjs',$target,(Join-Path $root 'data/media-registry.json'),'--production')
 if($UseVariants){
  $vr=Join-Path $root 'artifacts/perf-variants/registry.json'
  $proof=Join-Path $root 'artifacts/perf-variants/public-verification.json'
  if(-not(Test-Path $vr) -or -not(Test-Path $proof)){throw 'Verified variants required'}
  $v=Get-Content $vr -Raw | ConvertFrom-Json
  $p=Get-Content $proof -Raw | ConvertFrom-Json
  if(-not $p.pass -or @($v.objects | Where-Object uploadStatus -ne 'VERIFIED').Count){throw 'Incomplete verification'}
  $optArgs+= "--variants=$vr"
 }
 & node @optArgs
 if($LASTEXITCODE -ne 0){throw "Optimization failed; do not deploy"}
 & node scripts/stamp-idx-release.mjs $target $sha
 if($LASTEXITCODE -ne 0){throw 'Stamp failed; do not deploy'}
 $baselineFiles=@(Get-ChildItem $base -Recurse -File -Force)
 $candidateFiles=@(Get-ChildItem $target -Recurse -File -Force)
 if($baselineFiles.Count -ne $candidateFiles.Count){throw 'File count changed'}
 foreach($f in $baselineFiles){
  $relative=$f.FullName.Substring($base.Length+1)
  $next=Join-Path $target $relative
  if(-not(Test-Path $next -PathType Leaf)){throw "Missing file $relative"}
  if($f.Extension -ne '.html' -and $relative -ne '_headers' -and (Get-FileHash $f.FullName).Hash -ne (Get-FileHash $next).Hash){throw "Unexpected changed file $relative"}
 }
 $manifest=[ordered]@{task='IDX-PRODUCTION-HOTFIX-001';source_commit_sha=$sha;baseline_sha=$BaselineSha;artifact_files=$candidateFiles.Count;changes='SEO foundation, image dimensions, HTML cache versions and header navigation; assets revalidation';deployed=$false}
 $manifestPath=Join-Path (Split-Path $target) 'release-manifest.json'
 [IO.File]::WriteAllText($manifestPath,($manifest|ConvertTo-Json),[Text.UTF8Encoding]::new($false))
 Write-Host "Candidate ready: $target ($($candidateFiles.Count) files)"
 if($Deploy){
  & npx.cmd --yes wrangler@4.171.0 pages deployment list --project-name=molina-public --environment=production
  if($LASTEXITCODE -ne 0){throw 'Cannot list rollback deployments'}
  & npx.cmd --yes wrangler@4.171.0 pages deploy $target --project-name=molina-public --branch=main "--commit-hash=$sha" '--commit-message=IDX-PRODUCTION-HOTFIX-001'
  if($LASTEXITCODE -ne 0){throw 'Deployment failed'}
  $manifest.deployed=$true
  [IO.File]::WriteAllText($manifestPath,($manifest|ConvertTo-Json),[Text.UTF8Encoding]::new($false))
 }else{Write-Host 'No deployment requested.'}
}finally{Pop-Location}
