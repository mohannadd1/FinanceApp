-- Insert demo users (let the database auto-generate IDs)
INSERT INTO users (username, email, password, phone_number, created_at, updated_at) VALUES
('Ahmed Hassan', 'ahmed@example.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', '+20 10 1234 5678', NOW(), NOW()),
('Mohannad Kotb', 'mohannd@gmail.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', '+20 10 1234 1234', NOW(), NOW());

-- Insert demo accounts (using the user IDs from the users table)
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
