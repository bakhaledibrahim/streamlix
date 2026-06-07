param(
    [string]$Container = "movie-frontend",
    [string]$FrontendDir = "$PSScriptRoot\..\frontend"
)

Write-Host "=== Hot-update frontend ===" -ForegroundColor Cyan

Write-Host "Copying public/ assets ..." -ForegroundColor Green
docker cp "$FrontendDir\public\." "${Container}:/app/public/"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to copy public assets (container may not have public/ yet)" -ForegroundColor Yellow
}

if (-not (Test-Path "$FrontendDir\.next\standalone")) {
    Write-Host "No .next\standalone found at $FrontendDir\.next\standalone" -ForegroundColor Yellow
    Write-Host "Building frontend first..." -ForegroundColor Yellow

    $ErrorActionPreference = "Continue"
    Push-Location $FrontendDir
    try {
        # Build with npm (assumes npm install was already done)
        npm run build
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Frontend build failed!" -ForegroundColor Red
            exit 1
        }
    } finally {
        Pop-Location
    }
}

Write-Host "Copying build artifacts to $Container ..." -ForegroundColor Green
docker cp "$FrontendDir\.next\standalone\." "${Container}:/app/"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to copy standalone artifacts" -ForegroundColor Red
    exit 1
}

docker cp "$FrontendDir\.next\static\." "${Container}:/app/.next/static/"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to copy static files" -ForegroundColor Red
    exit 1
}

Write-Host "Restarting $Container ..." -ForegroundColor Green
docker restart $Container

Write-Host "Done! Frontend updated in ~5 seconds (was 2+ min for full Docker build)" -ForegroundColor Green
