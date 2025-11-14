# Manual SAM local start with verbose logging
# This script will show detailed logs to help diagnose issues

Write-Host "Starting SAM local API with verbose logging..." -ForegroundColor Green
Write-Host ""

# Check if build exists
if (-not (Test-Path ".aws-sam\build")) {
    Write-Host "Build not found. Running sam build first..." -ForegroundColor Yellow
    sam build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Build failed!" -ForegroundColor Red
        exit 1
    }
}

Write-Host "Starting SAM local API Gateway..." -ForegroundColor Cyan
Write-Host "API will be available at: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""
Write-Host "Waiting for service to start..." -ForegroundColor Yellow
Write-Host ""

# Start with debug logging
sam local start-api --debug --log-file sam-local.log



