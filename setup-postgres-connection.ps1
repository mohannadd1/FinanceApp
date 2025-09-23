# PostgreSQL Database Setup Script for Financial App
# This script sets up a new PostgreSQL connection and creates all necessary tables

Write-Host "=== Financial App PostgreSQL Setup ===" -ForegroundColor Green
Write-Host ""

# Get connection details from user
Write-Host "1. PostgreSQL Connection Setup" -ForegroundColor Yellow
Write-Host ""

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

Write-Host ""
Write-Host "2. Testing Connection..." -ForegroundColor Yellow

# Set password environment variable
$env:PGPASSWORD = $plainPassword

# Test connection
$testConnection = psql -U $username -h $host -p $port -d postgres -c "SELECT version();" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ PostgreSQL connection successful!" -ForegroundColor Green
    Write-Host "   $testConnection" -ForegroundColor Cyan
} else {
    Write-Host "   ✗ Connection failed: $testConnection" -ForegroundColor Red
    Write-Host "   Please check your connection details and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "3. Creating Database and Tables..." -ForegroundColor Yellow

# Create the database
Write-Host "   Creating database '$database'..." -ForegroundColor Cyan
$createDb = psql -U $username -h $host -p $port -d postgres -c "CREATE DATABASE $database;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Database '$database' created successfully" -ForegroundColor Green
} else {
    if ($createDb -match "already exists") {
        Write-Host "   ✓ Database '$database' already exists" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Failed to create database: $createDb" -ForegroundColor Red
        exit 1
    }
}

# Create tables
Write-Host "   Creating tables..." -ForegroundColor Cyan

$createTablesSQL = @"
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(50) UNIQUE NOT NULL,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role VARCHAR(20) DEFAULT 'USER'
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Accounts table
CREATE TABLE IF NOT EXISTS accounts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(30) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'EGP',
    balance NUMERIC(14,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id BIGINT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    txn_type VARCHAR(10) NOT NULL,
    category VARCHAR(50) NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    description VARCHAR(255),
    occurred_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_occurred_at ON transactions(occurred_at);

-- Bills table
CREATE TABLE IF NOT EXISTS bills (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'PENDING',
    recurrence VARCHAR(20)
);
CREATE INDEX IF NOT EXISTS idx_bills_user_id ON bills(user_id);
CREATE INDEX IF NOT EXISTS idx_bills_due_date ON bills(due_date);

-- Budgets table
CREATE TABLE IF NOT EXISTS budgets (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    monthly_limit NUMERIC(14,2) NOT NULL,
    month INT NOT NULL,
    year INT NOT NULL,
    spent NUMERIC(14,2) NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_budgets_user_cat_month_year
  ON budgets(user_id, category, month, year);

-- Savings Goals table
CREATE TABLE IF NOT EXISTS savings_goals (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    target_amount NUMERIC(14,2) NOT NULL,
    current_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    deadline DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
);
CREATE INDEX IF NOT EXISTS idx_savings_goals_user_id ON savings_goals(user_id);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(120) NOT NULL,
    body VARCHAR(500) NOT NULL,
    notif_type VARCHAR(30) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Transfers table
CREATE TABLE IF NOT EXISTS transfers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    from_account_id BIGINT REFERENCES accounts(id) ON DELETE SET NULL,
    to_account_id BIGINT REFERENCES accounts(id) ON DELETE SET NULL,
    amount NUMERIC(14,2) NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_transfers_user_id ON transfers(user_id);
CREATE INDEX IF NOT EXISTS idx_transfers_created_at ON transfers(created_at);

-- User Settings table
CREATE TABLE IF NOT EXISTS user_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    currency VARCHAR(10) NOT NULL DEFAULT 'EGP',
    notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    theme VARCHAR(20) NOT NULL DEFAULT 'LIGHT'
);
"@

$createTables = psql -U $username -h $host -p $port -d $database -c $createTablesSQL 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ All tables created successfully" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Tables creation completed with warnings: $createTables" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "4. Inserting Sample Data..." -ForegroundColor Yellow

# Insert sample data
$sampleDataSQL = @"
-- Insert test user
INSERT INTO users (email, username, password, phone_number, role) 
VALUES ('test@example.com', 'testuser', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1234567890', 'USER')
ON CONFLICT (email) DO NOTHING;

-- Create accounts for test user
INSERT INTO accounts (user_id, name, type, currency, balance)
SELECT id, 'Checking', 'CHECKING', 'EGP', 74747.88 FROM users WHERE email = 'test@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO accounts (user_id, name, type, currency, balance)
SELECT id, 'Savings', 'SAVINGS', 'EGP', 312625.00 FROM users WHERE email = 'test@example.com'
ON CONFLICT DO NOTHING;

-- Sample transactions
INSERT INTO transactions (user_id, account_id, txn_type, category, amount, description, occurred_at)
SELECT u.id, a.id, 'DEBIT', 'Groceries', 2604.70, 'Whole Foods', NOW() - INTERVAL '3 days'
FROM users u JOIN accounts a ON a.user_id = u.id AND a.name = 'Checking'
WHERE u.email = 'test@example.com';

INSERT INTO transactions (user_id, account_id, txn_type, category, amount, description, occurred_at)
SELECT u.id, a.id, 'DEBIT', 'Transport', 556.63, 'Uber ride', NOW() - INTERVAL '2 days'
FROM users u JOIN accounts a ON a.user_id = u.id AND a.name = 'Checking'
WHERE u.email = 'test@example.com';

INSERT INTO transactions (user_id, account_id, txn_type, category, amount, description, occurred_at)
SELECT u.id, a.id, 'CREDIT', 'Income', 91500.00, 'Monthly salary', NOW() - INTERVAL '10 days'
FROM users u JOIN accounts a ON a.user_id = u.id AND a.name = 'Checking'
WHERE u.email = 'test@example.com';

-- Sample bills
INSERT INTO bills (user_id, name, amount, due_date, status, recurrence)
SELECT id, 'Electricity', 1830.00, (CURRENT_DATE + INTERVAL '7 days')::date, 'PENDING', 'MONTHLY' FROM users WHERE email = 'test@example.com';

INSERT INTO bills (user_id, name, amount, due_date, status, recurrence)
SELECT id, 'Internet', 1372.50, (CURRENT_DATE + INTERVAL '3 days')::date, 'PENDING', 'MONTHLY' FROM users WHERE email = 'test@example.com';

-- Sample budgets
INSERT INTO budgets (user_id, category, monthly_limit, month, year, spent)
SELECT id, 'Groceries', 12200.00, EXTRACT(MONTH FROM CURRENT_DATE)::int, EXTRACT(YEAR FROM CURRENT_DATE)::int, 3660.00
FROM users WHERE email = 'test@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO budgets (user_id, category, monthly_limit, month, year, spent)
SELECT id, 'Transport', 4575.00, EXTRACT(MONTH FROM CURRENT_DATE)::int, EXTRACT(YEAR FROM CURRENT_DATE)::int, 1067.50
FROM users WHERE email = 'test@example.com'
ON CONFLICT DO NOTHING;

-- Sample savings goals
INSERT INTO savings_goals (user_id, name, target_amount, current_amount, deadline, status)
SELECT id, 'Emergency Fund', 152500.00, 38125.00, (CURRENT_DATE + INTERVAL '6 months')::date, 'ACTIVE'
FROM users WHERE email = 'test@example.com';

INSERT INTO savings_goals (user_id, name, target_amount, current_amount, deadline, status)
SELECT id, 'Vacation', 61000.00, 12200.00, (CURRENT_DATE + INTERVAL '4 months')::date, 'ACTIVE'
FROM users WHERE email = 'test@example.com';

-- Sample notifications
INSERT INTO notifications (user_id, title, body, notif_type, is_read)
SELECT id, 'Bill due soon', 'Your Internet bill is due in 3 days', 'BILL', FALSE
FROM users WHERE email = 'test@example.com';

INSERT INTO notifications (user_id, title, body, notif_type, is_read)
SELECT id, 'Budget alert', 'You have spent 30% of your Groceries budget', 'BUDGET', FALSE
FROM users WHERE email = 'test@example.com';

-- Sample transfer
INSERT INTO transfers (user_id, from_account_id, to_account_id, amount, description)
SELECT u.id,
       (SELECT id FROM accounts WHERE user_id = u.id AND name = 'Checking'),
       (SELECT id FROM accounts WHERE user_id = u.id AND name = 'Savings'),
       7625.00,
       'Monthly savings transfer'
FROM users u WHERE u.email = 'test@example.com';

-- User settings
INSERT INTO user_settings (user_id, currency, notifications_enabled, theme)
SELECT id, 'EGP', TRUE, 'LIGHT' FROM users WHERE email = 'test@example.com'
ON CONFLICT (user_id) DO NOTHING;
"@

$insertData = psql -U $username -h $host -p $port -d $database -c $sampleDataSQL 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Sample data inserted successfully" -ForegroundColor Green
} else {
    Write-Host "   ⚠ Sample data insertion completed with warnings: $insertData" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "5. Testing Database..." -ForegroundColor Yellow

# Test database connection
$testQuery = psql -U $username -h $host -p $port -d $database -c "SELECT COUNT(*) as user_count FROM users;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✓ Database test successful" -ForegroundColor Green
    Write-Host "   $testQuery" -ForegroundColor Cyan
} else {
    Write-Host "   ✗ Database test failed: $testQuery" -ForegroundColor Red
}

Write-Host ""
Write-Host "6. Updating Application Configuration..." -ForegroundColor Yellow

# Update application.yml with the new connection details
$configFile = "financial-backend\src\main\resources\application.yml"
if (Test-Path $configFile) {
    $content = Get-Content $configFile
    $newContent = $content -replace "url: jdbc:postgresql://localhost:5433/fapp", "url: jdbc:postgresql://$host`:$port/$database"
    $newContent = $newContent -replace "username: postgres", "username: $username"
    $newContent = $newContent -replace "password: password", "password: $plainPassword"
    Set-Content $configFile $newContent
    Write-Host "   ✓ Updated application.yml with new connection details" -ForegroundColor Green
} else {
    Write-Host "   ⚠ application.yml not found at: $configFile" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Setup Complete ===" -ForegroundColor Green
Write-Host "Database: $database" -ForegroundColor Cyan
Write-Host "Host: $host" -ForegroundColor Cyan
Write-Host "Port: $port" -ForegroundColor Cyan
Write-Host "Username: $username" -ForegroundColor Cyan
Write-Host "Backend URL: http://localhost:8080/api" -ForegroundColor Cyan
Write-Host "Test user: test@example.com / password" -ForegroundColor Cyan
Write-Host ""
Write-Host "Your financial app database is ready to use!" -ForegroundColor Green

# Clear password from memory
$plainPassword = $null


