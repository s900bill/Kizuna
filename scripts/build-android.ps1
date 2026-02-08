# Run this script to build and install the Android app
# Usage: ./scripts/build-android.ps1

Write-Host "Setting up Android Build Environment..." -ForegroundColor Green

# 1. Set JAVA_HOME (Found in Android Studio)
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"

# 2. Set Android SDK Root
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = "$env:LOCALAPPDATA\Android\Sdk"

# 3. Update PATH (Java + Android SDK Tools + Platform Tools)
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\cmdline-tools\latest\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

# 4. Run Expo Android Build
Write-Host "Building and Running Android App..." -ForegroundColor Cyan
npx expo run:android
