[CmdletBinding()]
param([switch]$Deploy)
$ErrorActionPreference = 'Stop'
$root = (git -C $PSScriptRoot rev-parse --show-toplevel).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Git repository required' }
function Run([string]$exe,[string[]]$argv) {
    & $exe @argv
    if ($LASTEXITCODE -ne 0) { throw "$exe failed (exit $LASTEXITCODE)" }
}
$commit = (git -C $root rev-parse HEAD).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Cannot resolve HEAD' }
$branch = (git -C $root branch --show-current).Trim()
if ($branch -ne 'feat/bridge-idx-html-poc') { throw 'Wrong branch for IDX preview' }
if (git -C $root status --porcelain --untracked-files=no) { throw 'Tracked files modified' }
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("molina-idx-preview-" + [guid]::NewGuid().ToString('N'))
$site = Join-Path $tmp 'site'
$utf8 = [System.Text.UTF8Encoding]::new($false)
function Copy-Tracked([string]$relative,[string]$destination) {
    Run git @('-C',$root,'ls-files','--error-unmatch',$relative) | Out-Null
    $dest = Join-Path $site $destination
    New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
    Copy-Item -LiteralPath (Join-Path $root $relative) -Destination $dest -Force
}
try {
    New-Item -ItemType Directory -Force $site | Out-Null
    foreach ($f in @('buy.html','rent.html','commercial.html','property-mls.html','real-estate.html','es/real-estate.html','ru/real-estate.html','sell.html','es/sell.html','ru/sell.html')) { Copy-Tracked $f $f }
    foreach ($f in @('site.css','molina-design-system.css','lead-forms.css','lead-luxury.css','property-catalog.css','rent-catalog.css','property-information.css','project-information.css','project-gallery.css','property-mls.css','campaign-landing.css','site.js','i18n.js','listings.js','catalog.js','idx-catalog.js','idx-hub.js','idx-hub.css','idx-pagination.mjs','idx-live-map.mjs','lead-forms.js','property-mls.js','project-gallery.js','content-locales.json','molina-group-original.svg','map-demo.svg','fonts/Outfit-VariableFont_wght.ttf','fonts/OFL.txt')) { Copy-Tracked "assets/$f" "assets/$f" }
    Copy-Tracked 'server/idx/preview-worker.mjs' '_worker.js/index.js'
    Copy-Tracked 'server/idx/bridge.mjs' '_worker.js/bridge.mjs'
    [IO.File]::WriteAllText((Join-Path $site '_routes.json'),'{"version":1,"include":["/*"],"exclude":[]}',$utf8)
    [IO.File]::WriteAllLines((Join-Path $site 'robots.txt'),[string[]]@('User-agent: *','Disallow: /'),$utf8)
    [IO.File]::WriteAllText((Join-Path $site 'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Molina IDX Preview</title><h1>IDX review</h1><p>Restricted development preview.</p><ul><li><a href="/real-estate">Real Estate EN</a></li><li><a href="/es/real-estate">ES</a></li><li><a href="/ru/real-estate">RU</a></li><li><a href="/buy?idx=live">Buy</a></li><li><a href="/rent?idx=live">Rent</a></li><li><a href="/commercial?idx=live">Commercial</a></li></ul></html>',$utf8)
    Push-Location $root
    try {
        Run node @('--test','tests/idx-query.test.mjs','tests/idx-pagination.test.mjs','tests/idx-release-stamp.test.mjs','tests/optimize-release.test.mjs')
        foreach ($f in @('assets/idx-hub.js','assets/idx-catalog.js','assets/site.js')) { Run node @('--check',$f) }
    } finally { Pop-Location }
    Push-Location $tmp
    try {
        Run npm.cmd @('install','--no-audit','--no-fund','--ignore-scripts','--no-save','--package-lock=false','jose@6.1.3','leaflet@1.9.4')
        $vendor = Join-Path $site 'assets/vendor/leaflet'
        New-Item -ItemType Directory -Force $vendor | Out-Null
        foreach ($f in @('leaflet.js','leaflet.css','images')) { Copy-Item -LiteralPath (Join-Path $tmp "node_modules/leaflet/dist/$f") -Destination $vendor -Recurse -Force }
        Copy-Item -LiteralPath (Join-Path $tmp 'node_modules/leaflet/LICENSE') -Destination $vendor
        Run node @((Join-Path $root 'scripts/optimize-release.mjs'),$site,(Join-Path $root 'data/media-registry.json'))
        Run node @((Join-Path $root 'scripts/stamp-idx-release.mjs'),$site,$commit)
        Write-Host "Preview files: $((Get-ChildItem $site -Recurse -File).Count)"
        if ($Deploy) {
            Run npx.cmd @('--yes','wrangler@4.171.0','pages','deploy','site','--project-name=molina-public','--branch=idx-review',"--commit-hash=$commit")
        } else { Write-Host 'Build validated. No deployment requested.' }
    } finally { Pop-Location }
} finally {
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
}
