# ========================================
# WINDOWS OPTIMIZATION SCRIPT FOR CS2
# DONK-STYLE PERFORMANCE OPTIMIZATION
# ========================================

Write-Host "Starting Windows optimization for CS2..." -ForegroundColor Green

# Run as Administrator check
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Warning "Please run this script as Administrator!"
    Read-Host "Press Enter to exit"
    exit
}

# 1. DISABLE UNNECESSARY SERVICES
Write-Host "Disabling unnecessary services..." -ForegroundColor Yellow
$servicesToDisable = @(
    "DiagTrack",           # Connected User Experiences and Telemetry
    "dmwappushservice",    # WAP Push Message Routing Service
    "SysMain",             # Superfetch
    "WSearch",             # Windows Search
    "Themes",              # Themes
    "TabletInputService",  # Touch Keyboard and Handwriting
    "WbioSrvc",            # Windows Biometric Service
    "Spooler",             # Print Spooler
    "Fax",                 # Fax
    "WMPNetworkSvc",       # Windows Media Player Network Sharing
    "WerSvc",              # Windows Error Reporting
    "PcaSvc",              # Program Compatibility Assistant
    "Schedule",            # Task Scheduler
    "Themes",              # Themes
    "AudioSrv",            # Windows Audio
    "AudioEndpointBuilder" # Windows Audio Endpoint Builder
)

foreach ($service in $servicesToDisable) {
    try {
        Set-Service -Name $service -StartupType Disabled -ErrorAction SilentlyContinue
        Write-Host "Disabled service: $service" -ForegroundColor Green
    }
    catch {
        Write-Host "Could not disable service: $service" -ForegroundColor Red
    }
}

# 2. DISABLE UNNECESSARY FEATURES
Write-Host "Disabling unnecessary Windows features..." -ForegroundColor Yellow
$featuresToDisable = @(
    "Internet-Explorer-Optional-amd64",
    "WorkFolders-Client",
    "Printing-Foundation-Features",
    "Printing-Foundation-InternetPrinting-Client",
    "Printing-Foundation-LPDPrintService",
    "Printing-Foundation-LPRPortMonitor",
    "Printing-PrintToPDFServices-Features",
    "Printing-XPSServices-Package",
    "Windows-Defender-Default-Definitions",
    "Windows-Defender-GroupPolicy",
    "Windows-Defender-NetworkInspectionSystem",
    "Windows-Defender-UI",
    "Windows-Defender-WSC-Service"
)

foreach ($feature in $featuresToDisable) {
    try {
        Disable-WindowsOptionalFeature -FeatureName $feature -Online -NoRestart -ErrorAction SilentlyContinue
        Write-Host "Disabled feature: $feature" -ForegroundColor Green
    }
    catch {
        Write-Host "Could not disable feature: $feature" -ForegroundColor Red
    }
}

# 3. OPTIMIZE POWER SETTINGS
Write-Host "Optimizing power settings..." -ForegroundColor Yellow
powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c  # High Performance
powercfg /change monitor-timeout-ac 0
powercfg /change disk-timeout-ac 0
powercfg /change standby-timeout-ac 0
powercfg /change hibernate-timeout-ac 0

# 4. DISABLE VISUAL EFFECTS
Write-Host "Disabling visual effects..." -ForegroundColor Yellow
$visualEffects = @(
    "VisualFXSetting",
    "VisualFXSetting_Computer",
    "VisualFXSetting_ClearType",
    "VisualFXSetting_Desktop",
    "VisualFXSetting_DWM",
    "VisualFXSetting_Explorer",
    "VisualFXSetting_Fonts",
    "VisualFXSetting_Icon",
    "VisualFXSetting_Menu",
    "VisualFXSetting_Window"
)

foreach ($effect in $visualEffects) {
    try {
        Set-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects" -Name $effect -Value 2 -ErrorAction SilentlyContinue
    }
    catch {
        # Continue if registry key doesn't exist
    }
}

# 5. OPTIMIZE NETWORK SETTINGS
Write-Host "Optimizing network settings..." -ForegroundColor Yellow
# Disable Nagle's Algorithm
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters\Interfaces\*" -Name "TcpAckFrequency" -Value 1 -ErrorAction SilentlyContinue
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters\Interfaces\*" -Name "TCPNoDelay" -Value 1 -ErrorAction SilentlyContinue

# Optimize DNS
Set-DnsClientServerAddress -InterfaceIndex (Get-NetAdapter | Where-Object {$_.Status -eq "Up"}).InterfaceIndex -ServerAddresses ("8.8.8.8","8.8.4.4") -ErrorAction SilentlyContinue

# 6. DISABLE GAMING FEATURES
Write-Host "Disabling gaming features..." -ForegroundColor Yellow
# Disable Game Mode
Set-ItemProperty -Path "HKCU:\SOFTWARE\Microsoft\GameBar" -Name "AllowAutoGameMode" -Value 0 -ErrorAction SilentlyContinue
Set-ItemProperty -Path "HKCU:\SOFTWARE\Microsoft\GameBar" -Name "AutoGameModeEnabled" -Value 0 -ErrorAction SilentlyContinue

# Disable Game DVR
Set-ItemProperty -Path "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\GameDVR" -Name "AppCaptureEnabled" -Value 0 -ErrorAction SilentlyContinue
Set-ItemProperty -Path "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\GameDVR" -Name "GameDVR_Enabled" -Value 0 -ErrorAction SilentlyContinue

# 7. OPTIMIZE MEMORY SETTINGS
Write-Host "Optimizing memory settings..." -ForegroundColor Yellow
# Disable page file
$computersys = Get-WmiObject -Class Win32_ComputerSystem
$computersys.AutomaticManagedPagefile = $false
$computersys.Put()

# 8. DISABLE TELEMETRY
Write-Host "Disabling telemetry..." -ForegroundColor Yellow
Set-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Microsoft\Windows\DataCollection" -Name "AllowTelemetry" -Value 0 -ErrorAction SilentlyContinue
Set-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\DataCollection" -Name "AllowTelemetry" -Value 0 -ErrorAction SilentlyContinue

# 9. OPTIMIZE MOUSE SETTINGS
Write-Host "Optimizing mouse settings..." -ForegroundColor Yellow
# Disable mouse acceleration
Set-ItemProperty -Path "HKCU:\Control Panel\Mouse" -Name "MouseSpeed" -Value 0 -ErrorAction SilentlyContinue
Set-ItemProperty -Path "HKCU:\Control Panel\Mouse" -Name "MouseThreshold1" -Value 0 -ErrorAction SilentlyContinue
Set-ItemProperty -Path "HKCU:\Control Panel\Mouse" -Name "MouseThreshold2" -Value 0 -ErrorAction SilentlyContinue

# 10. DISABLE UPDATES DURING GAMING
Write-Host "Disabling Windows Update during gaming..." -ForegroundColor Yellow
Set-Service -Name "wuauserv" -StartupType Disabled -ErrorAction SilentlyContinue
Stop-Service -Name "wuauserv" -Force -ErrorAction SilentlyContinue

# 11. OPTIMIZE CPU SETTINGS
Write-Host "Optimizing CPU settings..." -ForegroundColor Yellow
# Set processor scheduling to programs
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\PriorityControl" -Name "Win32PrioritySeparation" -Value 38 -ErrorAction SilentlyContinue

# 12. DISABLE CORTANA
Write-Host "Disabling Cortana..." -ForegroundColor Yellow
Set-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Microsoft\Windows\Windows Search" -Name "AllowCortana" -Value 0 -ErrorAction SilentlyContinue

# 13. OPTIMIZE DISK SETTINGS
Write-Host "Optimizing disk settings..." -ForegroundColor Yellow
# Disable disk defragmentation
Disable-ScheduledTask -TaskName "Microsoft\Windows\Defrag\ScheduledDefrag" -ErrorAction SilentlyContinue

# 14. DISABLE INDEXING
Write-Host "Disabling indexing..." -ForegroundColor Yellow
Get-Service -Name "WSearch" | Stop-Service -Force -ErrorAction SilentlyContinue
Get-Service -Name "WSearch" | Set-Service -StartupType Disabled -ErrorAction SilentlyContinue

# 15. FINAL OPTIMIZATIONS
Write-Host "Applying final optimizations..." -ForegroundColor Yellow

# Clear temp files
Remove-Item -Path "$env:TEMP\*" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:LOCALAPPDATA\Temp\*" -Recurse -Force -ErrorAction SilentlyContinue

# Disable Windows Defender real-time protection (temporarily)
Set-MpPreference -DisableRealtimeMonitoring $true -ErrorAction SilentlyContinue

Write-Host "`nWindows optimization completed!" -ForegroundColor Green
Write-Host "Please restart your computer for all changes to take effect." -ForegroundColor Yellow
Write-Host "`nAdditional recommendations:" -ForegroundColor Cyan
Write-Host "1. Set CS2 process priority to High in Task Manager" -ForegroundColor White
Write-Host "2. Disable Windows Defender during gaming sessions" -ForegroundColor White
Write-Host "3. Close unnecessary background applications" -ForegroundColor White
Write-Host "4. Update your graphics drivers" -ForegroundColor White
Write-Host "5. Consider using ISLC (Intelligent Standby List Cleaner)" -ForegroundColor White

Read-Host "`nPress Enter to exit"
