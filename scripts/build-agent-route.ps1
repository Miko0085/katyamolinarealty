$ErrorActionPreference='Stop'
$root=(git -C $PSScriptRoot rev-parse --show-toplevel).Trim()
$sha=(git -C $root rev-parse HEAD).Trim()
if(git -C $root status --porcelain --untracked-files=no){throw 'Tracked files modified'}
$releaseRoot='D:\Katya Molina\PRODUCTION-DEPLOYMENT\releases'
$base=Join-Path $releaseRoot '2b4e06e720dd33954405f57f0ba99aac107aebbd\site'
$target=Join-Path $releaseRoot "$sha\site"
if(-not(Test-Path (Join-Path $base 'agent-hybrid.html'))){throw 'Accepted baseline missing'}
if(Test-Path $target){throw 'Target already exists'}
Push-Location $root
try {
 & node --test tests/agent-route.test.mjs tests/idx-query.test.mjs tests/idx-pagination.test.mjs
 if($LASTEXITCODE -ne 0){throw 'Tests failed'}
 New-Item -ItemType Directory -Force $target | Out-Null
 Get-ChildItem $base -Force | Copy-Item -Destination $target -Recurse -Force
 & node scripts/rename-agent-route.mjs $target
 if($LASTEXITCODE -ne 0){throw 'Agent route transform failed; do not deploy'}
 & node --check (Join-Path $target '_worker.js/index.js')
 if($LASTEXITCODE -ne 0){throw 'Worker syntax failed'}
 $before=@(Get-ChildItem $base -Recurse -File -Force)
 $after=@(Get-ChildItem $target -Recurse -File -Force)
 if($before.Count -ne $after.Count){throw 'File count changed'}
 foreach($f in $before){
  $rel=$f.FullName.Substring($base.Length+1)
  $next=Join-Path $target ($rel -replace 'agent-hybrid\.html$','katya-molina.html')
  if(-not(Test-Path $next -PathType Leaf)){throw "Missing $rel"}
  if($f.Extension -ne '.html' -and $rel -ne '_worker.js\index.js' -and (Get-FileHash $f.FullName).Hash -ne (Get-FileHash $next).Hash){throw "Unexpected changed file $rel"}
 }
 $manifest=[ordered]@{task='AGENT-URL-001';source_commit_sha=$sha;baseline_sha='2b4e06e720dd33954405f57f0ba99aac107aebbd';artifact_files=$after.Count;deployed=$false}
 [IO.File]::WriteAllText((Join-Path (Split-Path $target) 'release-manifest.json'),($manifest|ConvertTo-Json),[Text.UTF8Encoding]::new($false))
 Write-Host "Candidate ready: $target ($($after.Count) files)"
}finally{Pop-Location}
