# Run this script to execute Maestro tests
# Usage: ./scripts/run-maestro.ps1

Write-Host "Setting up Maestro Environment..." -ForegroundColor Green

# 1. Set JAVA_HOME (Found in Android Studio)
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"

# 2. Update PATH for this session (Java + Android SDK + Maestro)
$env:PATH = "$env:JAVA_HOME\bin;$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:USERPROFILE\.maestro\maestro\bin;$env:PATH"

# 3. Check connections
$year = Get-Date -Format "yyyy"
Write-Host "Checking devices..."
adb devices

# 4. Run Maestro
Write-Host "Starting Maestro Test..." -ForegroundColor Cyan
maestro test .maestro/flow-ai-chat.yaml
