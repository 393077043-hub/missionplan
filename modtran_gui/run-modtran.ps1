# 在 MODTRAN 工作目录下运行可执行文件（需已写入 tape5）
# 用法:
#   powershell -ExecutionPolicy Bypass -File run-modtran.ps1 -Exe "D:\Modtran\modtran5.2.1.exe" -WorkDir "D:\Modtran\Case01"
param(
    [Parameter(Mandatory = $true)]
    [string]$Exe,
    [Parameter(Mandatory = $true)]
    [string]$WorkDir
)

if (-not (Test-Path -LiteralPath $Exe)) {
    Write-Error "找不到可执行文件: $Exe"
    exit 1
}
if (-not (Test-Path -LiteralPath $WorkDir)) {
    Write-Error "找不到工作目录: $WorkDir"
    exit 1
}

$tape5 = Join-Path $WorkDir "tape5"
if (-not (Test-Path -LiteralPath $tape5)) {
    Write-Warning "工作目录中未找到 tape5: $tape5"
}

Push-Location -LiteralPath $WorkDir
try {
    Write-Host "工作目录: $(Get-Location)"
    Write-Host "启动: $Exe"
    & $Exe
    exit $LASTEXITCODE
}
finally {
    Pop-Location
}
