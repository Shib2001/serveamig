-- ============================================
-- ServeAmigo Database Setup Script
-- ============================================
-- Run this script in your MySQL/MariaDB database
-- Make sure to create the database first:
-- CREATE DATABASE serveamigo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE serveamigo;
-- ============================================

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 1. USERS TABLE (Base table for all user types)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_type ENUM('customer', 'agent', 'sales_employee', 'qc_employee') NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_user_type (user_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. EMPLOYEES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    employee_id VARCHAR(10) UNIQUE NOT NULL, -- S001, QC001, etc.
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    department ENUM('sales', 'qc') NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    password VARCHAR(255), -- Additional password field
    refresh_token VARCHAR(500) NULL, -- JWT refresh token
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_employee_id (employee_id),
    INDEX idx_email (email),
    INDEX idx_refresh_token (refresh_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. AGENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS agents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    agent_id VARCHAR(50) UNIQUE NOT NULL, -- S001-P001, S001-P001-C001, etc.
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    city VARCHAR(100),
    agent_level ENUM('parent', 'child', 'grandchild') NOT NULL,
    onboarded_by_id INT, -- ID of agent/employee who onboarded
    onboarded_by_type ENUM('sales_employee', 'parent_agent', 'child_agent') NOT NULL,
    sales_employee_id VARCHAR(10), -- S001 (for tracking)
    parent_agent_id VARCHAR(50), -- S001-P001 (if child/grandchild)
    
    -- Commission fields
    commission_cut DECIMAL(5,2) DEFAULT 40.00, -- Parent: 40%, Child: 30%, Grandchild: 20%
    child_commission_cut DECIMAL(5,2) DEFAULT NULL, -- What parent gives to child (e.g., 30%)
    parent_override_commission DECIMAL(5,2) DEFAULT 10.00, -- What parent gets from child's sales (10%)
    child_override_commission DECIMAL(5,2) DEFAULT NULL, -- What child gets from grandchild's sales (10%)
    
    refer_code VARCHAR(50),
    aadhar_number VARCHAR(12),
    pan_number VARCHAR(10),
    bank_name VARCHAR(100),
    account_holder_name VARCHAR(100),
    branch_name VARCHAR(100),
    ifsc_code VARCHAR(11),
    account_number VARCHAR(50),
    refresh_token VARCHAR(500) NULL, -- JWT refresh token
    status ENUM('pending', 'active', 'inactive', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_agent_id (agent_id),
    INDEX idx_sales_employee_id (sales_employee_id),
    INDEX idx_parent_agent_id (parent_agent_id),
    INDEX idx_onboarded_by (onboarded_by_id),
    INDEX idx_refresh_token (refresh_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 4. AGENT_DOCUMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS agent_documents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    agent_id INT NOT NULL,
    document_type ENUM('aadhar', 'pan', 'cancelled_cheque', 'passport_photo') NOT NULL,
    document_path VARCHAR(500) NOT NULL,
    status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    rejection_reason TEXT,
    verified_by INT, -- QC employee ID
    verified_at TIMESTAMP NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
    INDEX idx_agent_status (agent_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 5. CUSTOMERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    customer_id VARCHAR(100) UNIQUE NOT NULL, -- S001-P001-CUST001, S001-P001-C001-CUST001, etc.
    full_name VARCHAR(200) NOT NULL,
    date_of_birth DATE,
    email VARCHAR(255),
    phone_number VARCHAR(20),
    town VARCHAR(100),
    onboarded_by_agent_id INT NOT NULL, -- Agent who added customer
    onboarded_by_agent_code VARCHAR(50), -- Agent ID for reference (S001-P001, etc.)
    aadhar_number VARCHAR(12) NULL,
    pan_number VARCHAR(10) NULL,
    aadhar_photo VARCHAR(500) NULL, -- Path to Aadhar photo
    pan_photo VARCHAR(500) NULL, -- Path to PAN photo
    self_photo VARCHAR(500) NULL, -- Path to self photo
    refresh_token VARCHAR(500) NULL, -- JWT refresh token
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (onboarded_by_agent_id) REFERENCES agents(id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_onboarded_by (onboarded_by_agent_id),
    INDEX idx_aadhar_number (aadhar_number),
    INDEX idx_pan_number (pan_number),
    INDEX idx_refresh_token (refresh_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 6. PLANS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS plans (
    id INT PRIMARY KEY AUTO_INCREMENT,
    plan_code VARCHAR(50) UNIQUE NOT NULL, -- uno, smart, advantage, signature
    plan_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    features JSON, -- Store features as JSON array
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 7. CUSTOMER_SUBSCRIPTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS customer_subscriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    plan_id INT NOT NULL,
    subscription_id VARCHAR(100) UNIQUE, -- Razorpay subscription ID
    amount DECIMAL(10,2) NOT NULL,
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    razorpay_order_id VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    razorpay_signature VARCHAR(255),
    start_date DATE,
    renewal_date DATE,
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES plans(id),
    INDEX idx_customer (customer_id),
    INDEX idx_payment_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 8. TRANSACTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_subscription_id INT NOT NULL,
    customer_id INT NOT NULL,
    agent_id INT NOT NULL, -- Agent who onboarded customer
    amount DECIMAL(10,2) NOT NULL,
    transaction_type ENUM('subscription', 'renewal') DEFAULT 'subscription',
    razorpay_order_id VARCHAR(100) UNIQUE,
    razorpay_payment_id VARCHAR(100),
    razorpay_signature VARCHAR(255),
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    commission_distributed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_subscription_id) REFERENCES customer_subscriptions(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (agent_id) REFERENCES agents(id),
    INDEX idx_agent (agent_id),
    INDEX idx_payment_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 9. COMMISSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS commissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transaction_id INT NOT NULL,
    agent_id INT NOT NULL,
    agent_level ENUM('parent', 'child', 'grandchild') NOT NULL,
    commission_type ENUM('direct', 'override') NOT NULL,
    -- direct: from own customer
    -- override: from distributor's customer
    base_amount DECIMAL(10,2) NOT NULL, -- Transaction amount
    commission_percentage DECIMAL(5,2) NOT NULL, -- Commission %
    commission_amount DECIMAL(10,2) NOT NULL, -- Calculated commission
    status ENUM('pending', 'approved', 'paid', 'cancelled') DEFAULT 'pending',
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id),
    FOREIGN KEY (agent_id) REFERENCES agents(id),
    INDEX idx_agent (agent_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 10. POLICIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS policies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    insurance_category ENUM('health', 'motor', 'life', 'travel', 'home', 'other') NOT NULL,
    insurance_company_name VARCHAR(200),
    policy_number VARCHAR(100),
    policy_start_date DATE,
    policy_renewal_date DATE,
    premium_coverage DECIMAL(10,2),
    coverage_duration VARCHAR(50), -- 'Yearly', 'Monthly', etc.
    document_path VARCHAR(500),
    kyc_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    rejection_reason TEXT,
    verified_by INT, -- QC employee ID
    verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_customer (customer_id),
    INDEX idx_kyc_status (kyc_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 11. SERIES_CODES TABLE (Referral Codes)
-- ============================================
CREATE TABLE IF NOT EXISTS series_codes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) UNIQUE NOT NULL, -- REF001, AMIGO2024, etc.
    code_type ENUM('referral', 'promotional') DEFAULT 'referral',
    description TEXT,
    max_uses INT DEFAULT NULL, -- NULL = unlimited
    current_uses INT DEFAULT 0,
    valid_from DATE,
    valid_until DATE,
    status ENUM('active', 'inactive', 'expired') DEFAULT 'active',
    created_by INT, -- Employee ID who created
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 12. LEADS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS leads (
    id INT PRIMARY KEY AUTO_INCREMENT,
    agent_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    mobile VARCHAR(20),
    email VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    lead_source VARCHAR(100), -- Referral, Website, Social Media, etc.
    product_interest VARCHAR(100),
    plan_selected VARCHAR(100),
    plan_price DECIMAL(10,2),
    notes TEXT,
    status ENUM('new', 'contacted', 'qualified', 'converted', 'lost') DEFAULT 'new',
    added_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_follow_up TIMESTAMP NULL,
    FOREIGN KEY (agent_id) REFERENCES agents(id),
    INDEX idx_agent (agent_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 13. COMMISSION_HISTORY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS commission_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    agent_id INT NOT NULL, -- Agent whose commission was changed
    change_type ENUM('direct_commission', 'child_commission', 'parent_override', 'child_override') NOT NULL,
    -- direct_commission: Agent's own commission changed
    -- child_commission: What agent gives to child changed
    -- parent_override: Parent override commission changed
    -- child_override: Child override commission changed
    old_value DECIMAL(5,2),
    new_value DECIMAL(5,2),
    changed_by_type ENUM('sales_employee', 'parent_agent', 'child_agent') NOT NULL,
    changed_by_id INT NOT NULL, -- ID of who made the change
    changed_by_agent_id VARCHAR(50), -- Agent ID for reference (S001, S001-P001, etc.)
    reason TEXT,
    effective_from TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (agent_id) REFERENCES agents(id),
    INDEX idx_agent (agent_id),
    INDEX idx_changed_at (created_at),
    INDEX idx_effective_from (effective_from)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- SAMPLE DATA FOR TESTING
-- ============================================

-- Insert Sample Plans
INSERT INTO plans (plan_code, plan_name, price, description, features, status) VALUES
('uno', 'Uno', 499.00, 'Basic plan', '["Feature 1", "Feature 2"]', 'active'),
('smart', 'Smart', 2499.00, 'Smart plan', '["Feature 1", "Feature 2", "Feature 3"]', 'active'),
('advantage', 'Advantage', 3499.00, 'Advantage plan', '["Feature 1", "Feature 2", "Feature 3", "Feature 4"]', 'active'),
('signature', 'Signature', 3999.00, 'Premium plan', '["All Features"]', 'active');

-- Insert Sample Series Codes
INSERT INTO series_codes (code, code_type, description, max_uses, status) VALUES
('REF001', 'referral', 'Referral code 001', NULL, 'active'),
('REF002', 'referral', 'Referral code 002', 100, 'active'),
('AMIGO2024', 'promotional', 'Promotional code for 2024', NULL, 'active');

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify tables were created:

-- Show all tables
-- SHOW TABLES;

-- Check table structure
-- DESCRIBE users;
-- DESCRIBE employees;
-- DESCRIBE agents;
-- DESCRIBE customers;

-- Check foreign keys
-- SELECT 
--     TABLE_NAME,
--     COLUMN_NAME,
--     CONSTRAINT_NAME,
--     REFERENCED_TABLE_NAME,
--     REFERENCED_COLUMN_NAME
-- FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
-- WHERE TABLE_SCHEMA = 'serveamigo'
-- AND REFERENCED_TABLE_NAME IS NOT NULL;

-- ============================================
-- END OF SETUP SCRIPT
-- ============================================

