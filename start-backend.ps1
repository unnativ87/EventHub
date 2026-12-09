$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot\backend"
$credential = Get-Credential -UserName 'EVENTHUB' -Message 'Enter Oracle schema password'
$env:DB_PASSWORD = $credential.GetNetworkCredential().Password
if (-not $env:JWT_SECRET) {
    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
}
mvn spring-boot:run
