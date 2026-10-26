$ErrorActionPreference = 'Stop'

$projectName = 'hungp'
$repoRoot = $PSScriptRoot

Push-Location $repoRoot
try {
    node tools/prepare-pages-v318.cjs
    if ($LASTEXITCODE -ne 0) { throw 'Preparing production files failed' }
    npx --yes wrangler pages deploy .pages-dist --project-name $projectName
    if ($LASTEXITCODE -ne 0) {
        throw "Wrangler Pages deploy failed with exit code $LASTEXITCODE"
    }
}
finally {
    Pop-Location
}

