# How to Login as Child or Grandchild Agent

## Quick Testing Guide

### Method 1: Manual localStorage Setup (For Development/Testing)

1. **Open Browser Console** (F12 or Right-click → Inspect → Console tab)

2. **Set up Child Agent Profile:**
```javascript
localStorage.setItem('agentProfile', JSON.stringify({
  agentId: 'S002-P009-C001',
  firstName: 'Child',
  lastName: 'Agent',
  email: 'child@example.com',
  role: 'child'
}))
```

3. **Or Set up Grandchild Agent Profile:**
```javascript
localStorage.setItem('agentProfile', JSON.stringify({
  agentId: 'S002-P009-C001-GC001',
  firstName: 'Grandchild',
  lastName: 'Agent',
  email: 'grandchild@example.com',
  role: 'grandchild'
}))
```

4. **Navigate to dashboard:**
   - Go to `/dashboard` - it will automatically redirect to the correct dashboard
   - Or directly go to:
     - `/child/dashboard` for child agent
     - `/grandchild/dashboard` for grandchild agent

### Method 2: Direct URL Access

You can also directly navigate to:
- Child Dashboard: `http://localhost:5173/child/dashboard` (or your dev URL)
- Grandchild Dashboard: `http://localhost:5173/grandchild/dashboard`

But make sure you have the correct agentProfile in localStorage first.

### Method 3: Proper Login Flow (Recommended)

The login component should detect agent level automatically. See the updated Login.jsx below.

---

## Agent ID Formats

- **Parent Agent:** `S002-P009` (onboarded by Sales)
- **Child Agent:** `S002-P009-C001` (onboarded by Parent)
- **Grandchild Agent:** `S002-P009-C001-GC001` (onboarded by Child)

---

## Testing Different Agent Levels

### Test as Parent Agent:
```javascript
localStorage.setItem('agentProfile', JSON.stringify({
  agentId: 'S002-P009',
  firstName: 'Parent',
  lastName: 'Agent',
  email: 'parent@example.com'
}))
```
Then go to `/dashboard`

### Test as Child Agent:
```javascript
localStorage.setItem('agentProfile', JSON.stringify({
  agentId: 'S002-P009-C001',
  firstName: 'Child',
  lastName: 'Agent',
  email: 'child@example.com'
}))
```
Then go to `/dashboard` (will auto-redirect to `/child/dashboard`)

### Test as Grandchild Agent:
```javascript
localStorage.setItem('agentProfile', JSON.stringify({
  agentId: 'S002-P009-C001-GC001',
  firstName: 'Grandchild',
  lastName: 'Agent',
  email: 'grandchild@example.com'
}))
```
Then go to `/dashboard` (will auto-redirect to `/grandchild/dashboard`)

---

## Clear localStorage

To clear and start fresh:
```javascript
localStorage.removeItem('agentProfile')
```

