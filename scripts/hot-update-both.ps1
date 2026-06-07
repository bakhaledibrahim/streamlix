Write-Host "== Hot-update both frontend & backend ==" -ForegroundColor Cyan
Write-Host ""

& "$PSScriptRoot\hot-update-backend.ps1"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Backend update failed" -ForegroundColor Red
    exit 1
}

& "$PSScriptRoot\hot-update-frontend.ps1"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Frontend update failed" -ForegroundColor Red
    exit 1
}

Write-Host "== Both updated successfully ==" -ForegroundColor Cyan
