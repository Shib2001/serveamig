# Customer ID System

## 📋 Overview

Customers have hierarchical IDs similar to agents, reflecting which agent onboarded them. This maintains the hierarchy and makes it easy to track customer-agent relationships.

---

## 🆔 Customer ID Format

### Structure:
```
{AgentID}-CUST{Number}
```

### Examples:

**Customer onboarded by Parent Agent (S001-P001):**
- `S001-P001-CUST001`
- `S001-P001-CUST002`
- `S001-P001-CUST003`

**Customer onboarded by Child Agent (S001-P001-C001):**
- `S001-P001-C001-CUST001`
- `S001-P001-C001-CUST002`
- `S001-P001-C001-CUST003`

**Customer onboarded by Grandchild Agent (S001-P001-C001-GC001):**
- `S001-P001-C001-GC001-CUST001`
- `S001-P001-C001-GC001-CUST002`
- `S001-P001-C001-GC001-CUST003`

---

## 🔧 Database Schema

### customers table includes:
```sql
customer_id VARCHAR(100) UNIQUE NOT NULL, -- S001-P001-CUST001, etc.
onboarded_by_agent_id INT NOT NULL, -- Agent who added customer
onboarded_by_agent_code VARCHAR(50), -- Agent ID for reference (S001-P001, etc.)
```

---

## 💻 Frontend Implementation

### JavaScript (idGenerator.js):
```javascript
/**
 * Generate Customer ID (onboarded by Agent)
 * Format: S001-P001-CUST001 (onboarded by parent)
 * Format: S001-P001-C001-CUST001 (onboarded by child)
 * Format: S001-P001-C001-GC001-CUST001 (onboarded by grandchild)
 */
export const generateCustomerId = (agentId) => {
  if (!agentId) {
    throw new Error('Agent ID required to generate customer ID')
  }
  
  // Get all customers onboarded by this agent from localStorage
  const customers = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key === 'customers' || key.startsWith('customer_')) {
      try {
        const customer = JSON.parse(localStorage.getItem(key))
        if (customer.customerId && customer.onboardedByAgentId === agentId) {
          customers.push(customer.customerId)
        }
      } catch (e) {
        // Skip invalid entries
      }
    }
  }
  
  // Extract customer numbers (CUST001, CUST002, etc.) for this agent
  const escapedAgentId = agentId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const numbers = customers
    .map(id => {
      // Match pattern like S001-P001-CUST001 or S001-P001-C001-CUST001
      const match = id.match(new RegExp(`^${escapedAgentId}-CUST(\\d+)$`))
      return match ? parseInt(match[1]) : 0
    })
    .filter(num => num > 0)
  
  const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  
  if (nextNumber > 999) {
    throw new Error('Maximum customer limit reached (CUST999)')
  }
  
  return `${agentId}-CUST${String(nextNumber).padStart(3, '0')}`
}
```

---

## 🔌 Backend Implementation

### PHP (utils/id_generator.php):
```php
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
```

---

## 📊 Benefits

1. **Hierarchy Tracking:** Easy to see which agent onboarded which customer
2. **Commission Tracking:** Direct link between customer and agent for commission calculation
3. **Reporting:** Can generate reports by agent hierarchy
4. **Searchability:** Can search customers by agent ID prefix
5. **Consistency:** Matches the agent ID system for consistency

---

## 🔍 Usage Examples

### Get all customers for an agent:
```sql
SELECT * FROM customers 
WHERE onboarded_by_agent_code LIKE 'S001-P001%'
ORDER BY customer_id;
```

### Get customer by customer ID:
```sql
SELECT * FROM customers 
WHERE customer_id = 'S001-P001-CUST001';
```

### Count customers per agent:
```sql
SELECT onboarded_by_agent_code, COUNT(*) as customer_count
FROM customers
GROUP BY onboarded_by_agent_code;
```

---

## ✅ Key Points

- Customer ID is **unique** across the system
- Customer ID **includes** the agent ID who onboarded them
- Sequential numbering per agent (CUST001, CUST002, etc.)
- Maximum 999 customers per agent (CUST999)
- Customer ID is **immutable** once created

---

This system ensures clear tracking of customer-agent relationships!

