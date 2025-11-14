# Copy dist files to project root (before sam build)
# This ensures files are available when sam build copies the source
$targetDir = "."
$errorOccurred = $false

# Copy main files to root (sam build will copy them)
if (Test-Path "dist\lambda.js") {
    try {
        Copy-Item -Path "dist\lambda.js" -Destination "$targetDir\lambda.js" -Force
        Write-Host "Copied lambda.js to root" -ForegroundColor Green
    } catch {
        Write-Host "Failed to copy lambda.js: $_" -ForegroundColor Red
        $errorOccurred = $true
    }
} else {
    Write-Host "ERROR: dist\lambda.js not found!" -ForegroundColor Red
    $errorOccurred = $true
}

if (Test-Path "dist\app.js") {
    try {
        Copy-Item -Path "dist\app.js" -Destination "$targetDir\app.js" -Force
        Write-Host "Copied app.js to root" -ForegroundColor Green
    } catch {
        Write-Host "Failed to copy app.js: $_" -ForegroundColor Red
        $errorOccurred = $true
    }
} else {
    Write-Host "WARNING: dist\app.js not found" -ForegroundColor Yellow
}

# Copy directories to root
$dirs = @('config', 'routes', 'services', 'utils', 'repositories')
foreach($d in $dirs) {
    if(Test-Path "dist\$d") {
        try {
            if (Test-Path "$targetDir\$d") {
                Remove-Item "$targetDir\$d" -Recurse -Force -ErrorAction SilentlyContinue
            }
            Copy-Item -Path "dist\$d" -Destination "$targetDir\$d" -Recurse -Force
            Write-Host "Copied $d to root" -ForegroundColor Green
        } catch {
            Write-Host "Failed to copy $d : $_" -ForegroundColor Red
            $errorOccurred = $true
        }
    } else {
        Write-Host "WARNING: dist\$d not found" -ForegroundColor Yellow
    }
}

if ($errorOccurred) {
    Write-Host "Some files failed to copy. Please check the errors above." -ForegroundColor Red
    exit 1
} else {
    Write-Host "All files copied to root for sam build!" -ForegroundColor Green
}
