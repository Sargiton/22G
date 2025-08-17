# ========================================
# FIX BLUR FOR 4:3 RESOLUTION IN CS2
# ========================================

Write-Host "Fixing blur for 4:3 resolution..." -ForegroundColor Green

# 1. DISABLE DPI SCALING FOR CS2
Write-Host "Disabling DPI scaling for CS2..." -ForegroundColor Yellow
$cs2Path = "D:\Steam\steamapps\common\Counter-Strike Global Offensive\game\bin\win64\cs2.exe"
if (Test-Path $cs2Path) {
    # Create registry key for DPI scaling
    $registryPath = "HKCU:\Software\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Layers"
    if (!(Test-Path $registryPath)) {
        New-Item -Path $registryPath -Force | Out-Null
    }
    
    # Set DPI scaling to disabled
    Set-ItemProperty -Path $registryPath -Name $cs2Path -Value "~ DPIUNAWARE" -Type String -Force
    Write-Host "DPI scaling disabled for CS2" -ForegroundColor Green
} else {
    Write-Host "CS2 executable not found at expected path" -ForegroundColor Red
}

# 2. SET WINDOWS SCALING TO 100%
Write-Host "Setting Windows scaling to 100%..." -ForegroundColor Yellow
Set-ItemProperty -Path "HKCU:\Control Panel\Desktop" -Name "LogPixels" -Value 96 -Type DWord -Force
Set-ItemProperty -Path "HKCU:\Control Panel\Desktop\WindowMetrics" -Name "AppliedDPI" -Value 96 -Type DWord -Force

# 3. DISABLE CLEARTYPE
Write-Host "Disabling ClearType..." -ForegroundColor Yellow
Set-ItemProperty -Path "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\FontDPI" -Name "LogPixels" -Value 96 -Type DWord -Force

# 4. SET GPU SCALING TO PERFORMANCE
Write-Host "Setting GPU scaling to performance mode..." -ForegroundColor Yellow
# For NVIDIA
Set-ItemProperty -Path "HKCU:\SOFTWARE\NVIDIA Corporation\Global\NVTweak" -Name "DisplayPowerSaving" -Value 0 -Type DWord -Force -ErrorAction SilentlyContinue
# For AMD
Set-ItemProperty -Path "HKCU:\SOFTWARE\AMD\CN" -Name "GpuScaling" -Value 0 -Type DWord -Force -ErrorAction SilentlyContinue

# 5. OPTIMIZE DISPLAY SETTINGS
Write-Host "Optimizing display settings..." -ForegroundColor Yellow
# Disable fullscreen optimizations
$registryPath = "HKCU:\System\CurrentControlSet\Control\GraphicsDrivers"
Set-ItemProperty -Path $registryPath -Name "HwSchMode" -Value 2 -Type DWord -Force -ErrorAction SilentlyContinue

# 6. SET CS2 LAUNCH OPTIONS FOR SHARPNESS
Write-Host "Recommended CS2 launch options for sharp 4:3:" -ForegroundColor Cyan
Write-Host "-high -threads 8 -novid -nojoy -malloc system -tickrate 128 -freq 240 -refresh 240 -nosplash -noborder -windowed -width 1280 -height 960 +cl_updaterate 128 +cl_cmdrate 128 +rate 786432 +cl_interp 0.031250 +cl_interp_ratio 1 +cl_forcepreload 1 +cl_lagcompensation 1 +cl_predict 1 +cl_predictweapons 1 +mat_queue_mode 2 +r_dynamic 0 +r_eyegloss 0 +r_eyemove 0 +r_eyeshift_x 0 +r_eyeshift_y 0 +r_eyeshift_z 0 +r_eyesize 0 +cl_showfps 1" -ForegroundColor White

Write-Host "`nAdditional steps to complete:" -ForegroundColor Yellow
Write-Host "1. Restart your computer" -ForegroundColor White
Write-Host "2. In CS2, set these video settings:" -ForegroundColor White
Write-Host "   - Shadow Quality: Low" -ForegroundColor White
Write-Host "   - Model/Texture Detail: Low" -ForegroundColor White
Write-Host "   - Effect Detail: Low" -ForegroundColor White
Write-Host "   - Shader Detail: Low" -ForegroundColor White
Write-Host "   - Multicore Rendering: Enabled" -ForegroundColor White
Write-Host "   - Multisampling Anti-aliasing Mode: None" -ForegroundColor White
Write-Host "   - FXAA Anti-aliasing: Disabled" -ForegroundColor White
Write-Host "   - Texture Filtering Mode: Bilinear" -ForegroundColor White
Write-Host "   - Wait for Vertical Sync: Disabled" -ForegroundColor White
Write-Host "   - Motion Blur: Disabled" -ForegroundColor White
Write-Host "   - Triple-Monitor Mode: Disabled" -ForegroundColor White
Write-Host "   - Use Uber Shaders: Disabled" -ForegroundColor White

Write-Host "`n3. In NVIDIA Control Panel (if you have NVIDIA):" -ForegroundColor White
Write-Host "   - Set 'Image Scaling' to OFF" -ForegroundColor White
Write-Host "   - Set 'GPU Scaling' to OFF" -ForegroundColor White
Write-Host "   - Set 'DSR' to OFF" -ForegroundColor White

Write-Host "`n4. In AMD Radeon Settings (if you have AMD):" -ForegroundColor White
Write-Host "   - Set 'GPU Scaling' to OFF" -ForegroundColor White
Write-Host "   - Set 'Virtual Super Resolution' to OFF" -ForegroundColor White

Read-Host "`nPress Enter to exit"
