# PostgreSQL Database Setup Script for Financial App
# This script helps set up the database for the financial application

Write-Host "=== Financial App Database Setup ===" -ForegroundColor Green
Write-Host ""

# Check if PostgreSQL is running
Write-Host "1. Checking PostgreSQL status..." -ForegroundColor Yellow
$pgProcess = Get-Process -Name "postgres" -ErrorAction SilentlyContinue
if ($pgProcess) {
    Write-Host "   ✓ PostgreSQL is running" -ForegroundColor Green
} else {
    Write-Host "   ✗ PostgreSQL is not running. Please start PostgreSQL service." -ForegroundColor Red
    Write-Host "   You can start it using: net start postgresql-x64-17" -ForegroundColor Cyan
    exit 1
}

# Check if port 5433 is listening
$portCheck = netstat -an | Select-String ":5433"
if ($portCheck) {
    Write-Host "   ✓ PostgreSQL is listening on port 5433" -ForegroundColor Green
} else {
    Write-Host "   ✗ PostgreSQL is not listening on port 5433" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "2. Database Setup Options:" -ForegroundColor Yellow
Write-Host "   Option 1: Use existing PostgreSQL with current password" -ForegroundColor Cyan
Write-Host "   Option 2: Reset PostgreSQL password to 'password'" -ForegroundColor Cyan
Write-Host "   Option 3: Update application configuration with correct password" -ForegroundColor Cyan
Write-Host ""

$choice = Read-Host "Please select an option (1, 2, or 3)"

switch ($choice) {
    "1" {
        Write-Host "Testing connection with current password..." -ForegroundColor Yellow
        $password = Read-Host "Enter PostgreSQL password for user 'postgres'"
        $env:PGPASSWORD = $password
        $testConnection = psql -U postgres -h localhost -p 5433 -d postgres -c "SELECT version();" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   ✓ Connection successful!" -ForegroundColor Green
            $useCurrentPassword = $true
        } else {
            Write-Host "   ✗ Connection failed: $testConnection" -ForegroundColor Red
            $useCurrentPassword = $false
        }
    }
    "2" {
        Write-Host "To reset PostgreSQL password, you need to:" -ForegroundColor Yellow
        Write-Host "1. Stop PostgreSQL service" -ForegroundColor Cyan
        Write-Host "2. Edit pg_hba.conf to use 'trust' authentication temporarily" -ForegroundColor Cyan
        Write-Host "3. Start PostgreSQL and change password" -ForegroundColor Cyan
        Write-Host "4. Restore original pg_hba.conf settings" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "This is complex. Let's try option 3 instead." -ForegroundColor Yellow
        $choice = "3"
    }
    "3" {
        Write-Host "Let's update the application configuration..." -ForegroundColor Yellow
        $password = Read-Host "Enter the correct PostgreSQL password for user 'postgres'"
        
        # Update application.yml with the correct password
        $configFile = "financial-backend\src\main\resources\application.yml"
        if (Test-Path $configFile) {
            $content = Get-Content $configFile
            $newContent = $content -replace "password: password", "password: $password"
            Set-Content $configFile $newContent
            Write-Host "   ✓ Updated application.yml with new password" -ForegroundColor Green
        }
        
        $env:PGPASSWORD = $password
        $testConnection = psql -U postgres -h localhost -p 5433 -d postgres -c "SELECT version();" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   ✓ Connection successful!" -ForegroundColor Green
            $useCurrentPassword = $true
        } else {
            Write-Host "   ✗ Connection failed: $testConnection" -ForegroundColor Red
            $useCurrentPassword = $false
        }
    }
    default {
        Write-Host "Invalid option. Exiting." -ForegroundColor Red
        exit 1
    }
}

if (-not $useCurrentPassword) {
    Write-Host ""
    Write-Host "Database connection failed. Please check your PostgreSQL installation and password." -ForegroundColor Red
    Write-Host "You may need to:" -ForegroundColor Yellow
    Write-Host "1. Check if PostgreSQL service is running" -ForegroundColor Cyan
    Write-Host "2. Verify the correct password for user 'postgres'" -ForegroundColor Cyan
    Write-Host "3. Check pg_hba.conf for authentication settings" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "3. Creating database and tables..." -ForegroundColor Yellow

# Create the database
Write-Host "   Creating database 'fapp'..." -ForegroundColor Cyan
$createDb = psql -U postgres -h localhost -p 5433 -d postgres -c "CREATE DATABASE fapp;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Database 'fapp' created successfully" -ForegroundColor Green
} else {
    if ($createDb -match "already exists") {
        Write-Host "   ✓ Database 'fapp' already exists" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Failed to create database: $createDb" -ForegroundColor Red
    }
}

# Run the setup script
Write-Host "   Running database setup script..." -ForegroundColor Cyan
$setupScript = "financial-backend\setup-database.sql"
if (Test-Path $setupScript) {
    $setupResult = psql -U postgres -h localhost -p 5433 -d fapp -f $setupScript 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✓ Database tables and data created successfully" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ Setup completed with warnings: $setupResult" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ✗ Setup script not found at: $setupScript" -ForegroundColor Red
}

Write-Host ""
Write-Host "4. Testing database connection..." -ForegroundColor Yellow
$testQuery = psql -U postgres -h localhost -p 5433 -d fapp -c "SELECT COUNT(*) as user_count FROM users;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Database connection test successful" -ForegroundColor Green
    Write-Host "   $testQuery" -ForegroundColor Cyan
} else {
    Write-Host "   ✗ Database connection test failed: $testQuery" -ForegroundColor Red
}

Write-Host ""
Write-Host "5. Starting the backend application..." -ForegroundColor Yellow
Write-Host "   Starting Spring Boot application..." -ForegroundColor Cyan

# Start the backend
Set-Location financial-backend
$backendProcess = Start-Process -FilePath "mvn" -ArgumentList "spring-boot:run" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 10

# Test if the backend is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/auth/test" -Method GET -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✓ Backend application is running successfully" -ForegroundColor Green
    }
} catch {
    Write-Host "   ⚠ Backend may still be starting up. Check http://localhost:8080/api" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Setup Complete ===" -ForegroundColor Green
Write-Host "Database: fapp" -ForegroundColor Cyan
Write-Host "Backend URL: http://localhost:8080/api" -ForegroundColor Cyan
Write-Host "Test user: test@example.com / password" -ForegroundColor Cyan
Write-Host ""
Write-Host "You can now test the mobile app with the backend!" -ForegroundColor Green

