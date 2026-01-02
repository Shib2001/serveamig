# ServeAmigo Authentication & Registration Flow

## 📋 Complete Website Scenario

This document outlines the complete authentication and registration journey for all user types in the ServeAmigo platform, including which tables are filled and what data is stored at each step.

---

## 🎯 Overview of User Types & Their Journey

1. **Sales Employee** → Registers → Gets ID (S001) → Approves KYC → Can Login → Onboards Parent Agents
2. **QC Employee** → Registers → Gets ID (QC001) → Approves KYC → Can Login → Verifies Documents
3. **Parent Agent** → Registers with Sales ID → Gets ID (S001-P001) → KYC Pending → QC Approves → Can Login → Onboards Child Agents
4. **Child Agent** → Registers with Parent ID → Gets ID (S001-P001-C001) → KYC Pending → QC Approves → Can Login → Onboards Grandchild Agents
5. **Grandchild Agent** → Registers with Child ID → Gets ID (S001-P001-C001-GC001) → KYC Pending → QC Approves → Can Login → Onboards Customers Only
6. **Customer** → Added by Agent → Gets ID (S001-P001-CUST001) → Can Login → Purchases Plans.

---

## 🔐 Step 1: Sales Employee Registration

### Flow:
1. Sales person visits `/employee/register`
2. Fills registration form:
   - First Name
   - Last Name
   - Email
   - Password
   - Phone Number
   - Department: "sales"
3. Backend generates employee ID: **S001** (or next available: S002, S003, etc.)
4. Creates user record in `users` table
5. Creates employee record in `employees` table
6. **Status:** KYC status is NOT in employees table (employees don't need KYC)
7. **Login Status:** Can login immediately after registration (no KYC approval needed for employees)

### SQL Tables Filled:

#### 1.1 `users` Table
```sql
INSERT INTO users (user_type, email, password_hash, phone, status) 
VALUES ('sales_employee', 'sales1@serveamigo.com', '$2y$10$hashedpassword...', '9876543210', 'active');
-- Result: user_id = 1 (example)
```

#### 1.2 `employees` Table
```sql
INSERT INTO employees (
    user_id, 
    employee_id, 
    first_name, 
    last_name, 
    department, 
    phone, 
    email, 
    password
) 
VALUES (
    1,                          -- user_id from users table
    'S001',                     -- Auto-generated employee ID
    'John',                     -- First name
    'Doe',                      -- Last name
    'sales',                    -- Department
    '9876543210',               -- Phone
    'sales1@serveamigo.com',    -- Email
    '$2y$10$hashedpassword...'   -- Password hash
);
-- Result: employee record created with id = 1
```

### Key Points:
- ✅ Employee ID format: **S001, S002, S003...** (up to S999)
- ✅ No KYC approval needed for employees
- ✅ Can login immediately after registration
- ✅ Status in `users` table is 'active' by default

---

## 🔐 Step 2: QC Employee Registration

### Flow:
1. QC person visits `/employee/register`
2. Fills registration form:
   - First Name
   - Last Name
   - Email
   - Password
   - Phone Number
   - Department: "qc"
3. Backend generates employee ID: **QC001** (or next available: QC002, QC003, etc.)
4. Creates user record in `users` table
5. Creates employee record in `employees` table
6. **Status:** Can login immediately after registration (no KYC approval needed)

### SQL Tables Filled:

#### 2.1 `users` Table
```sql
INSERT INTO users (user_type, email, password_hash, phone, status) 
VALUES ('qc_employee', 'qc1@serveamigo.com', '$2y$10$hashedpassword...', '9876543211', 'active');
-- Result: user_id = 2 (example)
```

#### 2.2 `employees` Table
```sql
INSERT INTO employees (
    user_id, 
    employee_id, 
    first_name, 
    last_name, 
    department, 
    phone, 
    email, 
    password
) 
VALUES (
    2,                          -- user_id from users table
    'QC001',                     -- Auto-generated employee ID
    'Jane',                      -- First name
    'Smith',                     -- Last name
    'qc',                        -- Department
    '9876543211',               -- Phone
    'qc1@serveamigo.com',       -- Email
    '$2y$10$hashedpassword...'   -- Password hash
);
-- Result: employee record created with id = 2
```

### Key Points:
- ✅ Employee ID format: **QC001, QC002, QC003...** (up to QC999)
- ✅ No KYC approval needed for employees
- ✅ Can login immediately after registration
- ✅ Status in `users` table is 'active' by default

---

## 🔐 Step 3: Employee Login

### Flow:
1. Employee visits `/employee/login`
2. Enters:
   - Email
   - Password
   - Department (Sales or QC)
3. Backend validates:
   - Checks `users` table for email and password
   - Verifies `employees` table has matching department
   - Checks `users.status` is 'active'
4. If valid, generates JWT tokens
5. Stores refresh token in `employees.refresh_token`
6. Redirects to respective dashboard:
   - Sales → `/employee/sales/dashboard`
   - QC → `/employee/qc/dashboard`

### SQL Queries:

#### 3.1 Validate Login
```sql
-- Step 1: Find user by email
SELECT u.id, u.user_type, u.email, u.password_hash, u.status, e.department, e.employee_id
FROM users u
JOIN employees e ON u.id = e.user_id
WHERE u.email = 'sales1@serveamigo.com' 
AND u.status = 'active';

-- Step 2: Verify password (in PHP: password_verify($input_password, $password_hash))
-- Step 3: Verify department matches selected department
-- Step 4: Update refresh token
UPDATE employees 
SET refresh_token = 'jwt_refresh_token_here...' 
WHERE user_id = 1;
```

### Key Points:
- ✅ Employees can login immediately (no KYC approval needed)
- ✅ Department must match selected department
- ✅ Refresh token stored in `employees.refresh_token`

---

## 👤 Step 4: Parent Agent Registration (Onboarded by Sales)

### Flow:
1. Sales employee (S001) wants to onboard a parent agent
2. Sales employee provides agent details or agent self-registers
3. Agent visits `/register` (agent registration page)
4. Fills registration form:
   - First Name
   - Last Name
   - Email
   - Password
   - Phone
   - City
   - Refer Code (series code)
   - **Sales Employee ID: S001** (entered by agent or auto-filled by sales)
   - Bank Details (optional at registration)
   - Documents (Aadhar, PAN, Cancelled Cheque, Passport Photo)
5. Backend:
   - Validates refer code in `series_codes` table
   - Generates agent ID: **S001-P001** (or next: S001-P002, S001-P003, etc.)
   - Creates user record
   - Creates agent record
   - Uploads documents to S3
   - Creates agent_documents records
6. **Status:** Agent status is 'pending' (cannot login yet)
7. **KYC Status:** All documents status is 'pending'
8. Agent appears in QC dashboard for verification

### SQL Tables Filled:

#### 4.1 `users` Table
```sql
INSERT INTO users (user_type, email, password_hash, phone, status) 
VALUES ('agent', 'parent1@example.com', '$2y$10$hashedpassword...', '9876543220', 'pending');
-- Result: user_id = 3 (example)
-- Note: status is 'pending' because agent KYC not approved yet
```

#### 4.2 `agents` Table
```sql
INSERT INTO agents (
    user_id,
    agent_id,
    first_name,
    last_name,
    city,
    agent_level,
    onboarded_by_id,              -- Sales employee's ID (from employees table)
    onboarded_by_type,
    sales_employee_id,            -- S001 (for tracking)
    parent_agent_id,               -- NULL for parent agents
    commission_cut,                -- Default 40% for parent
    child_commission_cut,          -- NULL initially (set when onboarding child)
    parent_override_commission,     -- Default 10%
    child_override_commission,      -- NULL (only for child agents)
    refer_code,
    aadhar_number,
    pan_number,
    bank_name,
    account_holder_name,
    branch_name,
    ifsc_code,
    account_number,
    status
) 
VALUES (
    3,                              -- user_id from users table
    'S001-P001',                    -- Auto-generated agent ID
    'Raj',                          -- First name
    'Kumar',                        -- Last name
    'Mumbai',                       -- City
    'parent',                       -- Agent level
    1,                              -- onboarded_by_id (Sales employee id = 1)
    'sales_employee',              -- onboarded_by_type
    'S001',                         -- sales_employee_id
    NULL,                           -- parent_agent_id (NULL for parent)
    40.00,                          -- commission_cut (40% default)
    NULL,                           -- child_commission_cut (set later)
    10.00,                          -- parent_override_commission (10% default)
    NULL,                           -- child_override_commission (NULL for parent)
    'REF001',                       -- refer_code
    '123456789012',                 -- Aadhar number
    'ABCDE1234F',                   -- PAN number
    'HDFC Bank',                    -- Bank name
    'Raj Kumar',                    -- Account holder name
    'Mumbai Branch',                -- Branch name
    'HDFC0001234',                  -- IFSC code
    '1234567890123456',             -- Account number
    'pending'                       -- Status: pending until QC approves
);
-- Result: agent record created with id = 1
```

#### 4.3 `agent_documents` Table (Multiple Records)
```sql
-- Aadhar Document
INSERT INTO agent_documents (agent_id, document_type, document_path, status) 
VALUES (1, 'aadhar', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001/aadhar.jpg', 'pending');

-- PAN Document
INSERT INTO agent_documents (agent_id, document_type, document_path, status) 
VALUES (1, 'pan', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001/pan.jpg', 'pending');

-- Cancelled Cheque
INSERT INTO agent_documents (agent_id, document_type, document_path, status) 
VALUES (1, 'cancelled_cheque', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001/cheque.pdf', 'pending');

-- Passport Photo
INSERT INTO agent_documents (agent_id, document_type, document_path, status) 
VALUES (1, 'passport_photo', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001/photo.jpg', 'pending');
```

#### 4.4 Update `series_codes` Table
```sql
-- Increment usage count for refer code
UPDATE series_codes 
SET current_uses = current_uses + 1 
WHERE code = 'REF001';
```

### Key Points:
- ✅ Agent ID format: **S001-P001, S001-P002, S001-P003...** (up to S001-P999)
- ✅ Agent status is 'pending' (cannot login)
- ✅ All documents status is 'pending'
- ✅ Agent appears in QC dashboard for verification
- ✅ `users.status` is also 'pending' (prevents login)

---

## ✅ Step 5: QC Employee Verifies Parent Agent Documents

### Flow:
1. QC employee (QC001) logs in
2. Views QC dashboard → Sees pending agents
3. Reviews agent documents (Aadhar, PAN, Cheque, Photo)
4. QC can:
   - **Approve** all documents → Agent status becomes 'active'
   - **Reject** any document → Agent status remains 'pending' (with rejection reason)

### SQL Updates:

#### 5.1 Approve Documents
```sql
-- Update each document status
UPDATE agent_documents 
SET status = 'verified', 
    verified_by = 2,              -- QC employee id
    verified_at = NOW() 
WHERE agent_id = 1 
AND document_type IN ('aadhar', 'pan', 'cancelled_cheque', 'passport_photo');

-- Update agent status to 'active'
UPDATE agents 
SET status = 'active' 
WHERE id = 1;

-- Update user status to 'active' (allows login)
UPDATE users 
SET status = 'active' 
WHERE id = 3;
```

#### 5.2 Reject Document (Example)
```sql
-- Reject a specific document
UPDATE agent_documents 
SET status = 'rejected', 
    rejection_reason = 'Aadhar photo is unclear',
    verified_by = 2,
    verified_at = NOW() 
WHERE agent_id = 1 
AND document_type = 'aadhar';

-- Agent status remains 'pending' until all documents are verified
```

### Key Points:
- ✅ QC must verify ALL documents before agent can login
- ✅ Once all documents verified, agent status → 'active'
- ✅ User status → 'active' (enables login)
- ✅ Agent can now login

---

## 🔐 Step 6: Parent Agent Login

### Flow:
1. Parent agent (S001-P001) visits `/login`
2. Enters email and password
3. Backend validates:
   - Checks `users` table for email and password
   - Verifies `agents.status` is 'active'
   - Verifies `users.status` is 'active'
4. If valid, generates JWT tokens
5. Stores refresh token in `agents.refresh_token`
6. Redirects to `/dashboard` (agent dashboard)

### SQL Queries:
```sql
-- Step 1: Find user by email
SELECT u.id, u.user_type, u.email, u.password_hash, u.status, 
       a.agent_id, a.status as agent_status
FROM users u
JOIN agents a ON u.id = a.user_id
WHERE u.email = 'parent1@example.com' 
AND u.status = 'active'
AND a.status = 'active';

-- Step 2: Verify password
-- Step 3: Update refresh token
UPDATE agents 
SET refresh_token = 'jwt_refresh_token_here...' 
WHERE user_id = 3;
```

### Key Points:
- ✅ Agent can only login if status is 'active'
- ✅ Both `users.status` and `agents.status` must be 'active'
- ✅ Refresh token stored in `agents.refresh_token`

---

## 👤 Step 7: Child Agent Registration (Onboarded by Parent)

### Flow:
1. Parent agent (S001-P001) wants to onboard a child agent
2. Child agent visits `/register`
3. Fills registration form:
   - First Name, Last Name, Email, Password, Phone, City
   - Refer Code
   - **Parent Agent ID: S001-P001** (entered by child or auto-filled)
   - Bank Details
   - Documents
4. Backend:
   - Validates refer code
   - Generates agent ID: **S001-P001-C001** (or next: S001-P001-C002, etc.)
   - Creates user and agent records
   - Uploads documents
5. **Status:** 'pending' (cannot login until QC approves)

### SQL Tables Filled:

#### 7.1 `users` Table
```sql
INSERT INTO users (user_type, email, password_hash, phone, status) 
VALUES ('agent', 'child1@example.com', '$2y$10$hashedpassword...', '9876543230', 'pending');
-- Result: user_id = 4 (example)
```

#### 7.2 `agents` Table
```sql
INSERT INTO agents (
    user_id,
    agent_id,
    first_name,
    last_name,
    city,
    agent_level,
    onboarded_by_id,              -- Parent agent's ID (from agents table)
    onboarded_by_type,
    sales_employee_id,            -- S001 (inherited from parent)
    parent_agent_id,               -- S001-P001 (parent's agent_id)
    commission_cut,                -- Default 30% for child
    child_commission_cut,          -- NULL initially (set when onboarding grandchild)
    parent_override_commission,     -- NULL (not applicable)
    child_override_commission,      -- Default 10% (for grandchild sales)
    refer_code,
    aadhar_number,
    pan_number,
    bank_name,
    account_holder_name,
    branch_name,
    ifsc_code,
    account_number,
    status
) 
VALUES (
    4,                              -- user_id
    'S001-P001-C001',              -- Auto-generated agent ID
    'Amit',                         -- First name
    'Sharma',                       -- Last name
    'Delhi',                        -- City
    'child',                        -- Agent level
    1,                              -- onboarded_by_id (Parent agent id = 1)
    'parent_agent',                 -- onboarded_by_type
    'S001',                         -- sales_employee_id (inherited)
    'S001-P001',                    -- parent_agent_id
    30.00,                          -- commission_cut (30% default)
    NULL,                           -- child_commission_cut (set later)
    NULL,                           -- parent_override_commission (not applicable)
    10.00,                          -- child_override_commission (10% default)
    'REF001',                       -- refer_code
    '234567890123',                 -- Aadhar
    'BCDEF2345G',                   -- PAN
    'ICICI Bank',                   -- Bank name
    'Amit Sharma',                  -- Account holder
    'Delhi Branch',                 -- Branch
    'ICIC0002345',                  -- IFSC
    '2345678901234567',             -- Account number
    'pending'                       -- Status: pending
);
-- Result: agent record created with id = 2
```

#### 7.3 `agent_documents` Table
```sql
-- Similar to parent agent, create 4 document records
INSERT INTO agent_documents (agent_id, document_type, document_path, status) VALUES
(2, 'aadhar', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001/aadhar.jpg', 'pending'),
(2, 'pan', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001/pan.jpg', 'pending'),
(2, 'cancelled_cheque', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001/cheque.pdf', 'pending'),
(2, 'passport_photo', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001/photo.jpg', 'pending');
```

### Key Points:
- ✅ Agent ID format: **S001-P001-C001, S001-P001-C002...** (up to S001-P001-C999)
- ✅ `parent_agent_id` = 'S001-P001' (parent's agent_id)
- ✅ `sales_employee_id` = 'S001' (inherited from parent)
- ✅ Status is 'pending' until QC approves

---

## ✅ Step 8: QC Verifies Child Agent Documents

### Flow:
Same as Step 5 - QC verifies all documents and approves/rejects.

### SQL Updates:
```sql
-- Approve all documents
UPDATE agent_documents 
SET status = 'verified', verified_by = 2, verified_at = NOW() 
WHERE agent_id = 2;

-- Activate agent
UPDATE agents SET status = 'active' WHERE id = 2;
UPDATE users SET status = 'active' WHERE id = 4;
```

---

## 🔐 Step 9: Child Agent Login

### Flow:
Same as Step 6 - Child agent can login after QC approval.

---

## 👤 Step 10: Grandchild Agent Registration (Onboarded by Child)

### Flow:
1. Child agent (S001-P001-C001) wants to onboard a grandchild agent
2. Grandchild agent visits `/register`
3. Fills registration form with **Child Agent ID: S001-P001-C001**
4. Backend generates agent ID: **S001-P001-C001-GC001** (or next: S001-P001-C001-GC002, etc.)
5. Status: 'pending' until QC approves

### SQL Tables Filled:

#### 10.1 `users` Table
```sql
INSERT INTO users (user_type, email, password_hash, phone, status) 
VALUES ('agent', 'grandchild1@example.com', '$2y$10$hashedpassword...', '9876543240', 'pending');
-- Result: user_id = 5 (example)
```

#### 10.2 `agents` Table
```sql
INSERT INTO agents (
    user_id,
    agent_id,
    first_name,
    last_name,
    city,
    agent_level,
    onboarded_by_id,              -- Child agent's ID (from agents table)
    onboarded_by_type,
    sales_employee_id,            -- S001 (inherited)
    parent_agent_id,               -- S001-P001-C001 (child's agent_id)
    commission_cut,                -- Default 20% for grandchild
    child_commission_cut,          -- NULL (grandchild cannot onboard others)
    parent_override_commission,     -- NULL (not applicable)
    child_override_commission,      -- NULL (not applicable)
    refer_code,
    aadhar_number,
    pan_number,
    bank_name,
    account_holder_name,
    branch_name,
    ifsc_code,
    account_number,
    status
) 
VALUES (
    5,                              -- user_id
    'S001-P001-C001-GC001',        -- Auto-generated agent ID
    'Priya',                        -- First name
    'Patel',                        -- Last name
    'Bangalore',                    -- City
    'grandchild',                   -- Agent level
    2,                              -- onboarded_by_id (Child agent id = 2)
    'child_agent',                 -- onboarded_by_type
    'S001',                         -- sales_employee_id (inherited)
    'S001-P001-C001',              -- parent_agent_id (child's agent_id)
    20.00,                          -- commission_cut (20% default)
    NULL,                           -- child_commission_cut (grandchild cannot onboard)
    NULL,                           -- parent_override_commission
    NULL,                           -- child_override_commission
    'REF001',                       -- refer_code
    '345678901234',                 -- Aadhar
    'CDEFG3456H',                   -- PAN
    'Axis Bank',                     -- Bank name
    'Priya Patel',                  -- Account holder
    'Bangalore Branch',             -- Branch
    'UTIB0003456',                  -- IFSC
    '3456789012345678',             -- Account number
    'pending'                       -- Status: pending
);
-- Result: agent record created with id = 3
```

#### 10.3 `agent_documents` Table
```sql
-- Create 4 document records
INSERT INTO agent_documents (agent_id, document_type, document_path, status) VALUES
(3, 'aadhar', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001-GC001/aadhar.jpg', 'pending'),
(3, 'pan', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001-GC001/pan.jpg', 'pending'),
(3, 'cancelled_cheque', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001-GC001/cheque.pdf', 'pending'),
(3, 'passport_photo', 'https://s3.amazonaws.com/serveamigo-documents/agents/S001-P001-C001-GC001/photo.jpg', 'pending');
```

### Key Points:
- ✅ Agent ID format: **S001-P001-C001-GC001, S001-P001-C001-GC002...** (up to S001-P001-C001-GC999)
- ✅ `parent_agent_id` = 'S001-P001-C001' (child's agent_id)
- ✅ Grandchild cannot onboard other agents (only customers)

---

## ✅ Step 11: QC Verifies Grandchild Agent Documents

### Flow:
Same as previous verifications - QC approves all documents.

### SQL Updates:
```sql
-- Approve all documents
UPDATE agent_documents 
SET status = 'verified', verified_by = 2, verified_at = NOW() 
WHERE agent_id = 3;

-- Activate agent
UPDATE agents SET status = 'active' WHERE id = 3;
UPDATE users SET status = 'active' WHERE id = 5;
```

---

## 🔐 Step 12: Grandchild Agent Login

### Flow:
Same as previous logins - Grandchild agent can login after QC approval.

---

## 👤 Step 13: Customer Registration (Onboarded by Any Agent)

### Flow:
1. Any agent (Parent/Child/Grandchild) adds a customer
2. Agent fills customer form:
   - Full Name
   - Email
   - Phone Number
   - Date of Birth
   - Town
   - KYC Documents (Aadhar, PAN, Self Photo) - Optional at registration
3. Backend:
   - Generates customer ID based on agent ID: **S001-P001-CUST001** (or S001-P001-C001-CUST001, etc.)
   - Creates user record
   - Creates customer record
   - Uploads documents to S3 (if provided)
4. **Status:** Customer is 'active' immediately (can login)

### SQL Tables Filled:

#### 13.1 Customer Onboarded by Parent Agent (S001-P001)
```sql
-- users table
INSERT INTO users (user_type, email, password_hash, phone, status) 
VALUES ('customer', 'customer1@example.com', '$2y$10$hashedpassword...', '9876543250', 'active');
-- Result: user_id = 6 (example)

-- customers table
INSERT INTO customers (
    user_id,
    customer_id,
    full_name,
    date_of_birth,
    email,
    phone_number,
    town,
    onboarded_by_agent_id,        -- Agent's id (from agents table)
    onboarded_by_agent_code,       -- Agent's agent_id (S001-P001)
    aadhar_number,
    pan_number,
    aadhar_photo,
    pan_photo,
    self_photo,
    status
) 
VALUES (
    6,                              -- user_id
    'S001-P001-CUST001',           -- Auto-generated customer ID
    'Ravi Singh',                   -- Full name
    '1990-05-15',                   -- Date of birth
    'customer1@example.com',        -- Email
    '9876543250',                   -- Phone
    'Mumbai',                       -- Town
    1,                              -- onboarded_by_agent_id (Parent agent id = 1)
    'S001-P001',                    -- onboarded_by_agent_code
    '456789012345',                 -- Aadhar number
    'DEFGH4567I',                   -- PAN number
    'https://s3.amazonaws.com/serveamigo-documents/customers/S001-P001-CUST001/aadhar.jpg',  -- Aadhar photo
    'https://s3.amazonaws.com/serveamigo-documents/customers/S001-P001-CUST001/pan.jpg',       -- PAN photo
    'https://s3.amazonaws.com/serveamigo-documents/customers/S001-P001-CUST001/self_photo.jpg', -- Self photo
    'active'                        -- Status: active immediately
);
-- Result: customer record created with id = 1
```

#### 13.2 Customer Onboarded by Child Agent (S001-P001-C001)
```sql
-- Customer ID would be: S001-P001-C001-CUST001
INSERT INTO customers (
    user_id,
    customer_id,
    full_name,
    date_of_birth,
    email,
    phone_number,
    town,
    onboarded_by_agent_id,
    onboarded_by_agent_code,
    status
) 
VALUES (
    7,                              -- user_id
    'S001-P001-C001-CUST001',      -- Auto-generated customer ID
    'Sneha Verma',                  -- Full name
    '1992-08-20',                   -- Date of birth
    'customer2@example.com',        -- Email
    '9876543260',                   -- Phone
    'Delhi',                        -- Town
    2,                              -- onboarded_by_agent_id (Child agent id = 2)
    'S001-P001-C001',              -- onboarded_by_agent_code
    'active'                        -- Status: active
);
```

#### 13.3 Customer Onboarded by Grandchild Agent (S001-P001-C001-GC001)
```sql
-- Customer ID would be: S001-P001-C001-GC001-CUST001
INSERT INTO customers (
    user_id,
    customer_id,
    full_name,
    date_of_birth,
    email,
    phone_number,
    town,
    onboarded_by_agent_id,
    onboarded_by_agent_code,
    status
) 
VALUES (
    8,                              -- user_id
    'S001-P001-C001-GC001-CUST001', -- Auto-generated customer ID
    'Vikram Mehta',                 -- Full name
    '1995-12-10',                   -- Date of birth
    'customer3@example.com',        -- Email
    '9876543270',                   -- Phone
    'Bangalore',                    -- Town
    3,                              -- onboarded_by_agent_id (Grandchild agent id = 3)
    'S001-P001-C001-GC001',        -- onboarded_by_agent_code
    'active'                        -- Status: active
);
```

### Key Points:
- ✅ Customer ID format reflects agent hierarchy:
  - Parent: **S001-P001-CUST001**
  - Child: **S001-P001-C001-CUST001**
  - Grandchild: **S001-P001-C001-GC001-CUST001**
- ✅ Customer status is 'active' immediately (can login)
- ✅ Customer KYC documents stored in `customers` table (not separate table)
- ✅ QC can verify customer documents later (optional)

---

## 🔐 Step 14: Customer Login

### Flow:
1. Customer visits customer login page
2. Enters email and password
3. Backend validates:
   - Checks `users` table for email and password
   - Verifies `customers.status` is 'active'
   - Verifies `users.status` is 'active'
4. If valid, generates JWT tokens
5. Stores refresh token in `customers.refresh_token`
6. Redirects to customer dashboard

### SQL Queries:
```sql
-- Find customer by email
SELECT u.id, u.user_type, u.email, u.password_hash, u.status, 
       c.customer_id, c.status as customer_status
FROM users u
JOIN customers c ON u.id = c.user_id
WHERE u.email = 'customer1@example.com' 
AND u.status = 'active'
AND c.status = 'active';

-- Update refresh token
UPDATE customers 
SET refresh_token = 'jwt_refresh_token_here...' 
WHERE user_id = 6;
```

---

## 📊 Complete Table Summary

### Tables Filled by User Type:

| User Type | users | employees | agents | agent_documents | customers | series_codes |
|-----------|-------|-----------|--------|-----------------|-----------|--------------|
| Sales Employee | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| QC Employee | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Parent Agent | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ (update) |
| Child Agent | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ (update) |
| Grandchild Agent | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ (update) |
| Customer | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |

---

## 🔄 Status Flow Summary

### Employees:
- **Registration** → `users.status` = 'active', `employees` created → **Can Login Immediately**

### Agents:
- **Registration** → `users.status` = 'pending', `agents.status` = 'pending', `agent_documents.status` = 'pending' → **Cannot Login**
- **QC Approves** → `users.status` = 'active', `agents.status` = 'active', `agent_documents.status` = 'verified' → **Can Login**

### Customers:
- **Registration** → `users.status` = 'active', `customers.status` = 'active' → **Can Login Immediately**

---

## ✅ Verification Checklist

### Before Agent Can Login:
- [ ] All 4 documents uploaded (`agent_documents` table has 4 records)
- [ ] All documents verified by QC (`agent_documents.status` = 'verified')
- [ ] Agent status is 'active' (`agents.status` = 'active')
- [ ] User status is 'active' (`users.status` = 'active')

### Before Employee Can Login:
- [ ] Employee record created in `employees` table
- [ ] User record created in `users` table
- [ ] User status is 'active' (`users.status` = 'active')
- [ ] No KYC approval needed

### Before Customer Can Login:
- [ ] Customer record created in `customers` table
- [ ] User record created in `users` table
- [ ] User status is 'active' (`users.status` = 'active')
- [ ] Customer status is 'active' (`customers.status` = 'active')

---

## 🎯 Key Takeaways

1. **Employees (Sales/QC):** No KYC needed, can login immediately
2. **Agents:** Must wait for QC approval of all documents before login
3. **Customers:** Can login immediately after registration
4. **ID Generation:** Hierarchical IDs reflect onboarding relationship
5. **Status Management:** Both `users.status` and entity-specific status must be 'active' for login
6. **Document Verification:** Only agents require document verification (4 documents)
7. **Customer Documents:** Stored in `customers` table, not separate table

---

This completes the authentication and registration flow for all user types in ServeAmigo!

