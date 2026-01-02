# ServeAmigo Backend Implementation Guide

## 📋 Overview

This guide provides a step-by-step approach to implementing the ServeAmigo backend system. It covers database setup, authentication, transaction processing, and commission tracking.

---

## 🎯 Step 1: Database Tables Implementation and Mapping

### 1.1 Prerequisites

**Technologies Required:**
- **MySQL/MariaDB** (version 5.7+ or 8.0+)
- **phpMyAdmin** (optional, for GUI management) or **MySQL Workbench**
- **Command Line Access** to MySQL

**Dependencies:**
- MySQL server installed and running
- PHP PDO extension enabled
- Database user with CREATE, ALTER, INSERT, UPDATE, DELETE permissions

### 1.2 Implementation Steps

#### Step 1.2.1: Create Database
1. Create a new database named `serveamigo`
2. Set character set to `utf8mb4` and collation to `utf8mb4_unicode_ci` (for proper Unicode support)

#### Step 1.2.2: Create Tables in Order
**Important:** Tables must be created in this specific order due to foreign key dependencies:

1. **users** (Base table - no dependencies)
2. **employees** (depends on: users)
3. **agents** (depends on: users)
4. **agent_documents** (depends on: agents)
5. **customers** (depends on: users, agents)
6. **plans** (No dependencies - standalone)
7. **customer_subscriptions** (depends on: customers, plans)
8. **transactions** (depends on: customer_subscriptions, customers, agents)
9. **commissions** (depends on: transactions, agents)
10. **policies** (depends on: customers)
11. **series_codes** (No dependencies - standalone)
12. **leads** (depends on: agents)
13. **commission_history** (depends on: agents)

#### Step 1.2.3: Table Mapping Strategy

**User Type Mapping:**
- `users` table stores base authentication (email, password_hash, user_type)
- `employees` table extends users for Sales/QC employees
- `agents` table extends users for Parent/Child/Grandchild agents
- `customers` table extends users for customers

**Relationship Mapping:**
- One `user` → One `employee` OR One `agent` OR One `customer`
- One `agent` → Many `customers` (onboarded_by_agent_id)
- One `agent` → Many `agent_documents`
- One `customer` → Many `customer_subscriptions`
- One `customer_subscription` → One `transaction`
- One `transaction` → Many `commissions` (one per agent in hierarchy)

**Hierarchical Mapping:**
- `agents.sales_employee_id` → Links to `employees.employee_id` (S001, S002, etc.)
- `agents.parent_agent_id` → Links to `agents.agent_id` (S001-P001, etc.)
- `agents.onboarded_by_id` → Links to `agents.id` or `employees.id`
- `commissions.agent_id` → Links to `agents.id` (for commission recipients)

### 1.4 Indexes Strategy

**Critical Indexes to Create:**
- `email` fields (for login lookups)
- `agent_id`, `employee_id`, `customer_id` (for fast lookups)
- `refresh_token` fields (for token validation)
- `onboarded_by_agent_id` (for customer/agent queries)
- `parent_agent_id`, `sales_employee_id` (for hierarchy traversal)
- `payment_status`, `status` fields (for filtering)

### 1.5 Data Validation Rules

**Before Inserting Data:**
- Validate email format
- Validate phone number format (10 digits for India)
- Validate Aadhar (12 digits)
- Validate PAN (10 characters, alphanumeric)
- Validate commission percentages (5-30%, multiples of 5)
- Validate agent ID format (regex pattern matching)
- Validate customer ID format (must match agent hierarchy)

---

## 🔐 Step 2: Authentication Implementation

### 2.1 Prerequisites

**Technologies Required:**
- **PHP 7.4+** (8.0+ recommended)
- **JWT Library** (firebase/php-jwt or similar)
- **AWS SDK for PHP** (for S3 integration)
- **Composer** (PHP dependency manager)

**Dependencies to Install:**
```bash
composer require firebase/php-jwt
composer require aws/aws-sdk-php
composer require vlucas/phpdotenv
```

**Additional PHP Extensions:**
- `openssl` (for JWT signing)
- `json` (for JSON encoding/decoding)
- `curl` (for AWS SDK)
- `mbstring` (for string operations)

### 2.2 Authentication Flow

#### 2.2.1 Employee Authentication
**Flow:**
1. User submits email + password + department
2. Backend validates credentials against `users` and `employees` tables
3. Check if employee belongs to selected department
4. Generate JWT access token (short-lived, 15-30 minutes)
5. Generate JWT refresh token (long-lived, 7-30 days)
6. Store refresh token in `employees.refresh_token`
7. Return tokens to frontend

**Security Considerations:**
- Hash passwords using `password_hash()` with `PASSWORD_DEFAULT`
- Verify passwords using `password_verify()`
- Store refresh tokens securely (hashed or encrypted)
- Implement token rotation (new refresh token on each use)
- Set secure HTTP-only cookies (if using cookies)

#### 2.2.2 Agent Authentication
**Flow:**
1. User submits email + password
2. Backend validates against `users` and `agents` tables
3. Check agent status (must be 'active', not 'pending' or 'rejected')
4. Generate JWT tokens
5. Store refresh token in `agents.refresh_token`
6. Return agent profile data with tokens

**Additional Checks:**
- Verify agent documents are verified (if required)
- Check if agent is suspended

#### 2.2.3 Customer Authentication
**Flow:**
1. Customer submits email + password (or phone + OTP for first-time login)
2. Validate against `users` and `customers` tables
3. Generate JWT tokens
4. Store refresh token in `customers.refresh_token`
5. Return customer profile with tokens

**Special Cases:**
- First-time login might use OTP verification
- Password reset flow via email/phone

### 2.3 JWT Token Structure

**Access Token Payload:**
```json
{
  "user_id": 123,
  "user_type": "agent|sales_employee|qc_employee|customer",
  "email": "user@example.com",
  "agent_id": "S001-P001" (if agent),
  "employee_id": "S001" (if employee),
  "iat": 1234567890,
  "exp": 1234567890
}
```

**Refresh Token:**
- Stored in database (hashed)
- Used to generate new access tokens
- Longer expiration time
- Can be revoked (set to NULL in database)

### 2.4 Static Images Storage in S3

#### 2.4.1 AWS S3 Setup
**Prerequisites:**
- AWS Account
- S3 Bucket created
- IAM User with S3 permissions
- Access Key ID and Secret Access Key

**Bucket Configuration:**
- Create bucket: `serveamigo-documents` (or similar)
- Enable versioning (optional, for document history)
- Set CORS policy (for frontend uploads)
- Configure lifecycle rules (optional, for old file cleanup)

**Folder Structure in S3:**
```
serveamigo-documents/
├── agents/
│   ├── {agent_id}/
│   │   ├── aadhar.jpg
│   │   ├── pan.jpg
│   │   ├── cancelled_cheque.pdf
│   │   └── passport_photo.jpg
├── customers/
│   ├── {customer_id}/
│   │   ├── aadhar.jpg
│   │   ├── pan.jpg
│   │   ├── self_photo.jpg
│   │   └── policies/
│   │       └── policy_document.pdf
└── employees/
    └── {employee_id}/
        └── profile_photo.jpg
```

#### 2.4.2 File Upload Flow
**For Agent Documents:**
1. Frontend uploads file (multipart/form-data)
2. Backend validates file:
   - File type (JPG, PNG, PDF)
   - File size (max 5MB per file)
   - File dimensions (for photos)
3. Generate unique filename (UUID or timestamp-based)
4. Upload to S3 using AWS SDK
5. Get S3 URL (public or presigned URL)
6. Store S3 URL in `agent_documents.document_path`
7. Return document ID and URL to frontend

**For Customer KYC:**
1. Similar flow as agent documents
2. Store paths in `customers` table:
   - `aadhar_photo` → S3 URL
   - `pan_photo` → S3 URL
   - `self_photo` → S3 URL

#### 2.4.3 S3 URL Storage Strategy
**Options:**
1. **Public URLs:** Make files publicly accessible (simple, but less secure)
2. **Presigned URLs:** Generate temporary URLs (expire after X hours/days)
3. **Private URLs:** Keep private, generate presigned URLs on-demand

**Recommended:** Use presigned URLs for sensitive documents (Aadhar, PAN)

### 2.5 Environment Variables

**Required `.env` file:**
```
DB_HOST=localhost
DB_NAME=serveamigo
DB_USER=root
DB_PASS=your_password

JWT_SECRET=your_secret_key_here_min_32_chars
JWT_ACCESS_EXPIRY=1800  # 30 minutes in seconds
JWT_REFRESH_EXPIRY=604800  # 7 days in seconds

AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
AWS_S3_BUCKET=serveamigo-documents

RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret
```

---

## 💳 Step 3: Transaction Code for Commission Calculation

### 3.1 Prerequisites

**Technologies Required:**
- **Razorpay PHP SDK** (for payment processing)
- **PHP PDO** (for database transactions)
- **Composer** (for Razorpay SDK)

**Dependencies to Install:**
```bash
composer require razorpay/razorpay-php
```

**Razorpay Setup:**
- Create Razorpay account
- Get API Key ID and Secret
- Configure webhook URL in Razorpay dashboard
- Test with Razorpay test keys first

### 3.2 Transaction Flow

#### 3.2.1 Payment Initiation
**Steps:**
1. Customer selects plan (Uno/Smart/Advantage/Signature)
2. Frontend calls `/api/payments/create-order`
3. Backend:
   - Validates customer exists
   - Gets plan details from `plans` table
   - Creates Razorpay order via SDK
   - Returns order_id, amount, currency, Razorpay key to frontend

#### 3.2.2 Payment Processing
**Steps:**
1. Frontend opens Razorpay checkout
2. Customer completes payment
3. Razorpay returns payment_id and signature
4. Frontend calls `/api/payments/verify`
5. Backend:
   - Verifies Razorpay signature
   - Fetches payment details from Razorpay API
   - Checks payment status (must be 'captured')
   - Creates database transaction record

#### 3.2.3 Transaction Record Creation
**Steps:**
1. Insert into `customer_subscriptions`:
   - customer_id, plan_id, amount
   - razorpay_order_id, razorpay_payment_id, razorpay_signature
   - payment_status = 'completed'
   - start_date, renewal_date
2. Insert into `transactions`:
   - customer_subscription_id
   - customer_id, agent_id (who onboarded customer)
   - amount, payment_status = 'completed'
   - razorpay details
   - commission_distributed = FALSE (initially)

### 3.3 Commission Calculation Logic

#### 3.3.1 Commission Distribution Rules
**Fixed Rule:** Company always gets 60% of transaction amount

**Remaining 40% Distribution:**
- **Parent Agent Sale:**
  - Parent gets: `commission_cut%` (e.g., 40%)
  - Company gets: 60% (fixed)

- **Child Agent Sale:**
  - Child gets: `child_commission_cut%` (e.g., 30%)
  - Parent gets: `parent_override_commission%` (e.g., 10%)
  - Company gets: 60% (fixed)

- **Grandchild Agent Sale:**
  - Grandchild gets: `commission_cut%` (e.g., 20%)
  - Child gets: `child_override_commission%` (e.g., 10%)
  - Parent gets: `parent_override_commission%` (e.g., 10%)
  - Company gets: 60% (fixed)

#### 3.3.2 Commission Calculation Steps
**For Each Transaction:**
1. Get transaction details (amount, agent_id)
2. Get agent details from `agents` table:
   - agent_level (parent/child/grandchild)
   - commission_cut
   - child_commission_cut
   - parent_override_commission
   - child_override_commission
   - parent_agent_id (for hierarchy traversal)
3. Calculate direct commission for the agent who made the sale
4. If agent is child/grandchild, calculate override commissions for parents
5. Insert commission records into `commissions` table:
   - transaction_id
   - agent_id (recipient)
   - agent_level
   - commission_type ('direct' or 'override')
   - base_amount (transaction amount)
   - commission_percentage
   - commission_amount (calculated)
   - status = 'approved'
6. Mark transaction as `commission_distributed = TRUE`

#### 3.3.3 Hierarchy Traversal
**For Child Agent Sale:**
1. Get child agent's `parent_agent_id`
2. Look up parent agent in `agents` table
3. Get parent's `parent_override_commission`
4. Calculate parent's override commission
5. Insert commission record for parent

**For Grandchild Agent Sale:**
1. Get grandchild's `parent_agent_id` (which is child's agent_id)
2. Look up child agent
3. Get child's `child_override_commission`
4. Calculate child's override commission
5. Get child's `parent_agent_id` (which is parent's agent_id)
6. Look up parent agent
7. Get parent's `parent_override_commission`
8. Calculate parent's override commission
9. Insert commission records for both child and parent

### 3.4 Database Transaction Safety

**Use Database Transactions:**
- Wrap payment verification and commission distribution in a single transaction
- If any step fails, rollback all changes
- Ensure data consistency

**Transaction Flow:**
```
BEGIN TRANSACTION
  → Create customer_subscription
  → Create transaction record
  → Calculate and insert commissions
  → Update transaction.commission_distributed = TRUE
COMMIT
```

**Error Handling:**
- If Razorpay verification fails → Rollback
- If commission calculation fails → Rollback
- If database insert fails → Rollback
- Log all errors for debugging

### 3.5 Webhook Handling

**Razorpay Webhook:**
- Configure webhook URL in Razorpay dashboard
- Razorpay sends POST requests for payment events
- Events to handle:
  - `payment.captured` → Process transaction
  - `payment.failed` → Mark transaction as failed
  - `payment.refunded` → Reverse commissions (if needed)

**Webhook Security:**
- Verify webhook signature using Razorpay secret
- Only process verified webhooks
- Implement idempotency (check if transaction already processed)

---

## 📊 Step 4: Commission History Tracking

### 4.1 Prerequisites

**Technologies Required:**
- Same as Step 3 (PHP, PDO, Database)

**No Additional Dependencies Required**

### 4.2 Commission Change Tracking

#### 4.2.1 When to Record Changes
**Record in `commission_history` table when:**
1. Sales employee changes parent agent's commission
2. Parent agent changes child agent's commission
3. Child agent changes grandchild agent's commission
4. Any commission percentage is updated

#### 4.2.2 Change Types
**`change_type` Enum Values:**
- `direct_commission` → Agent's own commission changed
- `child_commission` → What agent gives to child changed
- `parent_override` → Parent override commission changed
- `child_override` → Child override commission changed

#### 4.2.3 Recording Commission Changes
**For Each Change:**
1. Get current commission value from `agents` table
2. Validate new commission value:
   - Must be between 5% and 30%
   - Must be multiple of 5
   - For child/grandchild: Must not exceed parent's commission
3. Update `agents` table with new commission
4. Insert record into `commission_history`:
   - agent_id (whose commission changed)
   - change_type
   - old_value (previous percentage)
   - new_value (new percentage)
   - changed_by_type ('sales_employee', 'parent_agent', 'child_agent')
   - changed_by_id (ID of who made the change)
   - changed_by_agent_id (Agent ID for reference, e.g., S001-P001)
   - reason (optional text explaining why)
   - effective_from (timestamp)
   - created_at (timestamp)

### 4.3 Authorization Rules

**Who Can Change What:**
- **Sales Employee:**
  - Can change parent agent's `commission_cut`
  - Cannot change child/grandchild commissions directly

- **Parent Agent:**
  - Can change their child agent's `child_commission_cut`
  - Can change their child agent's `parent_override_commission`
  - Cannot change their own commission (only sales can)

- **Child Agent:**
  - Can change their grandchild agent's `child_commission_cut`
  - Can change their grandchild agent's `child_override_commission`
  - Cannot change their own commission (only parent can)

### 4.4 Commission History Queries

**Common Queries Needed:**
1. **Get all changes for an agent:**
   - SELECT * FROM commission_history WHERE agent_id = ?

2. **Get changes made by a specific user:**
   - SELECT * FROM commission_history WHERE changed_by_id = ?

3. **Get changes for a specific change type:**
   - SELECT * FROM commission_history WHERE agent_id = ? AND change_type = ?

4. **Get recent changes:**
   - SELECT * FROM commission_history ORDER BY created_at DESC LIMIT 50

### 4.5 Audit Trail Benefits

**Why Track Commission History:**
- **Transparency:** Agents can see why their commission changed
- **Dispute Resolution:** Historical record for resolving conflicts
- **Compliance:** Audit trail for financial records
- **Analytics:** Track commission trends over time
- **Accountability:** Know who changed what and when

---

## 🛠️ Technology Stack Summary

### Core Technologies
- **Backend Language:** PHP 7.4+ (8.0+ recommended)
- **Database:** MySQL 5.7+ or MariaDB 10.3+
- **Web Server:** Apache or Nginx
- **Package Manager:** Composer

### Required PHP Libraries
- `firebase/php-jwt` - JWT token generation/validation
- `aws/aws-sdk-php` - AWS S3 integration
- `razorpay/razorpay-php` - Payment processing
- `vlucas/phpdotenv` - Environment variable management

### Required PHP Extensions
- `pdo_mysql` - Database connectivity
- `openssl` - JWT signing, encryption
- `json` - JSON encoding/decoding
- `curl` - HTTP requests (AWS SDK, Razorpay)
- `mbstring` - String operations
- `fileinfo` - File type validation

### External Services
- **AWS S3** - Document storage
- **Razorpay** - Payment gateway
- **Email Service** (optional) - For OTP, notifications (SendGrid, AWS SES, etc.)

---

## 📝 Implementation Checklist

### Phase 1: Database Setup
- [ ] Install MySQL/MariaDB
- [ ] Create database `serveamigo`
- [ ] Create all 13 tables in correct order
- [ ] Add all indexes
- [ ] Test foreign key constraints
- [ ] Insert sample data for testing

### Phase 2: Authentication
- [ ] Install Composer dependencies
- [ ] Set up `.env` file
- [ ] Create JWT utility functions
- [ ] Implement employee login
- [ ] Implement agent login
- [ ] Implement customer login
- [ ] Set up AWS S3 bucket
- [ ] Implement file upload to S3
- [ ] Test authentication flows

### Phase 3: Transactions & Commissions
- [ ] Install Razorpay SDK
- [ ] Set up Razorpay account
- [ ] Implement payment order creation
- [ ] Implement payment verification
- [ ] Implement commission calculation logic
- [ ] Implement commission distribution
- [ ] Set up webhook handler
- [ ] Test payment flow end-to-end

### Phase 4: Commission History
- [ ] Implement commission change tracking
- [ ] Add authorization checks
- [ ] Create commission history API endpoints
- [ ] Test commission change flows
- [ ] Verify audit trail

### Phase 5: Testing & Deployment
- [ ] Unit test all functions
- [ ] Integration test payment flow
- [ ] Test commission calculations with various scenarios
- [ ] Load testing
- [ ] Security audit
- [ ] Deploy to production

---

## 🔒 Security Best Practices

1. **Password Security:**
   - Always hash passwords (never store plain text)
   - Use `password_hash()` with `PASSWORD_DEFAULT`
   - Implement password strength requirements

2. **JWT Security:**
   - Use strong secret key (min 32 characters)
   - Set appropriate expiration times
   - Implement token rotation
   - Validate tokens on every request

3. **Database Security:**
   - Use prepared statements (prevent SQL injection)
   - Limit database user permissions
   - Enable SSL for database connections (production)

4. **File Upload Security:**
   - Validate file types (whitelist, not blacklist)
   - Validate file sizes
   - Scan for malware (optional)
   - Store files outside web root or use S3

5. **API Security:**
   - Implement CORS properly
   - Rate limiting (prevent abuse)
   - Input validation and sanitization
   - HTTPS only (production)

6. **Payment Security:**
   - Always verify Razorpay signatures
   - Never trust client-side payment data
   - Implement idempotency for webhooks
   - Log all payment events

---

## 📚 Additional Resources

### Documentation Links
- **PHP PDO:** https://www.php.net/manual/en/book.pdo.php
- **JWT:** https://jwt.io/
- **AWS S3 PHP SDK:** https://docs.aws.amazon.com/sdk-for-php/
- **Razorpay PHP SDK:** https://razorpay.com/docs/payments/server-integration/php/
- **Composer:** https://getcomposer.org/doc/

### Testing Tools
- **Postman** - API testing
- **MySQL Workbench** - Database management
- **Razorpay Test Mode** - Payment testing
- **AWS S3 Console** - File management

---

This guide provides the roadmap for implementing your ServeAmigo backend. Follow each step sequentially, and test thoroughly before moving to the next phase.

