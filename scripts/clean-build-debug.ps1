# Run this script to debug Android build failure with CLEAN and NO DAEMON
# Usage: ./scripts/clean-build-debug.ps1

$ErrorActionPreference = "Continue"

Write-Host "Cleaning and Retrying Android Build..." -ForegroundColor Yellow

# 1. Set Env Vars
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

# 2. Check Java
java -version

# Log File Path
$logFile = Join-Path $PSScriptRoot "..\android\build_debug.log"
Write-Host "Logging output to: $logFile"

# 3. Determine Context and Run
if (Test-Path "gradlew.bat") {
    # We are in android folder
    ./gradlew.bat clean --no-daemon
    ./gradlew.bat assembleDebug --stacktrace --info --no-daemon *>&1 | Tee-Object -FilePath $logFile
} elseif (Test-Path "android\gradlew.bat") {
    # We are in root
    cd android
    ./gradlew.bat clean --no-daemon
    ./gradlew.bat assembleDebug --stacktrace --info --no-daemon *>&1 | Tee-Object -FilePath $logFile
} else {
    Write-Host "Error: Could not find 'gradlew.bat' or 'android' directory." -ForegroundColor Red
}
