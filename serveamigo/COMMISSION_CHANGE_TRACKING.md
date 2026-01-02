# Commission Change Tracking System

## 📋 Overview

All commission percentage changes must be tracked in the `commission_history` table. This includes:
- Sales person changing parent's commission
- Parent changing child's commission
- Child changing grandchild's commission
- Any override commission changes

---

## 🔄 Commission Change Flow

### 1. Sales Person Changes Parent Commission

**Endpoint:** `PUT /api/employees/sales/update-commission/:agentId`

**Request:**
```json
{
  "commission_cut": 35.00,
  "reason": "Performance based increase"
}
```

**Process:**
1. Get current parent commission
2. Update parent's `commission_cut` in `agents` table
3. Record change in `commission_history`:
   - `change_type`: 'direct_commission'
   - `old_value`: Previous commission_cut
   - `new_value`: New commission_cut
   - `changed_by_type`: 'sales_employee'
   - `changed_by_id`: Sales employee ID
   - `changed_by_agent_id`: Sales employee ID (S001)

---

### 2. Parent Changes Child Commission

**Endpoint:** `PUT /api/agents/update-child-commission/:childAgentId`

**Request:**
```json
{
  "child_commission_cut": 25.00,
  "reason": "Adjusting child commission based on performance"
}
```

**Process:**
1. Verify parent is authorized (check if child's parent_agent_id matches logged-in parent)
2. Get current child commission
3. Update child's `commission_cut` in `agents` table
4. Update parent's `child_commission_cut` in `agents` table
5. Record change in `commission_history`:
   - `change_type`: 'child_commission'
   - `old_value`: Previous child_commission_cut
   - `new_value`: New child_commission_cut
   - `changed_by_type`: 'parent_agent'
   - `changed_by_id`: Parent agent ID
   - `changed_by_agent_id`: Parent agent ID (S001-P001)

---

### 3. Child Changes Grandchild Commission

**Endpoint:** `PUT /api/agents/update-child-commission/:grandchildAgentId`

**Request:**
```json
{
  "child_commission_cut": 15.00,
  "reason": "Adjusting grandchild commission"
}
```

**Process:**
1. Verify child is authorized (check if grandchild's parent_agent_id matches logged-in child)
2. Get current grandchild commission
3. Update grandchild's `commission_cut` in `agents` table
4. Update child's `child_commission_cut` in `agents` table
5. Record change in `commission_history`:
   - `change_type`: 'child_commission'
   - `old_value`: Previous child_commission_cut
   - `new_value`: New child_commission_cut
   - `changed_by_type`: 'child_agent'
   - `changed_by_id`: Child agent ID
   - `changed_by_agent_id`: Child agent ID (S001-P001-C001)

---

## 💾 Database Schema Updates

### commission_history Table:
```sql
CREATE TABLE commission_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    agent_id INT NOT NULL, -- Agent whose commission was changed
    change_type ENUM('direct_commission', 'child_commission', 'parent_override', 'child_override') NOT NULL,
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

## 🔌 API Implementation

### employees/sales/update_commission.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: PUT");

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/jwt.php';

$db = new Database();
$conn = $db->getConnection();

// Verify JWT token
$token = getBearerToken();
$userData = verifyJWT($token);
if (!$userData || $userData['user_type'] !== 'sales_employee') {
    Response::error("Unauthorized", 401);
}

// Get agent ID from URL
$agentId = $_GET['agentId'] ?? null;
if (!$agentId) {
    Response::error("Agent ID required", 400);
}

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['commission_cut'])) {
    Response::error("Commission cut required", 400);
}

$newCommission = floatval($data['commission_cut']);
if ($newCommission < 5 || $newCommission > 40 || $newCommission % 5 != 0) {
    Response::error("Commission must be between 5-40% and multiple of 5", 400);
}

$conn->beginTransaction();

try {
    // Get current commission
    $stmt = $conn->prepare("SELECT id, agent_id, commission_cut FROM agents WHERE id = ? AND agent_level = 'parent'");
    $stmt->execute([$agentId]);
    $agent = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$agent) {
        Response::error("Parent agent not found", 404);
    }

    $oldCommission = $agent['commission_cut'];

    // Update agent commission
    $stmt = $conn->prepare("UPDATE agents SET commission_cut = ? WHERE id = ?");
    $stmt->execute([$newCommission, $agentId]);

    // Record in commission history
    $stmt = $conn->prepare("
        INSERT INTO commission_history (
            agent_id, change_type, old_value, new_value,
            changed_by_type, changed_by_id, changed_by_agent_id, reason
        ) VALUES (?, 'direct_commission', ?, ?, 'sales_employee', ?, ?, ?)
    ");
    
    // Get sales employee agent ID
    $stmt2 = $conn->prepare("SELECT employee_id FROM employees WHERE user_id = ?");
    $stmt2->execute([$userData['user_id']]);
    $employee = $stmt2->fetch(PDO::FETCH_ASSOC);
    
    $stmt->execute([
        $agentId,
        $oldCommission,
        $newCommission,
        $userData['user_id'],
        $employee['employee_id'],
        $data['reason'] ?? null
    ]);

    $conn->commit();

    Response::success([
        "agent_id" => $agent['agent_id'],
        "old_commission" => $oldCommission,
        "new_commission" => $newCommission
    ], "Commission updated successfully");

} catch (Exception $e) {
    $conn->rollBack();
    Response::error("Failed to update commission: " . $e->getMessage(), 500);
}
?>
```

### agents/update_child_commission.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: PUT");

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/jwt.php';

$db = new Database();
$conn = $db->getConnection();

// Verify JWT token
$token = getBearerToken();
$userData = verifyJWT($token);
if (!$userData || $userData['user_type'] !== 'agent') {
    Response::error("Unauthorized", 401);
}

// Get child agent ID from URL
$childAgentId = $_GET['childAgentId'] ?? null;
if (!$childAgentId) {
    Response::error("Child agent ID required", 400);
}

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['child_commission_cut'])) {
    Response::error("Child commission cut required", 400);
}

$newChildCommission = floatval($data['child_commission_cut']);

$conn->beginTransaction();

try {
    // Get logged-in agent
    $stmt = $conn->prepare("SELECT id, agent_id, agent_level, commission_cut, child_commission_cut FROM agents WHERE user_id = ?");
    $stmt->execute([$userData['user_id']]);
    $parentAgent = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$parentAgent) {
        Response::error("Agent not found", 404);
    }

    // Get child agent
    $stmt = $conn->prepare("SELECT id, agent_id, agent_level, commission_cut, parent_agent_id FROM agents WHERE id = ?");
    $stmt->execute([$childAgentId]);
    $childAgent = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$childAgent) {
        Response::error("Child agent not found", 404);
    }

    // Verify authorization
    if ($parentAgent['agent_level'] === 'parent' && $childAgent['parent_agent_id'] !== $parentAgent['agent_id']) {
        Response::error("Unauthorized: This is not your child agent", 403);
    }
    if ($parentAgent['agent_level'] === 'child' && $childAgent['parent_agent_id'] !== $parentAgent['agent_id']) {
        Response::error("Unauthorized: This is not your grandchild agent", 403);
    }

    // Validate commission
    $maxCommission = $parentAgent['commission_cut'];
    if ($newChildCommission > $maxCommission) {
        Response::error("Child commission cannot exceed your commission ($maxCommission%)", 400);
    }

    $oldChildCommission = $childAgent['commission_cut'];

    // Update child agent commission
    $stmt = $conn->prepare("UPDATE agents SET commission_cut = ? WHERE id = ?");
    $stmt->execute([$newChildCommission, $childAgentId]);

    // Update parent's child_commission_cut
    $stmt = $conn->prepare("UPDATE agents SET child_commission_cut = ? WHERE id = ?");
    $stmt->execute([$newChildCommission, $parentAgent['id']]);

    // Record in commission history
    $stmt = $conn->prepare("
        INSERT INTO commission_history (
            agent_id, change_type, old_value, new_value,
            changed_by_type, changed_by_id, changed_by_agent_id, reason
        ) VALUES (?, 'child_commission', ?, ?, ?, ?, ?, ?)
    ");
    
    $changedByType = $parentAgent['agent_level'] === 'parent' ? 'parent_agent' : 'child_agent';
    
    $stmt->execute([
        $childAgentId,
        $oldChildCommission,
        $newChildCommission,
        $changedByType,
        $parentAgent['id'],
        $parentAgent['agent_id'],
        $data['reason'] ?? null
    ]);

    $conn->commit();

    Response::success([
        "child_agent_id" => $childAgent['agent_id'],
        "old_commission" => $oldChildCommission,
        "new_commission" => $newChildCommission,
        "parent_agent_id" => $parentAgent['agent_id']
    ], "Child commission updated successfully");

} catch (Exception $e) {
    $conn->rollBack();
    Response::error("Failed to update commission: " . $e->getMessage(), 500);
}
?>
```

### agents/commission_change_history.php
```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/jwt.php';

$db = new Database();
$conn = $db->getConnection();

// Verify JWT token
$token = getBearerToken();
$userData = verifyJWT($token);
if (!$userData) {
    Response::error("Unauthorized", 401);
}

// Get agent ID from query or use logged-in agent
$agentId = $_GET['agentId'] ?? null;

if ($userData['user_type'] === 'agent') {
    // Get agent ID from user
    $stmt = $conn->prepare("SELECT id FROM agents WHERE user_id = ?");
    $stmt->execute([$userData['user_id']]);
    $agent = $stmt->fetch(PDO::FETCH_ASSOC);
    $agentId = $agentId ?? $agent['id'];
}

if (!$agentId) {
    Response::error("Agent ID required", 400);
}

// Get commission change history
$stmt = $conn->prepare("
    SELECT 
        ch.*,
        a.agent_id as agent_code,
        CASE 
            WHEN ch.changed_by_type = 'sales_employee' THEN e.employee_id
            WHEN ch.changed_by_type = 'parent_agent' THEN a2.agent_id
            WHEN ch.changed_by_type = 'child_agent' THEN a2.agent_id
        END as changed_by_code
    FROM commission_history ch
    JOIN agents a ON ch.agent_id = a.id
    LEFT JOIN employees e ON ch.changed_by_type = 'sales_employee' AND ch.changed_by_id = e.user_id
    LEFT JOIN agents a2 ON (ch.changed_by_type = 'parent_agent' OR ch.changed_by_type = 'child_agent') 
                          AND ch.changed_by_id = a2.id
    WHERE ch.agent_id = ?
    ORDER BY ch.created_at DESC
");
$stmt->execute([$agentId]);
$history = $stmt->fetchAll(PDO::FETCH_ASSOC);

Response::success($history, "Commission change history retrieved");
?>
```

---

## 📊 Commission History View

### For Sales Dashboard:
Shows all commission changes for parent agents they onboarded.

### For Agent Dashboard:
Shows:
1. Changes to their own commission (by sales person)
2. Changes they made to their child/grandchild commissions
3. Changes to their child/grandchild commissions (if any)

---

## 🔐 Authorization Rules

1. **Sales Employee:**
   - Can change commission of parent agents they onboarded
   - Cannot change child/grandchild commissions directly

2. **Parent Agent:**
   - Can change commission of their child agents
   - Cannot change their own commission (only sales can)
   - Cannot change grandchild commissions directly

3. **Child Agent:**
   - Can change commission of their grandchild agents
   - Cannot change their own commission (only parent can)
   - Cannot change parent commissions

---

## 📝 Example History Records

```sql
-- Sales person (S001) changes parent (S001-P001) commission from 40% to 35%
INSERT INTO commission_history VALUES (
    NULL, -- id
    1, -- agent_id (S001-P001)
    'direct_commission',
    40.00, -- old_value
    35.00, -- new_value
    'sales_employee',
    1, -- changed_by_id (sales employee user_id)
    'S001', -- changed_by_agent_id
    'Performance adjustment',
    NOW(),
    NOW()
);

-- Parent (S001-P001) changes child (S001-P001-C001) commission from 30% to 25%
INSERT INTO commission_history VALUES (
    NULL,
    2, -- agent_id (S001-P001-C001)
    'child_commission',
    30.00,
    25.00,
    'parent_agent',
    1, -- changed_by_id (parent agent id)
    'S001-P001',
    'Adjusting child commission',
    NOW(),
    NOW()
);
```

---

This system ensures complete audit trail of all commission changes!

