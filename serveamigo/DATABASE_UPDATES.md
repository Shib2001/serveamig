# Database Schema Updates

## 📋 Summary of Changes

This document outlines the additional fields added to the database tables for authentication and customer KYC purposes.

---

## 🔄 Updated Tables

### 1. **employees** Table

**Added Fields:**
- `phone VARCHAR(20)` - Employee phone number
- `email VARCHAR(255)` - Employee email (additional to users table)
- `password VARCHAR(255)` - Employee password (additional to users table)
- `refresh_token VARCHAR(500) NULL` - JWT refresh token for authentication

**Updated Schema:**
```sql
CREATE TABLE employees (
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
);
```

---

### 2. **agents** Table

**Added Fields:**
- `refresh_token VARCHAR(500) NULL` - JWT refresh token for authentication

**Updated Schema:**
```sql
CREATE TABLE agents (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    agent_id VARCHAR(50) UNIQUE NOT NULL,
    -- ... existing fields ...
    refresh_token VARCHAR(500) NULL, -- JWT refresh token
    status ENUM('pending', 'active', 'inactive', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_agent_id (agent_id),
    INDEX idx_refresh_token (refresh_token)
    -- ... other indexes ...
);
```

---

### 3. **customers** Table

**Added Fields:**
- `aadhar_number VARCHAR(12) NULL` - Customer Aadhar number
- `pan_number VARCHAR(10) NULL` - Customer PAN number
- `aadhar_photo VARCHAR(500) NULL` - Path to Aadhar photo file
- `pan_photo VARCHAR(500) NULL` - Path to PAN photo file
- `self_photo VARCHAR(500) NULL` - Path to self photo file
- `refresh_token VARCHAR(500) NULL` - JWT refresh token for authentication

**Updated Schema:**
```sql
CREATE TABLE customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    customer_id VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    date_of_birth DATE,
    email VARCHAR(255),
    phone_number VARCHAR(20),
    town VARCHAR(100),
    onboarded_by_agent_id INT NOT NULL,
    onboarded_by_agent_code VARCHAR(50),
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
);
```

---

## 🔐 Refresh Token Usage

### Purpose:
Refresh tokens are used for:
- **Token Refresh:** When access tokens expire, refresh tokens can be used to get new access tokens
- **Session Management:** Track active user sessions
- **Security:** Allows token rotation without requiring re-login

### Implementation:
```php
// Store refresh token on login
UPDATE employees SET refresh_token = ? WHERE user_id = ?
UPDATE agents SET refresh_token = ? WHERE user_id = ?
UPDATE customers SET refresh_token = ? WHERE user_id = ?

// Validate refresh token
SELECT * FROM employees WHERE refresh_token = ? AND refresh_token IS NOT NULL
SELECT * FROM agents WHERE refresh_token = ? AND refresh_token IS NOT NULL
SELECT * FROM customers WHERE refresh_token = ? AND refresh_token IS NOT NULL

// Clear refresh token on logout
UPDATE employees SET refresh_token = NULL WHERE user_id = ?
UPDATE agents SET refresh_token = NULL WHERE user_id = ?
UPDATE customers SET refresh_token = NULL WHERE user_id = ?
```

---

## 📸 Customer KYC Documents

### Document Storage:
- **File Paths:** Store file paths in database (actual files stored on server/filesystem)
- **File Upload:** Use multipart/form-data for file uploads
- **Validation:** Validate file types (JPG, PNG, PDF) and sizes
- **Storage Location:** `/uploads/customers/{customer_id}/aadhar.jpg`, etc.

### Example File Structure:
```
uploads/
  customers/
    S001-P001-CUST001/
      aadhar.jpg
      pan.jpg
      self_photo.jpg
```

### API Endpoints Needed:
```
POST /api/customers/:id/upload-aadhar
POST /api/customers/:id/upload-pan
POST /api/customers/:id/upload-self-photo
GET  /api/customers/:id/documents
```

---

## 🔄 Migration SQL

If you need to add these fields to existing tables:

```sql
-- Add fields to employees table
ALTER TABLE employees 
ADD COLUMN phone VARCHAR(20) AFTER department,
ADD COLUMN email VARCHAR(255) AFTER phone,
ADD COLUMN password VARCHAR(255) AFTER email,
ADD COLUMN refresh_token VARCHAR(500) NULL AFTER password;

ALTER TABLE employees 
ADD INDEX idx_email (email),
ADD INDEX idx_refresh_token (refresh_token);

-- Add field to agents table
ALTER TABLE agents 
ADD COLUMN refresh_token VARCHAR(500) NULL AFTER account_number;

ALTER TABLE agents 
ADD INDEX idx_refresh_token (refresh_token);

-- Add fields to customers table
ALTER TABLE customers 
ADD COLUMN aadhar_number VARCHAR(12) NULL AFTER onboarded_by_agent_code,
ADD COLUMN pan_number VARCHAR(10) NULL AFTER aadhar_number,
ADD COLUMN aadhar_photo VARCHAR(500) NULL AFTER pan_number,
ADD COLUMN pan_photo VARCHAR(500) NULL AFTER aadhar_photo,
ADD COLUMN self_photo VARCHAR(500) NULL AFTER pan_photo,
ADD COLUMN refresh_token VARCHAR(500) NULL AFTER self_photo;

ALTER TABLE customers 
ADD INDEX idx_aadhar_number (aadhar_number),
ADD INDEX idx_pan_number (pan_number),
ADD INDEX idx_refresh_token (refresh_token);
```

---

## ✅ Key Points

1. **Refresh Tokens:** All user types (employees, agents, customers) now have refresh token support
2. **KYC Documents:** Customers can store Aadhar, PAN, and self photo paths
3. **Indexes:** Added indexes on frequently queried fields (email, refresh_token, aadhar_number, pan_number)
4. **Nullable Fields:** All new fields are nullable to support existing data
5. **File Storage:** Document paths stored as VARCHAR(500) - adjust based on your file path length needs

---

This completes the database schema updates for authentication and customer KYC!

