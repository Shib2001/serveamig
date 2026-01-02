/**
 * Utility functions for agent level detection and hierarchy management
 */

/**
 * Detect agent level from agent ID
 * @param {string} agentId - Agent ID (e.g., S002-P009, S002-P009-C001, S002-P009-C001-GC002)
 * @returns {string} - 'parent', 'child', or 'grandchild'
 */
export const getAgentLevel = (agentId) => {
  if (!agentId) return null
  
  // Grandchild: Contains -GC
  if (agentId.includes('-GC')) {
    return 'grandchild'
  }
  
  // Child: Contains -C but not -GC
  if (agentId.includes('-C') && !agentId.includes('-GC')) {
    return 'child'
  }
  
  // Parent: Contains -P but not -C
  if (agentId.includes('-P') && !agentId.includes('-C')) {
    return 'parent'
  }
  
  return null
}

/**
 * Get parent agent ID from any agent ID
 * @param {string} agentId - Agent ID
 * @returns {string|null} - Parent agent ID or null
 */
export const getParentAgentId = (agentId) => {
  if (!agentId) return null
  
  const level = getAgentLevel(agentId)
  
  if (level === 'parent') {
    return null // Parent has no parent
  }
  
  if (level === 'child') {
    // Extract parent from child ID: S002-P009-C001 -> S002-P009
    const match = agentId.match(/^(S\d+-P\d+)-C\d+$/)
    return match ? match[1] : null
  }
  
  if (level === 'grandchild') {
    // Extract parent from grandchild ID: S002-P009-C001-GC002 -> S002-P009-C001
    const match = agentId.match(/^(S\d+-P\d+-C\d+)-GC\d+$/)
    return match ? match[1] : null
  }
  
  return null
}

/**
 * Get sales employee ID from any agent ID
 * @param {string} agentId - Agent ID
 * @returns {string|null} - Sales employee ID (e.g., S001) or null
 */
export const getSalesEmployeeId = (agentId) => {
  if (!agentId) return null
  
  const match = agentId.match(/^(S\d+)/)
  return match ? match[1] : null
}

/**
 * Check if an agent ID belongs to the hierarchy of another agent
 * @param {string} parentAgentId - Parent agent ID
 * @param {string} childAgentId - Child agent ID to check
 * @returns {boolean} - True if childAgentId belongs to parentAgentId's hierarchy
 */
export const isInHierarchy = (parentAgentId, childAgentId) => {
  if (!parentAgentId || !childAgentId) return false
  
  // Same agent
  if (parentAgentId === childAgentId) return true
  
  // Child agent starts with parent agent ID
  if (childAgentId.startsWith(parentAgentId + '-')) {
    return true
  }
  
  return false
}

/**
 * Get all child agent IDs that belong to a parent agent
 * @param {string} parentAgentId - Parent agent ID
 * @param {Array} allAgents - Array of all agent objects with 'id' property
 * @returns {Array} - Array of child agent IDs
 */
export const getChildAgents = (parentAgentId, allAgents) => {
  if (!parentAgentId || !allAgents) return []
  
  return allAgents.filter(agent => {
    const agentId = agent.id || agent.agentId
    return isInHierarchy(parentAgentId, agentId) && agentId !== parentAgentId
  })
}

/**
 * Get direct children only (not grandchildren)
 * @param {string} parentAgentId - Parent agent ID
 * @param {Array} allAgents - Array of all agent objects
 * @returns {Array} - Array of direct child agent IDs
 */
export const getDirectChildren = (parentAgentId, allAgents) => {
  if (!parentAgentId || !allAgents) return []
  
  const level = getAgentLevel(parentAgentId)
  
  if (level === 'parent') {
    // Get children: S002-P009 -> S002-P009-C001, S002-P009-C002, etc.
    return allAgents.filter(agent => {
      const agentId = agent.id || agent.agentId
      const agentLevel = getAgentLevel(agentId)
      return agentLevel === 'child' && agentId.startsWith(parentAgentId + '-C')
    })
  }
  
  if (level === 'child') {
    // Get grandchildren: S002-P009-C001 -> S002-P009-C001-GC001, etc.
    return allAgents.filter(agent => {
      const agentId = agent.id || agent.agentId
      const agentLevel = getAgentLevel(agentId)
      return agentLevel === 'grandchild' && agentId.startsWith(parentAgentId + '-GC')
    })
  }
  
  return []
}

