# ServeAmigo Backend Architecture

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [User Journeys](#user-journeys)
3. [Database Schema](#database-schema)
4. [Commission Structure](#commission-structure)
5. [Payment Flow (Razorpay)](#payment-flow-razorpay)
6. [Series Code System](#series-code-system)
7. [API Endpoints](#api-endpoints)

---

## 🎯 System Overview

### User Types:
1. **Customers** - End users who purchase plans
2. **Agents** - Hierarchical structure:
   - **Parent Agents** (S001-P001) - Onboarded by Sales
   - **Child Agents** (S001-P001-C001) - Onboarded by Parent
   - **Grandchild Agents** (S001-P001-C001-GC001) - Onboarded by Child
3. **Employees**:
   - **Sales Employees** (S001-S999) - Onboard parent agents
   - **QC Employees** (QC001-QC999) - Quality control and verification

### Plans:
- **Uno**: ₹499
- **Smart**: ₹2499
- **Advantage**: ₹3499
- **Signature**: ₹3999

---

## 🚀 User Journeys

### 1. Customer Journey
```
1. Agent adds customer (basic details)
   ↓
2. Customer selects plan (Uno/Smart/Advantage/Signature)
   ↓
3. Payment via Razorpay
   ↓
4. Customer account created
   ↓
5. Customer can add policies (Health, Motor, Life, etc.)
   ↓
6. Commission distributed to agent hierarchy
```

### 2. Agent Journey

#### Parent Agent (Onboarded by Sales):
```
1. Sales employee (S001) onboards parent agent
   ↓
2. Parent gets ID: S001-P001
   ↓
3. Parent can:
   - Add customers
   - Onboard child agents
   - Earn commission from customers (commissionCut%)
   - Earn commission from child distributors
```

#### Child Agent (Onboarded by Parent):
```
1. Parent agent (S001-P001) onboards child agent
   ↓
2. Child gets ID: S001-P001-C001
   ↓
3. Child can:
   - Add customers
   - Onboard grandchild agents
   - Earn commission from customers
   - Earn commission from grandchild distributors
   - Parent gets override commission
```

#### Grandchild Agent (Onboarded by Child):
```
1. Child agent (S001-P001-C001) onboards grandchild agent
   ↓
2. Grandchild gets ID: S001-P001-C001-GC001
   ↓
3. Grandchild can:
   - Add customers
   - Earn commission from customers only
   - Cannot onboard others
```

### 3. Employee Journey

#### Sales Employee:
```
1. Login with email/password/department
   ↓
2. View dashboard (parent agents, sales, performance)
   ↓
3. Onboard parent agents
   ↓
4. Set commission cuts (5-30%, multiples of 5)
   ↓
5. View analytics and reports
```

#### QC Employee:
```
1. Login with email/password/department
   ↓
2. View distributor portfolio
   ↓
3. Verify documents (Aadhar, PAN, Bank, etc.)
   ↓
4. Approve/Reject documents
   ↓
5. View customer portfolio
```

---

## 💾 Database Schema

### 1. **users** (Base table for all user types)
```sql
CREATE TABLE users (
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
);
```

### 2. **employees**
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
    password VARCHAR(255), -- Additional password field (users table also has password_hash)
    refresh_token VARCHAR(500) NULL, -- JWT refresh token
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_employee_id (employee_id),
    INDEX idx_email (email),
    INDEX idx_refresh_token (refresh_token)
);
```

### 3. **agents**
```sql
CREATE TABLE agents (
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
);
```

### 4. **agent_documents**
```sql
CREATE TABLE agent_documents (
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
);
```

### 5. **customers**
```sql
CREATE TABLE customers (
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
);
```

### 6. **plans**
```sql
CREATE TABLE plans (
    id INT PRIMARY KEY AUTO_INCREMENT,
    plan_code VARCHAR(50) UNIQUE NOT NULL, -- uno, smart, advantage, signature
    plan_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    features JSON, -- Store features as JSON array
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. **customer_subscriptions**
```sql
CREATE TABLE customer_subscriptions (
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
);
```

### 8. **transactions**
```sql
CREATE TABLE transactions (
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
);
```

### 9. **commissions**
```sql
CREATE TABLE commissions (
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
);
```

### 10. **policies**
```sql
CREATE TABLE policies (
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
);
```

### 11. **series_codes** (Referral Codes)
```sql
CREATE TABLE series_codes (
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
);
```

### 12. **leads**
```sql
CREATE TABLE leads (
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
);
```

### 13. **commission_history** (Tracks all commission percentage changes)
```sql
CREATE TABLE commission_history (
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
);
```

---

## 💰 Commission Structure

### Commission Distribution Model:

**Fixed Rule:** Company always gets **60%** of every sale. The remaining **40%** is distributed among the agent hierarchy.

### Commission Setup:

1. **Sales Person → Parent Agent:**
   - Sales person sets parent's commission: **40%** (of total sale)
   - Company gets: **60%** (fixed, always)

2. **Parent Agent → Child Agent:**
   - When parent onboards child, parent decides how to split their **40%**
   - Example: Parent gives child **30%**, keeps **10%** for themselves
   - On child's sales:
     - Child gets: **30%**
     - Parent gets: **10%** (from parent's share)
     - Company gets: **60%** (fixed)

3. **Child Agent → Grandchild Agent:**
   - When child onboards grandchild, child decides how to split their **30%**
   - Example: Child gives grandchild **20%**, keeps **10%** for themselves
   - On grandchild's sales:
     - Grandchild gets: **20%**
     - Child gets: **10%** (from child's share)
     - Parent gets: **10%** (fixed, from parent's share)
     - Company gets: **60%** (fixed)

### Commission Calculation Examples:

#### Example 1: Customer buys through Parent Agent (₹3999)
- **Parent's direct sale:**
  - Parent: ₹3999 × 40% = **₹1,599.60**
  - Company: ₹3999 × 60% = **₹2,399.40**

#### Example 2: Customer buys through Child Agent (₹3999)
- **Child's sale (Parent gets override):**
  - Child: ₹3999 × 30% = **₹1,199.70**
  - Parent: ₹3999 × 10% = **₹399.90** (override from parent's share)
  - Company: ₹3999 × 60% = **₹2,399.40**

#### Example 3: Customer buys through Grandchild Agent (₹3999)
- **Grandchild's sale (Child & Parent get override):**
  - Grandchild: ₹3999 × 20% = **₹799.80**
  - Child: ₹3999 × 10% = **₹399.90** (override from child's share)
  - Parent: ₹3999 × 10% = **₹399.90** (override from parent's share)
  - Company: ₹3999 × 60% = **₹2,399.40**

### Database Fields Required:

Each agent needs to store:
- `commission_cut` - Their own commission percentage (40% for parent, 30% for child, 20% for grandchild)
- `child_commission_cut` - What they give to their child (30% for parent, 20% for child)
- `parent_override_commission` - What parent gets from child's sales (10% for parent)
- `child_override_commission` - What child gets from grandchild's sales (10% for child)

### Commission Distribution Logic:

```php
// When customer purchases through an agent:
$totalAmount = 3999;
$companyShare = $totalAmount * 0.60; // Always 60%

if ($agentLevel === 'parent') {
    $parentCommission = $totalAmount * ($parentCommissionCut / 100); // 40%
} 
else if ($agentLevel === 'child') {
    $childCommission = $totalAmount * ($childCommissionCut / 100); // 30%
    $parentOverride = $totalAmount * ($parentOverrideCommission / 100); // 10%
}
else if ($agentLevel === 'grandchild') {
    $grandchildCommission = $totalAmount * ($grandchildCommissionCut / 100); // 20%
    $childOverride = $totalAmount * ($childOverrideCommission / 100); // 10%
    $parentOverride = $totalAmount * ($parentOverrideCommission / 100); // 10%
}
```

### Key Points:

1. **Company always gets 60%** - This is fixed and never changes
2. **Parent's 40% is split** - Parent decides how much to give child (e.g., 30% to child, 10% to self)
3. **Child's 30% is split** - Child decides how much to give grandchild (e.g., 20% to grandchild, 10% to self)
4. **Override commissions** - Parent/Child get fixed override percentages on their distributor's sales
5. **Direct sales** - Agent gets their full commission percentage (40%, 30%, or 20%)
6. **Distributor sales** - Agent gets their override percentage (10% for parent, 10% for child)

---

## 💳 Payment Flow (Razorpay)

### Step-by-Step Flow:

1. **Create Order** (Frontend → Backend):
   ```
   POST /api/payments/create-order
   {
     "customer_id": 123,
     "plan_id": 4,
     "amount": 3999
   }
   
   Response:
   {
     "order_id": "order_xyz123",
     "amount": 3999,
     "currency": "INR",
     "key": "rzp_test_xxx" // Razorpay key
   }
   ```

2. **Frontend Payment** (Razorpay Checkout):
   - User completes payment on Razorpay
   - Razorpay returns payment_id and signature

3. **Verify Payment** (Frontend → Backend):
   ```
   POST /api/payments/verify
   {
     "razorpay_order_id": "order_xyz123",
     "razorpay_payment_id": "pay_abc456",
     "razorpay_signature": "signature_xyz",
     "customer_id": 123,
     "plan_id": 4
   }
   ```

4. **Backend Verification**:
   - Verify signature using Razorpay secret
   - Create transaction record
   - Create customer_subscription
   - Distribute commissions
   - Update customer status

5. **Webhook** (Razorpay → Backend):
   ```
   POST /api/payments/webhook
   {
     "event": "payment.captured",
     "payload": {
       "payment": {
         "id": "pay_abc456",
         "order_id": "order_xyz123",
         "amount": 3999,
         "status": "captured"
       }
     }
   }
   ```

---

## 🔑 Series Code System

### Series Code Types:

1. **Referral Codes** (REF001, REF002, etc.):
   - Used during agent registration
   - Validates agent eligibility
   - Can have max uses limit

2. **Promotional Codes** (AMIGO2024, etc.):
   - Marketing campaigns
   - Can apply discounts or special offers

### Flow:
1. Admin/Employee creates series code
2. Agent enters code during registration
3. Backend validates code:
   - Check if code exists
   - Check if code is active
   - Check if code has reached max uses
   - Check if code is within validity period
4. If valid, agent registration proceeds
5. Increment code usage count

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register/agent
POST   /api/auth/register/employee
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
```

### Employees
```
GET    /api/employees/sales/dashboard
GET    /api/employees/sales/parent-agents
POST   /api/employees/sales/onboard-agent
PUT    /api/employees/sales/update-commission/:agentId
GET    /api/employees/sales/commission-history/:agentId
GET    /api/employees/qc/distributors
GET    /api/employees/qc/customers
POST   /api/employees/qc/verify-document
```

### Agents
```
GET    /api/agents/profile
PUT    /api/agents/profile
GET    /api/agents/dashboard
GET    /api/agents/customers
GET    /api/agents/referrals
GET    /api/agents/commission-history
GET    /api/agents/commission-change-history
POST   /api/agents/onboard-agent
PUT    /api/agents/update-child-commission/:childAgentId
```

### Customers
```
POST   /api/customers
GET    /api/customers/:id
GET    /api/customers/by-id/:customerId
PUT    /api/customers/:id
GET    /api/customers/:id/policies
POST   /api/customers/:id/policies
```

### Plans & Payments
```
GET    /api/plans
GET    /api/plans/:id
POST   /api/payments/create-order
POST   /api/payments/verify
POST   /api/payments/webhook
```

### Series Codes
```
GET    /api/series-codes
POST   /api/series-codes
GET    /api/series-codes/validate/:code
```

### Leads
```
GET    /api/leads
POST   /api/leads
PUT    /api/leads/:id
DELETE /api/leads/:id
```

### Commissions
```
GET    /api/commissions
GET    /api/commissions/agent/:agentId
GET    /api/commissions/pending
POST   /api/commissions/approve/:id
```

---

## 📝 PHP API Implementation Structure

```
/api/
  ├── config/
  │   ├── database.php
  │   └── razorpay.php
  ├── auth/
  │   ├── register.php
  │   ├── login.php
  │   └── logout.php
  ├── employees/
  │   ├── sales/
  │   └── qc/
  ├── agents/
  ├── customers/
  ├── payments/
  ├── commissions/
  └── series-codes/
```

---

## 🔐 Security Considerations

1. **Password Hashing**: Use `password_hash()` and `password_verify()`
2. **JWT Tokens**: For session management
3. **CORS**: Configure for frontend domain
4. **Input Validation**: Sanitize all inputs
5. **SQL Injection**: Use prepared statements
6. **Razorpay Signature**: Always verify webhook signatures
7. **Rate Limiting**: Prevent abuse
8. **File Uploads**: Validate file types and sizes

---

## 📊 Key Business Rules

1. **Agent Hierarchy**: 
   - Sales → Parent → Child → Grandchild
   - Cannot skip levels

2. **Commission**:
   - Minimum: 5%
   - Maximum: 30%
   - Must be multiple of 5

3. **Payment**:
   - All payments via Razorpay
   - Commissions distributed only after payment confirmation

4. **Document Verification**:
   - Only QC employees can verify
   - Agent status changes to 'active' only after all documents verified

5. **Series Codes**:
   - Required for agent registration
   - Can be reused (if max_uses not set)
   - Must be within validity period

---

This architecture provides a complete backend foundation for your ServeAmigo platform!

