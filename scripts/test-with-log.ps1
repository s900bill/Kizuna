# TDD Test Runner with Progress Logging
# Usage: ./scripts/test-with-log.ps1 [flow-name]
# Example: ./scripts/test-with-log.ps1 smoke
# If no flow specified, runs all tests

param(
    [string]$FlowName = "all"
)

# Setup paths
$LogFile = "android\test-progress.log"
$MaestroDir = ".maestro"

# Setup environment
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:PATH = "$env:JAVA_HOME\bin;$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:USERPROFILE\.maestro\maestro\bin;$env:PATH"

function Write-Log {
    param([string]$Message, [string]$Status = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Status] $Message"
    Write-Host $logEntry -ForegroundColor $(switch($Status) {
        "START" { "Cyan" }
        "PASS" { "Green" }
        "FAIL" { "Red" }
        "INFO" { "White" }
        default { "Gray" }
    })
    Add-Content -Path $LogFile -Value $logEntry -Encoding UTF8
}

# Clear previous log
"" | Set-Content $LogFile

Write-Log "========== TDD Test Runner Started ==========" "START"
Write-Log "Flow: $FlowName"

# Check emulator connection
Write-Log "Checking device connection..."
$devices = adb devices | Select-String "emulator"
if (-not $devices) {
    Write-Log "No emulator found! Please start Android Emulator first." "FAIL"
    exit 1
}
Write-Log "Device connected: $($devices -replace '\s+', ' ')" "PASS"

# Determine which flows to run
if ($FlowName -eq "all") {
    $flows = Get-ChildItem "$MaestroDir\flow-*.yaml" | Select-Object -ExpandProperty Name
} else {
    $flows = @("flow-$FlowName.yaml")
}

Write-Log "Tests to run: $($flows -join ', ')"

# Run each flow
$passed = 0
$failed = 0

foreach ($flow in $flows) {
    $flowPath = "$MaestroDir\$flow"
    if (-not (Test-Path $flowPath)) {
        Write-Log "Flow not found: $flow" "FAIL"
        $failed++
        continue
    }
    
    Write-Log "Running: $flow" "START"
    
    # Run maestro with timeout
    $result = maestro test $flowPath 2>&1
    $exitCode = $LASTEXITCODE
    
    if ($exitCode -eq 0) {
        Write-Log "PASSED: $flow" "PASS"
        $passed++
    } else {
        Write-Log "FAILED: $flow" "FAIL"
        # Log last few lines of error
        $errorLines = $result | Select-Object -Last 5
        foreach ($line in $errorLines) {
            Write-Log "  $line" "INFO"
        }
        $failed++
    }
}

# Summary
Write-Log "=========================================="
Write-Log "Results: $passed passed, $failed failed" $(if ($failed -gt 0) { "FAIL" } else { "PASS" })
Write-Log "Log saved to: $LogFile"

exit $failed
