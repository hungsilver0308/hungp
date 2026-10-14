$ErrorActionPreference = 'Stop'

$projectName = 'hungp'
$repoRoot = $PSScriptRoot

Push-Location $repoRoot
try {
    npx --yes wrangler pages deploy . --project-name $projectName
    if ($LASTEXITCODE -ne 0) {
        throw "Wrangler Pages deploy failed with exit code $LASTEXITCODE"
    }
}
finally {
    Pop-Location
}
