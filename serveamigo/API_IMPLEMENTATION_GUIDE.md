# PHP API Implementation Guide

## 📁 Project Structure

```
serveamigo-backend/
├── api/
│   ├── config/
│   │   ├── database.php
│   │   ├── razorpay.php
│   │   └── constants.php
│   ├── auth/
│   │   ├── register_agent.php
│   │   ├── register_employee.php
│   │   ├── login.php
│   │   └── logout.php
│   ├── employees/
│   │   ├── sales/
│   │   │   ├── dashboard.php
│   │   │   ├── parent_agents.php
│   │   │   ├── onboard_agent.php
│   │   │   ├── update_commission.php
│   │   │   └── commission_history.php
│   │   └── qc/
│   │       ├── distributors.php
│   │       ├── customers.php
│   │       └── verify_document.php
│   ├── agents/
│   │   ├── profile.php
│   │   ├── dashboard.php
│   │   ├── customers.php
│   │   ├── add_customer.php
│   │   ├── referrals.php
│   │   ├── commission_history.php
│   │   ├── commission_change_history.php
│   │   ├── update_child_commission.php
│   │   └── onboard_agent.php
│   ├── customers/
│   │   ├── create.php
│   │   ├── get.php
│   │   ├── update.php
│   │   └── policies.php
│   ├── payments/
│   │   ├── create_order.php
│   │   ├── verify.php
│   │   └── webhook.php
│   ├── commissions/
│   │   ├── calculate.php
│   │   ├── distribute.php
│   │   └── history.php
│   ├── series_codes/
│   │   ├── validate.php
│   │   └── create.php
│   └── utils/
│       ├── response.php
│       ├── validation.php
│       └── jwt.php
├── .htaccess
└── index.php
```

---

## 🔧 Core Configuration Files

### config/database.php
```php
<?php
class Database {
    private $host = "localhost";
    private $db_name = "serveamigo";
    private $username = "root";
    private $password = "";
    private $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch(PDOException $e) {
            echo "Connection error: " . $e->getMessage();
        }
        return $this->conn;
    }
}
?>
```

### config/razorpay.php
```php
<?php
require_once __DIR__ . '/../vendor/razorpay-php/Razorpay.php';

use Razorpay\Api\Api;

class RazorpayConfig {
    private $keyId = "rzp_test_xxxxxxxxxxxxx"; // Your Razorpay Key ID
    private $keySecret = "your_secret_key"; // Your Razorpay Secret
    private $api;

    public function __construct() {
        $this->api = new Api($this->keyId, $this->keySecret);
    }

    public function getApi() {
        return $this->api;
    }

    public function verifySignature($orderId, $paymentId, $signature) {
        $attributes = array(
            'razorpay_order_id' => $orderId,
            'razorpay_payment_id' => $paymentId,
            'razorpay_signature' => $signature
        );
        try {
            $this->api->utility->verifyPaymentSignature($attributes);
            return true;
        } catch (Exception $e) {
            return false;
        }
    }
}
?>
```

### utils/response.php
```php
<?php
class Response {
    public static function success($data = null, $message = "Success", $code = 200) {
        http_response_code($code);
        echo json_encode([
            "success" => true,
            "message" => $message,
            "data" => $data
        ]);
        exit;
    }

    public static function error($message = "Error", $code = 400, $errors = null) {
        http_response_code($code);
        echo json_encode([
            "success" => false,
            "message" => $message,
            "errors" => $errors
        ]);
        exit;
    }
}
?>
```

---

## 🔐 Authentication APIs

### auth/register_agent.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/validation.php';
require_once __DIR__ . '/../utils/id_generator.php';

$db = new Database();
$conn = $db->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error("Method not allowed", 405);
}

$data = json_decode(file_get_contents("php://input"), true);

// Validate input
$required = ['firstName', 'lastName', 'email', 'password', 'city', 'onboardedBy', 'referCode'];
foreach ($required as $field) {
    if (empty($data[$field])) {
        Response::error("Missing required field: $field", 400);
    }
}

// Validate email
if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    Response::error("Invalid email format", 400);
}

// Validate refer code
$stmt = $conn->prepare("SELECT * FROM series_codes WHERE code = ? AND status = 'active'");
$stmt->execute([strtoupper($data['referCode'])]);
$seriesCode = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$seriesCode) {
    Response::error("Invalid refer code", 400);
}

// Check if code has reached max uses
if ($seriesCode['max_uses'] && $seriesCode['current_uses'] >= $seriesCode['max_uses']) {
    Response::error("Refer code has reached maximum uses", 400);
}

// Check if email already exists
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$data['email']]);
if ($stmt->fetch()) {
    Response::error("Email already registered", 400);
}

// Generate agent ID
$agentId = generateAgentId($data['onboardedBy'], $conn);

// Determine agent level
$agentLevel = determineAgentLevel($data['onboardedBy']);

// Start transaction
$conn->beginTransaction();

try {
    // Create user
    $stmt = $conn->prepare("INSERT INTO users (user_type, email, password_hash, phone, status) VALUES (?, ?, ?, ?, 'pending')");
    $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);
    $stmt->execute(['agent', $data['email'], $passwordHash, $data['phone'] ?? null]);
    $userId = $conn->lastInsertId();

    // Create agent
    $stmt = $conn->prepare("
        INSERT INTO agents (
            user_id, agent_id, first_name, last_name, city, agent_level,
            onboarded_by_id, onboarded_by_type, sales_employee_id, parent_agent_id,
            commission_cut, refer_code, aadhar_number, pan_number,
            bank_name, account_holder_name, branch_name, ifsc_code, account_number
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $onboardedByInfo = getOnboardedByInfo($data['onboardedBy'], $conn);
    
    $stmt->execute([
        $userId,
        $agentId,
        $data['firstName'],
        $data['lastName'],
        $data['city'],
        $agentLevel,
        $onboardedByInfo['id'],
        $onboardedByInfo['type'],
        $onboardedByInfo['sales_employee_id'],
        $onboardedByInfo['parent_agent_id'],
        30, // Default commission
        strtoupper($data['referCode']),
        $data['aadharNumber'] ?? null,
        $data['panNumber'] ?? null,
        $data['bankName'] ?? null,
        $data['holderName'] ?? null,
        $data['branchName'] ?? null,
        $data['ifscCode'] ?? null,
        $data['accountNumber'] ?? null
    ]);

    // Upload documents (if provided)
    // Handle file uploads for aadhar, pan, cancelled_cheque, passport_photo

    // Update series code usage
    $stmt = $conn->prepare("UPDATE series_codes SET current_uses = current_uses + 1 WHERE id = ?");
    $stmt->execute([$seriesCode['id']]);

    $conn->commit();
    
    Response::success([
        "agent_id" => $agentId,
        "user_id" => $userId
    ], "Agent registered successfully", 201);

} catch (Exception $e) {
    $conn->rollBack();
    Response::error("Registration failed: " . $e->getMessage(), 500);
}
?>
```

### auth/login.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/jwt.php';

$db = new Database();
$conn = $db->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['email']) || empty($data['password'])) {
    Response::error("Email and password required", 400);
}

// Find user
$stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND status = 'active'");
$stmt->execute([$data['email']]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($data['password'], $user['password_hash'])) {
    Response::error("Invalid credentials", 401);
}

// Get user-specific data
$userData = [];
if ($user['user_type'] === 'agent') {
    $stmt = $conn->prepare("SELECT * FROM agents WHERE user_id = ?");
    $stmt->execute([$user['id']]);
    $userData = $stmt->fetch(PDO::FETCH_ASSOC);
} elseif ($user['user_type'] === 'sales_employee' || $user['user_type'] === 'qc_employee') {
    $stmt = $conn->prepare("SELECT * FROM employees WHERE user_id = ?");
    $stmt->execute([$user['id']]);
    $userData = $stmt->fetch(PDO::FETCH_ASSOC);
}

// Generate JWT token
$token = generateJWT([
    'user_id' => $user['id'],
    'user_type' => $user['user_type'],
    'email' => $user['email']
]);

Response::success([
    "token" => $token,
    "user" => [
        "id" => $user['id'],
        "type" => $user['user_type'],
        "data" => $userData
    ]
], "Login successful");
?>
```

---

## 💳 Payment APIs

### payments/create_order.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/razorpay.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/jwt.php';

$db = new Database();
$conn = $db->getConnection();
$razorpay = new RazorpayConfig();
$api = $razorpay->getApi();

// Verify JWT token
$token = getBearerToken();
if (!$token || !verifyJWT($token)) {
    Response::error("Unauthorized", 401);
}

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['customer_id']) || empty($data['plan_id']) || empty($data['amount'])) {
    Response::error("Missing required fields", 400);
}

// Verify customer exists and get agent
$stmt = $conn->prepare("
    SELECT c.*, a.id as agent_id, a.agent_id as agent_code
    FROM customers c
    JOIN agents a ON c.onboarded_by_agent_id = a.id
    WHERE c.id = ?
");
$stmt->execute([$data['customer_id']]);
$customer = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$customer) {
    Response::error("Customer not found", 404);
}

// Create Razorpay order
try {
    $orderData = [
        'receipt' => 'order_' . $data['customer_id'] . '_' . time(),
        'amount' => $data['amount'] * 100, // Convert to paise
        'currency' => 'INR',
        'notes' => [
            'customer_id' => $data['customer_id'],
            'plan_id' => $data['plan_id'],
            'agent_id' => $customer['agent_id']
        ]
    ];

    $razorpayOrder = $api->order->create($orderData);

    Response::success([
        "order_id" => $razorpayOrder['id'],
        "amount" => $data['amount'],
        "currency" => "INR",
        "key" => "rzp_test_xxxxxxxxxxxxx" // Your Razorpay key
    ], "Order created successfully");

} catch (Exception $e) {
    Response::error("Failed to create order: " . $e->getMessage(), 500);
}
?>
```

### payments/verify.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/razorpay.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/jwt.php';
require_once __DIR__ . '/../commissions/distribute.php';

$db = new Database();
$conn = $db->getConnection();
$razorpay = new RazorpayConfig();

$data = json_decode(file_get_contents("php://input"), true);

// Verify signature
if (!$razorpay->verifySignature(
    $data['razorpay_order_id'],
    $data['razorpay_payment_id'],
    $data['razorpay_signature']
)) {
    Response::error("Invalid payment signature", 400);
}

// Get order details from Razorpay
$api = $razorpay->getApi();
try {
    $payment = $api->payment->fetch($data['razorpay_payment_id']);
    
    if ($payment['status'] !== 'captured') {
        Response::error("Payment not captured", 400);
    }

    $customerId = $data['customer_id'];
    $planId = $data['plan_id'];
    $amount = $payment['amount'] / 100; // Convert from paise

    $conn->beginTransaction();

    try {
        // Create customer subscription
        $stmt = $conn->prepare("
            INSERT INTO customer_subscriptions (
                customer_id, plan_id, subscription_id, amount, payment_status,
                razorpay_order_id, razorpay_payment_id, razorpay_signature,
                start_date, renewal_date, status
            ) VALUES (?, ?, ?, ?, 'completed', ?, ?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 YEAR), 'active')
        ");
        $stmt->execute([
            $customerId,
            $planId,
            $payment['id'],
            $amount,
            $data['razorpay_order_id'],
            $data['razorpay_payment_id'],
            $data['razorpay_signature']
        ]);
        $subscriptionId = $conn->lastInsertId();

        // Create transaction
        $stmt = $conn->prepare("
            SELECT a.id as agent_id FROM customers c
            JOIN agents a ON c.onboarded_by_agent_id = a.id
            WHERE c.id = ?
        ");
        $stmt->execute([$customerId]);
        $agent = $stmt->fetch(PDO::FETCH_ASSOC);

        $stmt = $conn->prepare("
            INSERT INTO transactions (
                customer_subscription_id, customer_id, agent_id, amount,
                razorpay_order_id, razorpay_payment_id, razorpay_signature,
                payment_status, commission_distributed
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', FALSE)
        ");
        $stmt->execute([
            $subscriptionId,
            $customerId,
            $agent['agent_id'],
            $amount,
            $data['razorpay_order_id'],
            $data['razorpay_payment_id'],
            $data['razorpay_signature']
        ]);
        $transactionId = $conn->lastInsertId();

        // Distribute commissions
        distributeCommissions($transactionId, $conn);

        $conn->commit();

        Response::success([
            "transaction_id" => $transactionId,
            "subscription_id" => $subscriptionId,
            "payment_status" => "completed"
        ], "Payment verified and processed successfully");

    } catch (Exception $e) {
        $conn->rollBack();
        Response::error("Transaction failed: " . $e->getMessage(), 500);
    }

} catch (Exception $e) {
    Response::error("Payment verification failed: " . $e->getMessage(), 500);
}
?>
```

---

## 💰 Commission Distribution

### commissions/distribute.php
```php
<?php
function distributeCommissions($transactionId, $conn) {
    // Get transaction details with agent commission info
    $stmt = $conn->prepare("
        SELECT t.*, a.agent_id, a.agent_level, a.parent_agent_id, 
               a.commission_cut, a.child_commission_cut, 
               a.parent_override_commission, a.child_override_commission
        FROM transactions t
        JOIN agents a ON t.agent_id = a.id
        WHERE t.id = ?
    ");
    $stmt->execute([$transactionId]);
    $transaction = $stmt->fetch(PDO::FETCH_ASSOC);

    $amount = $transaction['amount'];
    $agentId = $transaction['agent_id'];
    $agentLevel = $transaction['agent_level'];
    
    // Company always gets 60%
    $companyShare = $amount * 0.60;
    $agentShare = $amount * 0.40; // Remaining 40% for agents

    // Direct commission for the agent who onboarded customer
    $directCommission = $amount * ($transaction['commission_cut'] / 100);
    
    $stmt = $conn->prepare("
        INSERT INTO commissions (
            transaction_id, agent_id, agent_level, commission_type,
            base_amount, commission_percentage, commission_amount, status
        ) VALUES (?, ?, ?, 'direct', ?, ?, ?, 'approved')
    ");
    $stmt->execute([
        $transactionId,
        $agentId,
        $agentLevel,
        $amount,
        $transaction['commission_cut'],
        $directCommission
    ]);

    // Override commissions based on agent level
    if ($agentLevel === 'child') {
        // Child made sale - Parent gets override
        $stmt = $conn->prepare("
            SELECT id, agent_id, agent_level, parent_override_commission
            FROM agents
            WHERE agent_id = ?
        ");
        $stmt->execute([$transaction['parent_agent_id']]);
        $parentAgent = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($parentAgent && $parentAgent['parent_override_commission']) {
            $parentOverride = $amount * ($parentAgent['parent_override_commission'] / 100);
            
            $stmt = $conn->prepare("
                INSERT INTO commissions (
                    transaction_id, agent_id, agent_level, commission_type,
                    base_amount, commission_percentage, commission_amount, status
                ) VALUES (?, ?, ?, 'override', ?, ?, ?, 'approved')
            ");
            $stmt->execute([
                $transactionId,
                $parentAgent['id'],
                $parentAgent['agent_level'],
                $amount,
                $parentAgent['parent_override_commission'],
                $parentOverride
            ]);
        }
    }
    elseif ($agentLevel === 'grandchild') {
        // Grandchild made sale - Both Child and Parent get override
        
        // 1. Get Child agent (parent of grandchild)
        $stmt = $conn->prepare("
            SELECT id, agent_id, agent_level, child_override_commission, parent_agent_id
            FROM agents
            WHERE agent_id = ?
        ");
        $stmt->execute([$transaction['parent_agent_id']]);
        $childAgent = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($childAgent && $childAgent['child_override_commission']) {
            // Child gets override from grandchild's sale
            $childOverride = $amount * ($childAgent['child_override_commission'] / 100);
            
            $stmt = $conn->prepare("
                INSERT INTO commissions (
                    transaction_id, agent_id, agent_level, commission_type,
                    base_amount, commission_percentage, commission_amount, status
                ) VALUES (?, ?, ?, 'override', ?, ?, ?, 'approved')
            ");
            $stmt->execute([
                $transactionId,
                $childAgent['id'],
                $childAgent['agent_level'],
                $amount,
                $childAgent['child_override_commission'],
                $childOverride
            ]);
        }

        // 2. Get Parent agent (parent of child)
        if ($childAgent && $childAgent['parent_agent_id']) {
            $stmt = $conn->prepare("
                SELECT id, agent_id, agent_level, parent_override_commission
                FROM agents
                WHERE agent_id = ?
            ");
            $stmt->execute([$childAgent['parent_agent_id']]);
            $parentAgent = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($parentAgent && $parentAgent['parent_override_commission']) {
                // Parent gets override from grandchild's sale (through child)
                $parentOverride = $amount * ($parentAgent['parent_override_commission'] / 100);
                
                $stmt = $conn->prepare("
                    INSERT INTO commissions (
                        transaction_id, agent_id, agent_level, commission_type,
                        base_amount, commission_percentage, commission_amount, status
                    ) VALUES (?, ?, ?, 'override', ?, ?, ?, 'approved')
                ");
                $stmt->execute([
                    $transactionId,
                    $parentAgent['id'],
                    $parentAgent['agent_level'],
                    $amount,
                    $parentAgent['parent_override_commission'],
                    $parentOverride
                ]);
            }
        }
    }

    // Mark transaction as commission distributed
    $stmt = $conn->prepare("UPDATE transactions SET commission_distributed = TRUE WHERE id = ?");
    $stmt->execute([$transactionId]);
}
?>
```

---

## 🔑 ID Generator Helper

### utils/id_generator.php
```php
<?php
function generateAgentId($onboardedBy, $conn) {
    if (strpos($onboardedBy, 'S') === 0) {
        // Parent agent - format: S001-P001
        return generateParentAgentId($onboardedBy, $conn);
    } elseif (strpos($onboardedBy, '-P') !== false && strpos($onboardedBy, '-C') === false) {
        // Child agent - format: S001-P001-C001
        return generateChildAgentId($onboardedBy, $conn);
    } elseif (strpos($onboardedBy, '-C') !== false && strpos($onboardedBy, '-GC') === false) {
        // Grandchild agent - format: S001-P001-C001-GC001
        return generateGrandchildAgentId($onboardedBy, $conn);
    }
    throw new Exception("Invalid onboardedBy format");
}

function generateParentAgentId($salesId, $conn) {
    $stmt = $conn->prepare("
        SELECT agent_id FROM agents
        WHERE sales_employee_id = ? AND agent_level = 'parent'
        ORDER BY agent_id DESC LIMIT 1
    ");
    $stmt->execute([$salesId]);
    $lastAgent = $stmt->fetch(PDO::FETCH_ASSOC);

    $nextNumber = 1;
    if ($lastAgent) {
        preg_match('/-P(\d+)$/', $lastAgent['agent_id'], $matches);
        $nextNumber = intval($matches[1]) + 1;
    }

    if ($nextNumber > 999) {
        throw new Exception("Maximum parent agent limit reached");
    }

    return $salesId . '-P' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
}

function generateChildAgentId($parentId, $conn) {
    $stmt = $conn->prepare("
        SELECT agent_id FROM agents
        WHERE parent_agent_id = ? AND agent_level = 'child'
        ORDER BY agent_id DESC LIMIT 1
    ");
    $stmt->execute([$parentId]);
    $lastAgent = $stmt->fetch(PDO::FETCH_ASSOC);

    $nextNumber = 1;
    if ($lastAgent) {
        preg_match('/-C(\d+)$/', $lastAgent['agent_id'], $matches);
        $nextNumber = intval($matches[1]) + 1;
    }

    return $parentId . '-C' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
}

function generateGrandchildAgentId($childId, $conn) {
    $stmt = $conn->prepare("
        SELECT agent_id FROM agents
        WHERE parent_agent_id = ? AND agent_level = 'grandchild'
        ORDER BY agent_id DESC LIMIT 1
    ");
    $stmt->execute([$childId]);
    $lastAgent = $stmt->fetch(PDO::FETCH_ASSOC);

    $nextNumber = 1;
    if ($lastAgent) {
        preg_match('/-GC(\d+)$/', $lastAgent['agent_id'], $matches);
        $nextNumber = intval($matches[1]) + 1;
    }

    return $childId . '-GC' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
}
?>
```

---

## 👤 Customer ID Generation

### customers/create.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/jwt.php';
require_once __DIR__ . '/../../utils/id_generator.php';

$db = new Database();
$conn = $db->getConnection();

// Verify JWT token
$token = getBearerToken();
$userData = verifyJWT($token);
if (!$userData || $userData['user_type'] !== 'agent') {
    Response::error("Unauthorized", 401);
}

$data = json_decode(file_get_contents("php://input"), true);

// Validate required fields
$required = ['fullName', 'email', 'phoneNumber', 'town'];
foreach ($required as $field) {
    if (empty($data[$field])) {
        Response::error("Missing required field: $field", 400);
    }
}

// Get agent info
$stmt = $conn->prepare("SELECT id, agent_id FROM agents WHERE user_id = ?");
$stmt->execute([$userData['user_id']]);
$agent = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$agent) {
    Response::error("Agent not found", 404);
}

$conn->beginTransaction();

try {
    // Generate customer ID based on agent ID
    $customerId = generateCustomerId($agent['agent_id'], $conn);
    
    // Create user
    $stmt = $conn->prepare("INSERT INTO users (user_type, email, password_hash, phone, status) VALUES (?, ?, ?, ?, 'active')");
    $passwordHash = password_hash(bin2hex(random_bytes(16)), PASSWORD_DEFAULT); // Random password
    $stmt->execute(['customer', $data['email'], $passwordHash, $data['phoneNumber']]);
    $userId = $conn->lastInsertId();

    // Create customer
    $stmt = $conn->prepare("
        INSERT INTO customers (
            user_id, customer_id, full_name, date_of_birth, email, 
            phone_number, town, onboarded_by_agent_id, onboarded_by_agent_code
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $stmt->execute([
        $userId,
        $customerId,
        $data['fullName'],
        $data['dateOfBirth'] ?? null,
        $data['email'],
        $data['phoneNumber'],
        $data['town'],
        $agent['id'],
        $agent['agent_id']
    ]);

    $conn->commit();

    Response::success([
        "customer_id" => $customerId,
        "user_id" => $userId
    ], "Customer created successfully", 201);

} catch (Exception $e) {
    $conn->rollBack();
    Response::error("Failed to create customer: " . $e->getMessage(), 500);
}
?>
```

### utils/id_generator.php (Customer ID Function)
```php
<?php
function generateCustomerId($agentId, $conn) {
    // Get all customers onboarded by this agent
    $stmt = $conn->prepare("
        SELECT customer_id FROM customers
        WHERE onboarded_by_agent_code = ?
        ORDER BY customer_id DESC LIMIT 1
    ");
    $stmt->execute([$agentId]);
    $lastCustomer = $stmt->fetch(PDO::FETCH_ASSOC);

    $nextNumber = 1;
    if ($lastCustomer) {
        // Extract number from customer ID (e.g., S001-P001-CUST001 -> 001)
        preg_match('/-CUST(\d+)$/', $lastCustomer['customer_id'], $matches);
        $nextNumber = intval($matches[1]) + 1;
    }

    if ($nextNumber > 999) {
        throw new Exception("Maximum customer limit reached (CUST999)");
    }

    return $agentId . '-CUST' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);
}
?>
```

### Customer ID Format Examples:
- **Onboarded by Parent:** `S001-P001-CUST001`, `S001-P001-CUST002`
- **Onboarded by Child:** `S001-P001-C001-CUST001`, `S001-P001-C001-CUST002`
- **Onboarded by Grandchild:** `S001-P001-C001-GC001-CUST001`, `S001-P001-C001-GC001-CUST002`

---

## 📝 Commission Change Tracking

All commission changes are tracked in the `commission_history` table. See `COMMISSION_CHANGE_TRACKING.md` for complete implementation details.

### Key Endpoints:
- `PUT /api/employees/sales/update-commission/:agentId` - Sales changes parent commission
- `PUT /api/agents/update-child-commission/:childAgentId` - Parent/Child changes their child's commission
- `GET /api/agents/commission-change-history` - View commission change history

### Important:
- Every commission change is recorded with old value, new value, who changed it, and reason
- Changes are effective immediately for new transactions
- Historical records are maintained for audit purposes

---

This provides a complete PHP backend implementation structure for your ServeAmigo platform!

