// ID Generation Utility

/**
 * Get the next sequential ID for Sales employees (S001-S999)
 */
export const generateSalesEmployeeId = () => {
  // Get all sales profiles from localStorage
  const salesProfiles = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key === 'salesProfile') {
      const profile = JSON.parse(localStorage.getItem(key))
      if (profile.employeeId && profile.employeeId.startsWith('S')) {
        salesProfiles.push(profile.employeeId)
      }
    }
  }
  
  // Extract numbers and find the highest
  const numbers = salesProfiles
    .map(id => {
      const match = id.match(/^S(\d+)$/)
      return match ? parseInt(match[1]) : 0
    })
    .filter(num => num > 0)
  
  const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  
  // Ensure it doesn't exceed 999
  if (nextNumber > 999) {
    throw new Error('Maximum sales employee limit reached (S999)')
  }
  
  return `S${String(nextNumber).padStart(3, '0')}`
}

/**
 * Get the next sequential ID for QC employees (QC001-QC999)
 */
export const generateQCEmployeeId = () => {
  // Get all QC profiles from localStorage
  const qcProfiles = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key === 'qcProfile') {
      const profile = JSON.parse(localStorage.getItem(key))
      if (profile.employeeId && profile.employeeId.startsWith('QC')) {
        qcProfiles.push(profile.employeeId)
      }
    }
  }
  
  // Extract numbers and find the highest
  const numbers = qcProfiles
    .map(id => {
      const match = id.match(/^QC(\d+)$/)
      return match ? parseInt(match[1]) : 0
    })
    .filter(num => num > 0)
  
  const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  
  // Ensure it doesn't exceed 999
  if (nextNumber > 999) {
    throw new Error('Maximum QC employee limit reached (QC999)')
  }
  
  return `QC${String(nextNumber).padStart(3, '0')}`
}

/**
 * Generate Parent Agent ID (onboarded by Sales)
 * Format: S001-P004
 */
export const generateParentAgentId = (salesEmployeeId) => {
  if (!salesEmployeeId || !salesEmployeeId.startsWith('S')) {
    throw new Error('Invalid sales employee ID')
  }
  
  // Get all agents from localStorage
  const allAgents = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key === 'agentProfile' || key.startsWith('agent_')) {
      try {
        const agent = JSON.parse(localStorage.getItem(key))
        if (agent.agentId && agent.onboardedBy === salesEmployeeId) {
          allAgents.push(agent.agentId)
        }
      } catch (e) {
        // Skip invalid entries
      }
    }
  }
  
  // Extract parent numbers (P001, P002, etc.) for this sales person
  const numbers = allAgents
    .map(id => {
      // Match pattern like S001-P004
      const match = id.match(new RegExp(`^${salesEmployeeId}-P(\\d+)$`))
      return match ? parseInt(match[1]) : 0
    })
    .filter(num => num > 0)
  
  const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  
  if (nextNumber > 999) {
    throw new Error('Maximum parent agent limit reached (P999)')
  }
  
  return `${salesEmployeeId}-P${String(nextNumber).padStart(3, '0')}`
}

/**
 * Generate Child Agent ID (onboarded by Parent Agent)
 * Format: S001-P004-C006
 */
export const generateChildAgentId = (parentAgentId) => {
  if (!parentAgentId || !parentAgentId.includes('-P')) {
    throw new Error('Invalid parent agent ID')
  }
  
  // Get all agents from localStorage
  const allAgents = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key === 'agentProfile' || key.startsWith('agent_')) {
      try {
        const agent = JSON.parse(localStorage.getItem(key))
        if (agent.agentId && agent.onboardedBy === parentAgentId) {
          allAgents.push(agent.agentId)
        }
      } catch (e) {
        // Skip invalid entries
      }
    }
  }
  
  // Extract child numbers (C001, C002, etc.) for this parent
  const numbers = allAgents
    .map(id => {
      // Match pattern like S001-P004-C006
      const match = id.match(new RegExp(`^${parentAgentId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-C(\\d+)$`))
      return match ? parseInt(match[1]) : 0
    })
    .filter(num => num > 0)
  
  const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  
  if (nextNumber > 999) {
    throw new Error('Maximum child agent limit reached (C999)')
  }
  
  return `${parentAgentId}-C${String(nextNumber).padStart(3, '0')}`
}

/**
 * Generate Grandchild Agent ID (onboarded by Child Agent)
 * Format: S001-P004-C006-GC004
 */
export const generateGrandchildAgentId = (childAgentId) => {
  if (!childAgentId || !childAgentId.includes('-C')) {
    throw new Error('Invalid child agent ID')
  }
  
  // Get all agents from localStorage
  const allAgents = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key === 'agentProfile' || key.startsWith('agent_')) {
      try {
        const agent = JSON.parse(localStorage.getItem(key))
        if (agent.agentId && agent.onboardedBy === childAgentId) {
          allAgents.push(agent.agentId)
        }
      } catch (e) {
        // Skip invalid entries
      }
    }
  }
  
  // Extract grandchild numbers (GC001, GC002, etc.) for this child
  const numbers = allAgents
    .map(id => {
      // Match pattern like S001-P004-C006-GC004
      const escapedId = childAgentId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const match = id.match(new RegExp(`^${escapedId}-GC(\\d+)$`))
      return match ? parseInt(match[1]) : 0
    })
    .filter(num => num > 0)
  
  const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
  
  if (nextNumber > 999) {
    throw new Error('Maximum grandchild agent limit reached (GC999)')
  }
  
  return `${childAgentId}-GC${String(nextNumber).padStart(3, '0')}`
}

/**
 * Determine agent level and generate appropriate ID
 * @param {string} onboardedBy - ID of the person onboarding (Sales ID, Parent ID, Child ID, or null for self-registration)
 */
export const generateAgentId = (onboardedBy = null) => {
  if (!onboardedBy) {
    // Self-registration - this would be a parent agent (needs sales person)
    // For now, we'll require onboardedBy
    throw new Error('Agent must be onboarded by a sales person or existing agent')
  }
  
  // Check if onboardedBy is a Sales employee
  if (onboardedBy.startsWith('S')) {
    return generateParentAgentId(onboardedBy)
  }
  
  // Check if onboardedBy is a Parent Agent (contains -P but not -C)
  if (onboardedBy.includes('-P') && !onboardedBy.includes('-C')) {
    return generateChildAgentId(onboardedBy)
  }
  
  // Check if onboardedBy is a Child Agent (contains -C but not -GC)
  if (onboardedBy.includes('-C') && !onboardedBy.includes('-GC')) {
    return generateGrandchildAgentId(onboardedBy)
  }
  
  // Grandchild agents cannot onboard others (or you can extend this)
  throw new Error('Grandchild agents cannot onboard other agents')
}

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

