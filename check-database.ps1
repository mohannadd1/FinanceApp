# Database Check Script
# This script checks if the database is connected and has the demo users

Write-Host "Checking database connection and demo users..." -ForegroundColor Green

# Set PostgreSQL password
$env:PGPASSWORD = "password"

Write-Host "1. Checking if database 'fapp' exists..." -ForegroundColor Yellow
$dbExists = psql -h localhost -p 5433 -U postgres -d fapp -c "SELECT 1;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Database 'fapp' exists and is accessible" -ForegroundColor Green
} else {
    Write-Host "❌ Database 'fapp' does not exist or is not accessible" -ForegroundColor Red
    Write-Host "Please create the database first:" -ForegroundColor Yellow
    Write-Host "CREATE DATABASE fapp;" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "2. Checking if users table exists..." -ForegroundColor Yellow
$tableExists = psql -h localhost -p 5433 -U postgres -d fapp -c "SELECT COUNT(*) FROM users;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Users table exists" -ForegroundColor Green
} else {
    Write-Host "❌ Users table does not exist" -ForegroundColor Red
    Write-Host "The backend may not have started properly or database schema was not created" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "3. Checking demo users..." -ForegroundColor Yellow
$users = psql -h localhost -p 5433 -U postgres -d fapp -c "SELECT id, username, email, phone_number FROM users;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Users found:" -ForegroundColor Green
    Write-Host $users -ForegroundColor Cyan
} else {
    Write-Host "❌ Could not retrieve users" -ForegroundColor Red
}

Write-Host ""
Write-Host "4. Checking accounts..." -ForegroundColor Yellow
$accounts = psql -h localhost -p 5433 -U postgres -d fapp -c "SELECT id, user_id, name, type, balance FROM accounts;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Accounts found:" -ForegroundColor Green
    Write-Host $accounts -ForegroundColor Cyan
} else {
    Write-Host "❌ Could not retrieve accounts" -ForegroundColor Red
}

Write-Host ""
Write-Host "5. Checking transactions..." -ForegroundColor Yellow
$transactions = psql -h localhost -p 5433 -U postgres -d fapp -c "SELECT id, user_id, account_id, txn_type, category, amount, description FROM transactions;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Transactions found:" -ForegroundColor Green
    Write-Host $transactions -ForegroundColor Cyan
} else {
    Write-Host "❌ Could not retrieve transactions" -ForegroundColor Red
}

Write-Host ""
Write-Host "Database check completed!" -ForegroundColor Green

