# Reset Database Script
# This script will reset the database and run migrations properly

Write-Host "Resetting database and running migrations..." -ForegroundColor Green

# Stop any running backend processes
Write-Host "Stopping any running backend processes..." -ForegroundColor Yellow
Get-Process -Name "java" -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like "*financial-backend*" } | Stop-Process -Force

# Connect to PostgreSQL and drop/recreate the database
Write-Host "Connecting to PostgreSQL..." -ForegroundColor Yellow

# Set PostgreSQL password environment variable
$env:PGPASSWORD = "password"

# Drop the database if it exists
$dropDbQuery = "DROP DATABASE IF EXISTS fapp;"
psql -h localhost -p 5433 -U postgres -c $dropDbQuery

# Create the database
$createDbQuery = "CREATE DATABASE fapp;"
psql -h localhost -p 5433 -U postgres -c $createDbQuery

Write-Host "Database recreated successfully!" -ForegroundColor Green

# Build the backend
Write-Host "Building backend application..." -ForegroundColor Yellow
cd financial-backend
mvn clean package -DskipTests

# Start the backend (this will run Flyway migrations automatically)
Write-Host "Starting backend application with migrations..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "-jar", "target/financial-backend-0.0.1-SNAPSHOT.jar" -WindowStyle Hidden

# Wait for the application to start
Write-Host "Waiting for backend to start and run migrations..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

Write-Host "Database setup completed!" -ForegroundColor Green
Write-Host "Demo users created:" -ForegroundColor Cyan
Write-Host "1. Ahmed Hassan (ahmed@example.com) - Password: password123" -ForegroundColor White
Write-Host "2. Mohannad Kotb (mohannd@gmail.com) - Password: password123" -ForegroundColor White
Write-Host ""
Write-Host "You can now test the login functionality!" -ForegroundColor Green

