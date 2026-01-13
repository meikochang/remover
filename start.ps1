# 快速啟動 NotebookLM 浮水印移除工具

Write-Host "🚀 啟動 NotebookLM 浮水印移除工具..." -ForegroundColor Cyan
Write-Host ""

# 檢查是否在正確的目錄
if (!(Test-Path "index.html")) {
    Write-Host "❌ 錯誤: 請在 notebooklm-remover 目錄中執行此腳本" -ForegroundColor Red
    exit 1
}

# 檢查 Python 是否可用
$pythonCmd = $null
if (Get-Command python -ErrorAction SilentlyContinue) {
    $pythonCmd = "python"
} elseif (Get-Command python3 -ErrorAction SilentlyContinue) {
    $pythonCmd = "python3"
}

# 檢查 Node.js 是否可用
$nodeAvailable = Get-Command node -ErrorAction SilentlyContinue

Write-Host "📦 檢查可用的伺服器..." -ForegroundColor Yellow
Write-Host ""

if ($pythonCmd) {
    Write-Host "✅ 找到 Python，將使用 Python HTTP 伺服器" -ForegroundColor Green
    Write-Host "🌐 正在啟動伺服器於 http://localhost:8000" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "按 Ctrl+C 停止伺服器" -ForegroundColor Yellow
    Write-Host ""
    
    # 開啟瀏覽器
    Start-Sleep -Seconds 1
    Start-Process "http://localhost:8000"
    
    # 啟動伺服器
    & $pythonCmd -m http.server 8000
    
} elseif ($nodeAvailable) {
    Write-Host "✅ 找到 Node.js，將使用 npx serve" -ForegroundColor Green
    Write-Host "🌐 正在啟動伺服器..." -ForegroundColor Cyan
    Write-Host ""
    Write-Host "按 Ctrl+C 停止伺服器" -ForegroundColor Yellow
    Write-Host ""
    
    # 啟動伺服器（serve 會自動開啟瀏覽器）
    npx -y serve -l 8000
    
} else {
    Write-Host "⚠️  未找到 Python 或 Node.js" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "您可以：" -ForegroundColor White
    Write-Host "1. 直接在瀏覽器中開啟 index.html" -ForegroundColor White
    Write-Host "2. 安裝 Python: https://www.python.org/downloads/" -ForegroundColor White
    Write-Host "3. 安裝 Node.js: https://nodejs.org/" -ForegroundColor White
    Write-Host ""
    
    # 嘗試直接開啟檔案
    $response = Read-Host "是否直接在瀏覽器中開啟 index.html? (Y/n)"
    if ($response -eq "" -or $response -eq "Y" -or $response -eq "y") {
        $indexPath = Join-Path $PWD "index.html"
        Start-Process $indexPath
        Write-Host "✅ 已在瀏覽器中開啟" -ForegroundColor Green
    }
}
