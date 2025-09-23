Write-Host "=== Starting Financial App ===" -ForegroundColor Green
Write-Host ""

Write-Host "1. Starting Backend (Spring Boot)..." -ForegroundColor Yellow
Write-Host "   Starting on http://localhost:8080/api" -ForegroundColor Cyan

# Start backend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\financial-backend'; mvn spring-boot:run"

Write-Host "   ✓ Backend starting in new window" -ForegroundColor Green

Write-Host ""
Write-Host "2. Starting Frontend (React Native/Expo)..." -ForegroundColor Yellow
Write-Host "   Starting on http://localhost:19006" -ForegroundColor Cyan

# Wait a moment for backend to start
Start-Sleep -Seconds 3

# Start frontend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\FinancialApp'; npm start"

Write-Host "   ✓ Frontend starting in new window" -ForegroundColor Green

Write-Host ""
Write-Host "3. Application Information:" -ForegroundColor Yellow
Write-Host "   Backend API: http://localhost:8080/api" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:19006 (Expo Dev Tools)" -ForegroundColor Cyan
Write-Host "   Mobile App: Scan QR code with Expo Go app" -ForegroundColor Cyan
Write-Host "   Test User: test@example.com / password" -ForegroundColor Cyan

Write-Host ""
Write-Host "4. Testing Database Connection:" -ForegroundColor Yellow
Write-Host "   Run: .\test-database.ps1" -ForegroundColor Cyan

Write-Host ""
Write-Host "=== Applications Starting ===" -ForegroundColor Green
Write-Host "Check the new PowerShell windows for detailed logs" -ForegroundColor Yellow


