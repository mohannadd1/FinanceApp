# Test Backend Script
# This script tests if the backend is running and accessible

Write-Host "Testing backend connection..." -ForegroundColor Green

# Test if backend is running
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/test" -Method GET -TimeoutSec 5
    Write-Host "✅ Backend is running successfully!" -ForegroundColor Green
    Write-Host "Response: $response" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Backend test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting steps:" -ForegroundColor Yellow
    Write-Host "1. Check if backend is running: java -jar financial-backend/target/financial-backend-0.0.1-SNAPSHOT.jar" -ForegroundColor White
    Write-Host "2. Check if PostgreSQL is running on localhost:5433" -ForegroundColor White
    Write-Host "3. Check if database 'fapp' exists" -ForegroundColor White
    Write-Host "4. Check if user 'postgres' with password 'password' exists" -ForegroundColor White
}

# Test login endpoint
Write-Host ""
Write-Host "Testing login endpoint..." -ForegroundColor Yellow
try {
    $loginData = @{
        email = "ahmed@example.com"
        password = "password123"
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/signin" -Method POST -Body $loginData -ContentType "application/json" -TimeoutSec 10
    Write-Host "✅ Login test successful!" -ForegroundColor Green
    Write-Host "Token received: $($response.token.Substring(0, 20))..." -ForegroundColor Cyan
} catch {
    Write-Host "❌ Login test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "This might be normal if the database is not set up yet." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Test completed!" -ForegroundColor Green

