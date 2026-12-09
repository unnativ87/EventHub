$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot\frontend"
npm.cmd install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd run dev
