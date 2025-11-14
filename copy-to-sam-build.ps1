# Copy files to SAM build directory (after sam build)
$buildDir = ".aws-sam\build\MyFastifyApi"
$errorOccurred = $false

if (-not (Test-Path $buildDir)) {
    Write-Host "ERROR: Build directory not found: $buildDir" -ForegroundColor Red
    Write-Host "Please run 'sam build' first" -ForegroundColor Yellow
    exit 1
}

# Copy main files
if (Test-Path "lambda.js") {
    try {
        Copy-Item -Path "lambda.js" -Destination "$buildDir\lambda.js" -Force
        Write-Host "Copied lambda.js to build directory" -ForegroundColor Green
    } catch {
        Write-Host "Failed to copy lambda.js: $_" -ForegroundColor Red
        $errorOccurred = $true
    }
} else {
    Write-Host "ERROR: lambda.js not found in root!" -ForegroundColor Red
    $errorOccurred = $true
}

if (Test-Path "app.js") {
    try {
        Copy-Item -Path "app.js" -Destination "$buildDir\app.js" -Force
        Write-Host "Copied app.js to build directory" -ForegroundColor Green
    } catch {
        Write-Host "Failed to copy app.js: $_" -ForegroundColor Red
        $errorOccurred = $true
    }
}

# Copy directories
$dirs = @('config', 'routes', 'services', 'utils', 'repositories')
foreach($d in $dirs) {
    if(Test-Path $d) {
        try {
            if (Test-Path "$buildDir\$d") {
                Remove-Item "$buildDir\$d" -Recurse -Force -ErrorAction SilentlyContinue
            }
            Copy-Item -Path $d -Destination "$buildDir\$d" -Recurse -Force
            Write-Host "Copied $d to build directory" -ForegroundColor Green
        } catch {
            Write-Host "Failed to copy $d : $_" -ForegroundColor Red
            $errorOccurred = $true
        }
    }
}

if ($errorOccurred) {
    Write-Host "Some files failed to copy. Please check the errors above." -ForegroundColor Red
    exit 1
} else {
    Write-Host "All files copied to build directory!" -ForegroundColor Green
}



