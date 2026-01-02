import { useState, useMemo, useEffect } from 'react'
import { HiEye, HiSearch, HiX } from 'react-icons/hi'
import AgentPerformanceReport from './AgentPerformanceReport'
import { getSalesEmployeeId } from '../utils/agentUtils'

function PerformanceAnalysis() {
  // Get current sales employee ID
  const [currentSalesId, setCurrentSalesId] = useState('S002')

  useEffect(() => {
    const loadSalesProfile = () => {
      const saved = localStorage.getItem('salesProfile')
      if (saved) {
        const profile = JSON.parse(saved)
        const salesId = profile.employeeId || 'S002'
        setCurrentSalesId(salesId)
      }
    }
    loadSalesProfile()

    const handleProfileUpdate = () => loadSalesProfile()
    window.addEventListener('salesProfileUpdated', handleProfileUpdate)
    window.addEventListener('storage', handleProfileUpdate)

    return () => {
      window.removeEventListener('salesProfileUpdated', handleProfileUpdate)
      window.removeEventListener('storage', handleProfileUpdate)
    }
  }, [])

  // Mock data - in production, this would come from an API
  // This includes all parent agents from all sales employees
  const allAgents = [
    { id: 'S002-P009', name: 'Shiv Jha', phone: '+91 98765 43210', email: 'shiv.jha@example.com' },
    { id: 'S001-P001', name: 'Rajesh Kumar', phone: '+91 98765 43211', email: 'rajesh.kumar@example.com' },
    { id: 'S001-P002', name: 'Priya Sharma', phone: '+91 98765 43212', email: 'priya.sharma@example.com' },
    { id: 'S001-P003', name: 'Amit Patel', phone: '+91 98765 43213', email: 'amit.patel@example.com' },
    { id: 'S001-P004', name: 'Sneha Reddy', phone: '+91 98765 43214', email: 'sneha.reddy@example.com' }
  ]

  // Filter agents to only show parent agents onboarded by current sales employee
  const agents = useMemo(() => {
    return allAgents.filter(agent => {
      const agentSalesId = getSalesEmployeeId(agent.id)
      return agentSalesId === currentSalesId
    })
  }, [currentSalesId])

  const [selectedAgent, setSelectedAgent] = useState(null)
  const [isReportOpen, setIsReportOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Contact view state
  const [contactViewState, setContactViewState] = useState({
    isOpen: false,
    agentId: null,
    phoneLast4: '',
    showContactCard: false,
    timer: 60,
    error: ''
  })

  // Filter agents based on search term
  const filteredAgents = useMemo(() => {
    if (!searchTerm.trim()) {
      return agents
    }
    const searchLower = searchTerm.toLowerCase()
    return agents.filter(agent => 
      agent.name.toLowerCase().includes(searchLower) ||
      agent.id.toLowerCase().includes(searchLower) ||
      agent.phone.toLowerCase().includes(searchLower)
    )
  }, [agents, searchTerm])

  const handleViewPerformance = (agent) => {
    setSelectedAgent(agent)
    setIsReportOpen(true)
  }

  const handleCloseReport = () => {
    setIsReportOpen(false)
    setSelectedAgent(null)
  }

  // Timer effect for contact view
  useEffect(() => {
    let interval = null
    if (contactViewState.showContactCard && contactViewState.timer > 0) {
      interval = setInterval(() => {
        setContactViewState(prev => {
          if (prev.timer <= 1) {
            // Timer expired, hide the card
            return {
              ...prev,
              showContactCard: false,
              timer: 60,
              phoneLast4: '',
              isOpen: false,
              agentId: null
            }
          }
          return { ...prev, timer: prev.timer - 1 }
        })
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [contactViewState.showContactCard, contactViewState.timer])

  // Handle view contact button click
  const handleViewContact = (agentId) => {
    setContactViewState({
      isOpen: true,
      agentId,
      phoneLast4: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Handle phone last 4 digits submission
  const handlePhoneLast4Submit = () => {
    if (!contactViewState.agentId) return
    
    // Get the agent's phone number
    const agent = agents.find(a => a.id === contactViewState.agentId)
    if (!agent || !agent.phone) {
      setContactViewState(prev => ({
        ...prev,
        error: 'Agent contact information not found'
      }))
      return
    }

    // Extract last 4 digits from phone number (remove all non-digit characters first)
    const phoneDigits = agent.phone.replace(/\D/g, '')
    const last4Digits = phoneDigits.slice(-4)

    // Validate input is 4 digits
    const phoneLast4Pattern = /^\d{4}$/
    if (!phoneLast4Pattern.test(contactViewState.phoneLast4)) {
      setContactViewState(prev => ({
        ...prev,
        error: 'Please enter exactly 4 digits'
      }))
      return
    }

    // Check if the entered last 4 digits match
    if (contactViewState.phoneLast4 !== last4Digits) {
      setContactViewState(prev => ({
        ...prev,
        error: 'Invalid phone number. Please try again.',
        phoneLast4: '' // Clear the input for retry
      }))
      return
    }

    // If match, show contact card
    setContactViewState(prev => ({
      ...prev,
      showContactCard: true,
      error: '',
      timer: 60
    }))
  }

  // Handle close contact view
  const handleCloseContactView = () => {
    setContactViewState({
      isOpen: false,
      agentId: null,
      phoneLast4: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Get agent contact details
  const getAgentContact = () => {
    if (!contactViewState.agentId) return null
    return agents.find(a => a.id === contactViewState.agentId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Performance Analysis</h2>
        <p className="text-gray-600 mt-1">View detailed performance reports for each agent</p>
      </div>

      {/* Search Filter */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="relative">
          <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by agent name, ID, or phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          />
        </div>
      </div>

      {/* Agents Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Agent Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Agent ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  View Contact
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAgents.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <p className="text-gray-600">No agents found matching your search</p>
                  </td>
                </tr>
              ) : (
                filteredAgents.map((agent) => (
                  <tr
                    key={agent.id}
                    className="hover:bg-gray-100/50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700">{agent.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleViewContact(agent.id)}
                        className="inline-flex items-center px-3 py-1.5 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-xs font-medium rounded-md transition-colors"
                      >
                        <HiEye className="w-4 h-4 mr-1" />
                        View Contact Details
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleViewPerformance(agent)}
                        className="inline-flex items-center space-x-1 px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <HiEye className="w-4 h-4" />
                        <span>See Performance</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {filteredAgents.length > 0 && (
          <div className="bg-gray-100 px-6 py-4 border-t border-gray-300">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing <span className="text-gray-900 font-medium">{filteredAgents.length}</span> of{' '}
                <span className="text-gray-900 font-medium">{agents.length}</span> agents
              </p>
              {searchTerm && (
                <p className="text-sm text-gray-600">
                  Filtered by: <span className="text-gray-900 font-medium">"{searchTerm}"</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Agent Performance Report Modal */}
      {isReportOpen && selectedAgent && (
        <AgentPerformanceReport
          agent={selectedAgent}
          onClose={handleCloseReport}
        />
      )}

      {/* Contact View Modal */}
      {contactViewState.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative">
            {!contactViewState.showContactCard ? (
              <>
                {/* Phone Last 4 Digits Input Form */}
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-blue-900 mb-2">Verify Phone Number</h3>
                  <p className="text-sm text-gray-600 mb-4">Please enter the last 4 digits of the phone number to view contact details</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="phoneLast4" className="block text-sm font-medium text-gray-700 mb-2">
                      Last 4 Digits of Phone Number
                    </label>
                    <input
                      type="text"
                      id="phoneLast4"
                      value={contactViewState.phoneLast4}
                      onChange={(e) => {
                        // Only allow numbers and limit to 4 digits
                        const value = e.target.value.replace(/\D/g, '').slice(0, 4)
                        setContactViewState(prev => ({ ...prev, phoneLast4: value, error: '' }))
                      }}
                      placeholder="e.g., 3210"
                      maxLength={4}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handlePhoneLast4Submit()
                        }
                      }}
                    />
                    {contactViewState.error && (
                      <p className="mt-1 text-sm text-red-600">{contactViewState.error}</p>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleCloseContactView}
                      className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handlePhoneLast4Submit}
                      className="flex-1 px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-medium rounded-lg transition-colors"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Contact Details Card */}
                <div className="mb-4 relative">
                  {/* Close Button */}
                  <button
                    onClick={handleCloseContactView}
                    className="absolute top-0 right-0 text-gray-500 hover:text-gray-700 transition-colors"
                    title="Close"
                  >
                    <HiX className="w-6 h-6" />
                  </button>
                  <h3 className="text-xl font-bold text-blue-900 mb-4">Contact Details</h3>
                  {getAgentContact() && (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200">
                      <div>
                        <span className="text-sm font-medium text-gray-600">Phone Number:</span>
                        <p className="text-sm text-gray-900 mt-1">{getAgentContact().phone}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">Email:</span>
                        <p className="text-sm text-gray-900 mt-1">{getAgentContact().email}</p>
                      </div>
                    </div>
                  )}
                  {/* Timer */}
                  <div className="mt-4 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#0A4DAD] text-white text-xl font-bold">
                      {contactViewState.timer}
                    </div>
                    <p className="text-sm text-gray-600 mt-2">Seconds remaining</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PerformanceAnalysis

