# Run this script to debug Android build failure
# Usage: ./scripts/debug-build.ps1

Write-Host "Debugging Android Build..." -ForegroundColor Yellow

# 1. Set Env Vars
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

# 2. Check Java
java -version

# 3. Run Gradle with Stacktrace
if (Test-Path "android") {
    cd android
    ./gradlew.bat assembleDebug --stacktrace
} else {
    Write-Host "Error: 'android' directory not found. Please run 'npx expo prebuild' first." -ForegroundColor Red
}
