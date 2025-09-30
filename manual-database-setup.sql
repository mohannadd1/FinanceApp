-- Manual Database Setup Script
-- Run this in pgAdmin Query Tool if needed

-- Drop and recreate database
DROP DATABASE IF EXISTS fapp;
CREATE DATABASE fapp;

-- Connect to the fapp database and run the following:

-- Create users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role VARCHAR(20) DEFAULT 'USER'
);

-- Create accounts table
CREATE TABLE accounts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create transactions table
CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_id BIGINT NOT NULL,
    txn_type VARCHAR(10) NOT NULL,
    category VARCHAR(50) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    description TEXT,
    occurred_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- Create transfers table
CREATE TABLE transfers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    from_account_id BIGINT NOT NULL,
    to_account_id BIGINT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (from_account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (to_account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transfers_user_id ON transfers(user_id);

-- Insert demo users
INSERT INTO users (username, email, password, phone_number, created_at, updated_at) VALUES
('Ahmed Hassan', 'ahmed@example.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', '+20 10 1234 5678', NOW(), NOW()),
('Mohannad Kotb', 'mohannd@gmail.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', '+20 10 1234 1234', NOW(), NOW());

-- Insert demo accounts
INSERT INTO accounts (user_id, name, type, currency, balance, created_at, updated_at) VALUES
(1, 'Checking Account', 'CHECKING', 'EGP', 74747.88, NOW(), NOW()),
(2, 'Checking Account', 'CHECKING', 'EGP', 45230.50, NOW(), NOW());

-- Insert demo transactions for Ahmed Hassan
INSERT INTO transactions (user_id, account_id, txn_type, category, amount, description, occurred_at, created_at, updated_at) VALUES
(1, 1, 'DEBIT', 'Groceries', 2604.70, 'Whole Foods', NOW() - INTERVAL '3 days', NOW(), NOW()),
(1, 1, 'DEBIT', 'Transport', 556.63, 'Uber ride', NOW() - INTERVAL '2 days', NOW(), NOW());

-- Insert demo transactions for Mohannad Kotb
INSERT INTO transactions (user_id, account_id, txn_type, category, amount, description, occurred_at, created_at, updated_at) VALUES
(2, 2, 'DEBIT', 'Entertainment', 1200.00, 'Movie tickets', NOW() - INTERVAL '5 days', NOW(), NOW()),
(2, 2, 'DEBIT', 'Food', 850.25, 'Restaurant dinner', NOW() - INTERVAL '4 days', NOW(), NOW()),
(2, 2, 'DEBIT', 'Shopping', 2100.00, 'Clothing store', NOW() - INTERVAL '1 day', NOW(), NOW());

-- Verify the data
SELECT 'Users:' as info;
SELECT id, username, email, phone_number FROM users;

SELECT 'Accounts:' as info;
SELECT id, user_id, name, type, balance FROM accounts;

SELECT 'Transactions:' as info;
SELECT id, user_id, account_id, txn_type, category, amount, description FROM transactions;

