# Coder Buddy Startup Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Coder Buddy - Starting Application   " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Change to script directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& ".\.venv\Scripts\Activate.ps1"

Write-Host ""
Write-Host "Starting Backend Server..." -ForegroundColor Green
Write-Host "Server will run on http://localhost:5000" -ForegroundColor Green
Write-Host ""

# Start server in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '.\.venv\Scripts\Activate.ps1'; python server.py"

# Wait for server to start
Start-Sleep -Seconds 3

# Open frontend in browser
Write-Host "Opening Frontend in Browser..." -ForegroundColor Green
$frontendPath = Join-Path $scriptPath "frontend\index.html"
Start-Process $frontendPath

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Application Started Successfully!   " -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend: http://localhost:5000" -ForegroundColor White
Write-Host "Frontend: Opened in your browser" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in the server window to stop" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
