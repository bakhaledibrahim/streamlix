param(
    [string]$Container = "movie-backend",
    [string]$BackendDir = "$PSScriptRoot\..\backend"
)

Write-Host "=== Hot-update backend ===" -ForegroundColor Cyan

$JarName = "movie-streaming-backend-1.0.0.jar"
$JarPath = "$BackendDir\target\$JarName"

if (-not (Test-Path $JarPath)) {
    Write-Host "No JAR found at $JarPath" -ForegroundColor Yellow
    Write-Host "Building backend first..." -ForegroundColor Yellow

    $ErrorActionPreference = "Continue"
    Push-Location $BackendDir
    try {
        # Build with Maven (assumes Maven is available or you have a Docker build container)
        # Adjust this command to match your actual build setup
        if (Get-Command mvn -ErrorAction SilentlyContinue) {
            mvn package -DskipTests -o -T 4
        } else {
            Write-Host "Maven not found on host. Run your Docker Maven build first, then re-run this script." -ForegroundColor Yellow
            Write-Host "Example: docker run --rm --network host -v ${BackendDir}:/app -v ${env:USERPROFILE}\.m2:/root/.m2 maven:3.8-openjdk-17 mvn package -DskipTests -f /app" -ForegroundColor Gray
            exit 1
        }
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Backend build failed!" -ForegroundColor Red
            exit 1
        }
    } finally {
        Pop-Location
    }
}

Write-Host "Copying new JAR to $Container ..." -ForegroundColor Green
docker cp $JarPath "${Container}:/app/app.jar"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to copy JAR. Is $Container running?" -ForegroundColor Red
    exit 1
}

Write-Host "Restarting $Container ..." -ForegroundColor Green
docker restart $Container

Write-Host "Done! Backend updated in ~5 seconds (was 4+ min for full Docker build)" -ForegroundColor Green
