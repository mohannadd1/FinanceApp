# Database and Application Test Script
Write-Host "=== Financial App Database & Application Test ===" -ForegroundColor Green
Write-Host ""

# Get database connection details
$host = Read-Host "Enter PostgreSQL host (default: localhost)"
if ([string]::IsNullOrWhiteSpace($host)) { $host = "localhost" }

$port = Read-Host "Enter PostgreSQL port (default: 5433)"
if ([string]::IsNullOrWhiteSpace($port)) { $port = "5433" }

$username = Read-Host "Enter PostgreSQL username (default: postgres)"
if ([string]::IsNullOrWhiteSpace($username)) { $username = "postgres" }

$password = Read-Host "Enter PostgreSQL password" -AsSecureString
$plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))

$database = Read-Host "Enter database name (default: fapp)"
if ([string]::IsNullOrWhiteSpace($database)) { $database = "fapp" }

$env:PGPASSWORD = $plainPassword

Write-Host ""
Write-Host "1. Checking Database Tables..." -ForegroundColor Yellow

# List all tables
Write-Host "   Tables in database '$database':" -ForegroundColor Cyan
$tables = psql -U $username -h $host -p $port -d $database -c "\dt" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   $tables" -ForegroundColor Green
} else {
    Write-Host "   ✗ Failed to list tables: $tables" -ForegroundColor Red
}

Write-Host ""
Write-Host "2. Checking Table Data..." -ForegroundColor Yellow

# Check users table
Write-Host "   Users:" -ForegroundColor Cyan
$users = psql -U $username -h $host -p $port -d $database -c "SELECT id, email, username, role FROM users;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   $users" -ForegroundColor Green
} else {
    Write-Host "   ✗ Failed to query users: $users" -ForegroundColor Red
}

# Check accounts table
Write-Host "   Accounts:" -ForegroundColor Cyan
$accounts = psql -U $username -h $host -p $port -d $database -c "SELECT id, name, type, balance FROM accounts;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   $accounts" -ForegroundColor Green
} else {
    Write-Host "   ✗ Failed to query accounts: $accounts" -ForegroundColor Red
}

# Check transactions table
Write-Host "   Transactions:" -ForegroundColor Cyan
$transactions = psql -U $username -h $host -p $port -d $database -c "SELECT id, txn_type, category, amount, description FROM transactions LIMIT 5;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   $transactions" -ForegroundColor Green
} else {
    Write-Host "   ✗ Failed to query transactions: $transactions" -ForegroundColor Red
}

Write-Host ""
Write-Host "3. Testing Backend API..." -ForegroundColor Yellow

# Test backend health
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/auth/test" -Method GET -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✓ Backend API is running successfully" -ForegroundColor Green
        Write-Host "   Response: $($response.Content)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ✗ Backend API not responding: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Make sure the backend is running with: cd financial-backend && mvn spring-boot:run" -ForegroundColor Yellow
}

# Test login endpoint
Write-Host "   Testing login endpoint..." -ForegroundColor Cyan
try {
    $loginData = @{
        email = "test@example.com"
        password = "password"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginData -ContentType "application/json" -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✓ Login endpoint working" -ForegroundColor Green
        $loginResponse = $response.Content | ConvertFrom-Json
        Write-Host "   Token: $($loginResponse.token.Substring(0, 20))..." -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ✗ Login endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "4. Application URLs:" -ForegroundColor Yellow
Write-Host "   Backend API: http://localhost:8080/api" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:19006 (Expo) or scan QR code" -ForegroundColor Cyan
Write-Host "   Test User: test@example.com / password" -ForegroundColor Cyan

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Green

# Clear password from memory
$plainPassword = $null


