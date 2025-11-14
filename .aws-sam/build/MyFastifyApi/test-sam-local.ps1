# AWS SAM Local Testing Script
# Usage: .\test-sam-local.ps1

Write-Host "Starting AWS SAM local testing..." -ForegroundColor Green
Write-Host ""

# Step 1: Check Docker
Write-Host "Step 1: Checking Docker..." -ForegroundColor Yellow
$dockerCheck = docker ps 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Docker is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}
Write-Host "Docker is running" -ForegroundColor Green

# Step 2: Check SAM CLI
Write-Host ""
Write-Host "Step 2: Checking SAM CLI..." -ForegroundColor Yellow
$samCheck = sam --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: SAM CLI is not installed" -ForegroundColor Red
    exit 1
}
Write-Host "SAM CLI is installed: $samCheck" -ForegroundColor Green

# Step 3: Install dependencies
Write-Host ""
Write-Host "Step 3: Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Dependency installation failed" -ForegroundColor Red
    exit 1
}
Write-Host "Dependencies installed" -ForegroundColor Green

# Step 4: Generate Prisma Client
Write-Host ""
Write-Host "Step 4: Generating Prisma Client..." -ForegroundColor Yellow
npm run p:generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "Prisma Client generation failed" -ForegroundColor Red
    exit 1
}
Write-Host "Prisma Client generated" -ForegroundColor Green

# Step 5: Build TypeScript
Write-Host ""
Write-Host "Step 5: Building TypeScript..." -ForegroundColor Yellow
npm run build:sam
if ($LASTEXITCODE -ne 0) {
    Write-Host "TypeScript build failed" -ForegroundColor Red
    exit 1
}
Write-Host "TypeScript build completed" -ForegroundColor Green

# Step 6: Validate SAM template
Write-Host ""
Write-Host "Step 6: Validating SAM template..." -ForegroundColor Yellow
sam validate --lint
if ($LASTEXITCODE -ne 0) {
    Write-Host "SAM template validation failed" -ForegroundColor Red
    Write-Host "Note: If you see deprecation warnings, you can skip linting with: sam validate --skip-lint" -ForegroundColor Yellow
    exit 1
}
Write-Host "SAM template validation passed" -ForegroundColor Green

# Step 7: Copy dist files to root for sam build
Write-Host ""
Write-Host "Step 7: Copying compiled files..." -ForegroundColor Yellow
& powershell -ExecutionPolicy Bypass -File copy-dist-files.ps1
if ($LASTEXITCODE -ne 0) {
    Write-Host "File copy failed" -ForegroundColor Red
    exit 1
}

# Step 8: Build SAM application
Write-Host ""
Write-Host "Step 8: Building SAM application (this may take a few minutes)..." -ForegroundColor Yellow
sam build
if ($LASTEXITCODE -ne 0) {
    Write-Host "SAM build failed" -ForegroundColor Red
    exit 1
}
Write-Host "SAM build completed" -ForegroundColor Green

# Step 8.5: Copy files to SAM build directory (ensure they are included)
Write-Host ""
Write-Host "Step 8.5: Copying files to SAM build directory..." -ForegroundColor Yellow
& powershell -ExecutionPolicy Bypass -File copy-to-sam-build.ps1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to copy files to build directory" -ForegroundColor Red
    exit 1
}

# Step 9: Start local API
Write-Host ""
Write-Host "All preparations completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Starting local API Gateway emulator..." -ForegroundColor Cyan
Write-Host "API will run on http://localhost:3000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the service" -ForegroundColor Yellow
Write-Host ""
Write-Host "Test endpoints:" -ForegroundColor Cyan
Write-Host "  - http://localhost:3000/" -ForegroundColor White
Write-Host "  - http://localhost:3000/api/health" -ForegroundColor White
Write-Host "  - http://localhost:3000/api/test" -ForegroundColor White
Write-Host "  - http://localhost:3000/api/users" -ForegroundColor White
Write-Host ""

sam local start-api

