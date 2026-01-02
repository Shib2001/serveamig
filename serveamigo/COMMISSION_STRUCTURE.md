# Commission Structure - Detailed Explanation

## 🎯 Overview

**Fixed Rule:** Company always gets **60%** of every sale. The remaining **40%** is distributed among the agent hierarchy.

---

## 📊 Commission Setup Flow

### Step 1: Sales Person → Parent Agent
When a Sales employee (S001) onboards a Parent Agent (S001-P001):

- **Sales person sets:** Parent gets **40%** commission
- **Company gets:** **60%** (fixed, never changes)

**Example:** Customer buys ₹3999 plan through Parent
- Parent: ₹3999 × 40% = **₹1,599.60**
- Company: ₹3999 × 60% = **₹2,399.40**

---

### Step 2: Parent Agent → Child Agent
When Parent Agent (S001-P001) onboards a Child Agent (S001-P001-C001):

**Parent decides:** "I'm getting 40%, so I'll split it:
- Give **30%** to my child
- Keep **10%** for myself (as override on child's sales)"

**On Child's Direct Sales:**
- Child: ₹3999 × 30% = **₹1,199.70**
- Parent: ₹3999 × 10% = **₹399.90** (override)
- Company: ₹3999 × 60% = **₹2,399.40**

**On Parent's Direct Sales:**
- Parent: ₹3999 × 40% = **₹1,599.60**
- Company: ₹3999 × 60% = **₹2,399.40**

---

### Step 3: Child Agent → Grandchild Agent
When Child Agent (S001-P001-C001) onboards a Grandchild Agent (S001-P001-C001-GC001):

**Child decides:** "I'm getting 30%, so I'll split it:
- Give **20%** to my grandchild
- Keep **10%** for myself (as override on grandchild's sales)"

**On Grandchild's Direct Sales:**
- Grandchild: ₹3999 × 20% = **₹799.80**
- Child: ₹3999 × 10% = **₹399.90** (override from child's share)
- Parent: ₹3999 × 10% = **₹399.90** (override from parent's share - fixed)
- Company: ₹3999 × 60% = **₹2,399.40**

**On Child's Direct Sales:**
- Child: ₹3999 × 30% = **₹1,199.70**
- Parent: ₹3999 × 10% = **₹399.90** (override)
- Company: ₹3999 × 60% = **₹2,399.40**

**On Parent's Direct Sales:**
- Parent: ₹3999 × 40% = **₹1,599.60**
- Company: ₹3999 × 60% = **₹2,399.40**

---

## 💡 Commission Distribution Matrix

| Sale By | Grandchild Gets | Child Gets | Parent Gets | Company Gets |
|---------|----------------|------------|-------------|--------------|
| **Parent** | - | - | 40% (₹1,599.60) | 60% (₹2,399.40) |
| **Child** | - | 30% (₹1,199.70) | 10% (₹399.90) | 60% (₹2,399.40) |
| **Grandchild** | 20% (₹799.80) | 10% (₹399.90) | 10% (₹399.90) | 60% (₹2,399.40) |

---

## 🔧 Database Fields Required

### agents table needs these fields:

```sql
commission_cut DECIMAL(5,2) 
-- Parent: 40%, Child: 30%, Grandchild: 20%
-- This is the agent's direct commission percentage

child_commission_cut DECIMAL(5,2) 
-- What parent gives to child (e.g., 30%)
-- What child gives to grandchild (e.g., 20%)
-- NULL for grandchild (they can't onboard others)

parent_override_commission DECIMAL(5,2) DEFAULT 10.00
-- What parent gets from child's/grandchild's sales (10%)
-- Fixed override percentage

child_override_commission DECIMAL(5,2) DEFAULT NULL
-- What child gets from grandchild's sales (10%)
-- Only set when child onboards a grandchild
```

### Example Data:

**Parent Agent (S001-P001):**
- `commission_cut`: 40.00
- `child_commission_cut`: 30.00 (gives 30% to child)
- `parent_override_commission`: 10.00 (gets 10% from child's sales)
- `child_override_commission`: NULL

**Child Agent (S001-P001-C001):**
- `commission_cut`: 30.00
- `child_commission_cut`: 20.00 (gives 20% to grandchild)
- `parent_override_commission`: NULL (not applicable)
- `child_override_commission`: 10.00 (gets 10% from grandchild's sales)

**Grandchild Agent (S001-P001-C001-GC001):**
- `commission_cut`: 20.00
- `child_commission_cut`: NULL (can't onboard others)
- `parent_override_commission`: NULL
- `child_override_commission`: NULL

---

## 💻 Commission Calculation Logic

### PHP Function:

```php
function calculateCommissions($transactionId, $conn) {
    // Get transaction and agent details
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
    $agentLevel = $transaction['agent_level'];
    
    // Company always gets 60%
    $companyShare = $amount * 0.60;
    
    // Direct commission for agent who made sale
    $directCommission = $amount * ($transaction['commission_cut'] / 100);
    
    // Store direct commission
    storeCommission($transactionId, $transaction['agent_id'], 
                    $agentLevel, 'direct', 
                    $transaction['commission_cut'], $directCommission, $conn);
    
    // Calculate override commissions
    if ($agentLevel === 'child') {
        // Parent gets override
        $parentOverride = $amount * ($transaction['parent_override_commission'] / 100);
        $parentAgent = getParentAgent($transaction['parent_agent_id'], $conn);
        storeCommission($transactionId, $parentAgent['id'], 
                       'parent', 'override', 
                       $transaction['parent_override_commission'], 
                       $parentOverride, $conn);
    }
    elseif ($agentLevel === 'grandchild') {
        // Both Child and Parent get override
        $childAgent = getParentAgent($transaction['parent_agent_id'], $conn);
        
        // Child override
        $childOverride = $amount * ($childAgent['child_override_commission'] / 100);
        storeCommission($transactionId, $childAgent['id'], 
                       'child', 'override', 
                       $childAgent['child_override_commission'], 
                       $childOverride, $conn);
        
        // Parent override
        $parentAgent = getParentAgent($childAgent['parent_agent_id'], $conn);
        $parentOverride = $amount * ($parentAgent['parent_override_commission'] / 100);
        storeCommission($transactionId, $parentAgent['id'], 
                       'parent', 'override', 
                       $parentAgent['parent_override_commission'], 
                       $parentOverride, $conn);
    }
}
```

---

## ✅ Key Points

1. **Company Share is Fixed:** Always 60%, never changes
2. **Parent's 40% is Split:** Parent decides how much to give child (e.g., 30% to child, 10% to self)
3. **Child's 30% is Split:** Child decides how much to give grandchild (e.g., 20% to grandchild, 10% to self)
4. **Override Commissions are Fixed:** 
   - Parent always gets 10% from child's/grandchild's sales
   - Child always gets 10% from grandchild's sales
5. **Direct Sales:** Agent gets their full commission (40%, 30%, or 20%)
6. **Distributor Sales:** Agent gets their override percentage (10% for parent, 10% for child)

---

## 📝 When Onboarding Agents

### Sales Person Onboards Parent:
```php
// Set parent's commission
$parentCommission = 40; // Sales person sets this
$parent->commission_cut = 40;
$parent->parent_override_commission = 10; // Default override
```

### Parent Onboards Child:
```php
// Parent decides to give 30% to child, keep 10% for override
$child->commission_cut = 30; // What child gets
$parent->child_commission_cut = 30; // What parent gives to child
$parent->parent_override_commission = 10; // What parent keeps
```

### Child Onboards Grandchild:
```php
// Child decides to give 20% to grandchild, keep 10% for override
$grandchild->commission_cut = 20; // What grandchild gets
$child->child_commission_cut = 20; // What child gives to grandchild
$child->child_override_commission = 10; // What child keeps
```

---

This structure ensures:
- ✅ Company always gets 60%
- ✅ Each level decides how to split their commission
- ✅ Override commissions are fixed and predictable
- ✅ Clear hierarchy and distribution

