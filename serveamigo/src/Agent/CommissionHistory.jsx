import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { HiEye, HiX } from 'react-icons/hi'
import { getParentAgentId, getAgentLevel } from '../utils/agentUtils'

function CommissionHistory() {
  // Get current agent ID and level
  const [currentAgentId, setCurrentAgentId] = useState('S002-P009')
  const [agentLevel, setAgentLevel] = useState('parent')

  useEffect(() => {
    const loadAgentProfile = () => {
      const saved = localStorage.getItem('agentProfile')
      if (saved) {
        const profile = JSON.parse(saved)
        const agentId = profile.agentId || 'S002-P009'
        const level = getAgentLevel(agentId)
        setCurrentAgentId(agentId)
        setAgentLevel(level || 'parent')
      }
    }
    loadAgentProfile()

    const handleProfileUpdate = () => loadAgentProfile()
    window.addEventListener('profileUpdated', handleProfileUpdate)
    window.addEventListener('storage', handleProfileUpdate)

    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate)
      window.removeEventListener('storage', handleProfileUpdate)
    }
  }, [])

  // Mock data - Child agents (for parent agents to view)
  const allChildAgents = [
    {
      id: 'S002-P009-C001',
      name: 'Rajesh Kumar',
      joinedDate: '2024-01-15',
      status: 'Active',
      commissionEarned: 12500,
      commissionCut: 5,
      commissionFromChildDistributors: 3200
    },
    {
      id: 'S002-P009-C002',
      name: 'Priya Sharma',
      joinedDate: '2024-02-20',
      status: 'Active',
      commissionEarned: 18900,
      commissionCut: 10,
      commissionFromChildDistributors: 4500
    },
    {
      id: 'S002-P009-C003',
      name: 'Amit Patel',
      joinedDate: '2024-03-10',
      status: 'Inactive',
      commissionEarned: 8500,
      commissionCut: 5,
      commissionFromChildDistributors: 2100
    },
    {
      id: 'S002-P009-C004',
      name: 'Sneha Reddy',
      joinedDate: '2024-04-05',
      status: 'Active',
      commissionEarned: 15200,
      commissionCut: 15,
      commissionFromChildDistributors: 3800
    },
    {
      id: 'S002-P009-C005',
      name: 'Vikram Singh',
      joinedDate: '2024-05-12',
      status: 'Active',
      commissionEarned: 22100,
      commissionCut: 10,
      commissionFromChildDistributors: 5600
    },
    {
      id: 'S002-P009-C006',
      name: 'Anjali Mehta',
      joinedDate: '2024-06-18',
      status: 'Inactive',
      commissionEarned: 9800,
      commissionCut: 5,
      commissionFromChildDistributors: 2400
    },
    {
      id: 'S002-P009-C007',
      name: 'Rohit Verma',
      joinedDate: '2024-07-22',
      status: 'Active',
      commissionEarned: 16750,
      commissionCut: 20,
      commissionFromChildDistributors: 4200
    },
    {
      id: 'S002-P009-C008',
      name: 'Kavita Nair',
      joinedDate: '2024-08-30',
      status: 'Active',
      commissionEarned: 20300,
      commissionCut: 10,
      commissionFromChildDistributors: 5100
    }
  ]

  // Mock data - Grandchildren (for child agents to view)
  const allGrandchildren = [
    {
      id: 'S002-P009-C001-GC001',
      name: 'Sumit Jha',
      joinedDate: '2024-01-15',
      status: 'Active',
      commissionEarned: 8500,
      commissionCut: 5,
      commissionFromGrandchildDistributors: 0
    },
    {
      id: 'S002-P009-C001-GC002',
      name: 'Priya Sharma',
      joinedDate: '2024-02-20',
      status: 'Active',
      commissionEarned: 11200,
      commissionCut: 10,
      commissionFromGrandchildDistributors: 0
    },
    {
      id: 'S002-P009-C001-GC003',
      name: 'Amit Patel',
      joinedDate: '2024-03-10',
      status: 'Inactive',
      commissionEarned: 6200,
      commissionCut: 5,
      commissionFromGrandchildDistributors: 0
    },
    {
      id: 'S002-P009-C001-GC004',
      name: 'Sneha Reddy',
      joinedDate: '2024-04-05',
      status: 'Active',
      commissionEarned: 9800,
      commissionCut: 15,
      commissionFromGrandchildDistributors: 0
    },
    {
      id: 'S002-P009-C001-GC005',
      name: 'Vikram Singh',
      joinedDate: '2024-05-12',
      status: 'Active',
      commissionEarned: 14500,
      commissionCut: 10,
      commissionFromGrandchildDistributors: 0
    }
  ]

  // Filter and convert to commission data format based on agent level
  const commissionData = useMemo(() => {
    let filtered = []
    
    if (agentLevel === 'parent') {
      // For parent agents: show child agents
      filtered = allChildAgents.filter(agent => {
        const parentId = getParentAgentId(agent.id)
        return parentId === currentAgentId
      })
    } else if (agentLevel === 'child') {
      // For child agents: show grandchildren
      filtered = allGrandchildren.filter(agent => {
        const parentId = getParentAgentId(agent.id)
        return parentId === currentAgentId
      })
    }
    
    // Convert to commission data format
    return filtered.map((agent, index) => ({
      id: index + 1,
      agentName: agent.name,
      agentId: agent.id,
      status: agent.status
    }))
  }, [currentAgentId, agentLevel])

  const [selectedAgent, setSelectedAgent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1) // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  // Get current date for default values
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth() + 1
  const currentYear = currentDate.getFullYear()

  // Generate years list (current year and 5 years back)
  const years = useMemo(() => {
    const yearList = []
    for (let i = 0; i < 6; i++) {
      yearList.push(currentYear - i)
    }
    return yearList
  }, [currentYear])

  // Month names
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  // Get number of days in selected month
  const getDaysInMonth = (month, year) => {
    return new Date(year, month, 0).getDate()
  }

  // Generate commission data for each day of the month
  const generateCommissionData = (month, year) => {
    const daysInMonth = getDaysInMonth(month, year)
    const data = []
    
    // Mock commission changes - some days have changes, some don't
    const changeDays = [5, 12, 18, 25] // Days with commission changes
    const changeValues = {
      5: 35,   // Day 5 changes to 35%
      12: 40,  // Day 12 changes to 40%
      18: 32,  // Day 18 changes to 32%
      25: 38   // Day 25 changes to 38%
    }
    
    // Timestamps for changes (mock times when changes were made)
    const changeTimestamps = {
      5: '10:30:45 AM',
      12: '02:15:20 PM',
      18: '09:45:10 AM',
      25: '04:20:35 PM'
    }
    
    let currentActiveCommission = 30 // Starting commission
    
    for (let day = 1; day <= daysInMonth; day++) {
      const hasChange = changeDays.includes(day)
      let changedCommission = null
      let timestamp = null
      
      if (hasChange) {
        // On the day of change, show the new commission value
        changedCommission = changeValues[day]
        // Generate timestamp for the change
        const date = new Date(year, month - 1, day)
        const timeString = changeTimestamps[day] || '12:00:00 PM'
        timestamp = `${date.toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        })} ${timeString}`
        
        // The current commission on the change day is still the old value
        data.push({
          date: day,
          currentCommission: currentActiveCommission,
          changedCommission: changedCommission,
          hasChange: true,
          timestamp: timestamp
        })
        // Update the active commission for next day onwards
        currentActiveCommission = changedCommission
      } else {
        // No change on this day, use the current active commission
        // Generate a default timestamp for the day
        const date = new Date(year, month - 1, day)
        timestamp = `${date.toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        })} 12:00:00 AM`
        
        data.push({
          date: day,
          currentCommission: currentActiveCommission,
          changedCommission: null,
          hasChange: false,
          timestamp: timestamp
        })
      }
    }
    
    return data
  }

  const commissionDetails = useMemo(() => {
    if (!selectedAgent) return []
    return generateCommissionData(selectedMonth, selectedYear)
  }, [selectedAgent, selectedMonth, selectedYear])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isModalOpen])

  const getStatusBadge = (status) => {
    return status === 'Active' ? (
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-300">
        Active
      </span>
    ) : (
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-300">
        Inactive
      </span>
    )
  }

  const handleSeeCommission = (agentId, agentName) => {
    const agent = commissionData.find(a => a.agentId === agentId)
    if (agent) {
      setSelectedAgent({ ...agent, agentName })
      setIsModalOpen(true)
      // Reset to current month/year when opening
      setSelectedMonth(currentMonth)
      setSelectedYear(currentYear)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedAgent(null)
  }

  const formatDate = (day, month, year) => {
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Commission History</h2>
          <p className="text-gray-600 mt-1">View and manage commission records for all agents</p>
        </div>
      </div>

      {/* Commission History Table */}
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
                  Status
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {commissionData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <p className="text-gray-600">No commission records found</p>
                  </td>
                </tr>
              ) : (
                commissionData.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-gray-100/50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{record.agentName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700">{record.agentId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(record.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleSeeCommission(record.agentId, record.agentName)}
                        className="inline-flex items-center space-x-1 px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <HiEye className="w-4 h-4" />
                        <span>See Commission</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {commissionData.length > 0 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing <span className="text-gray-900 font-medium">{commissionData.length}</span> records
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Commission Details Modal */}
      {isModalOpen && selectedAgent && createPortal(
        <div className="fixed inset-0 z-9999 overflow-y-auto" style={{ zIndex: 9999 }}>
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div 
              className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-50"
              onClick={handleCloseModal}
              style={{ zIndex: 9998 }}
            ></div>

            {/* Modal panel */}
            <div 
              className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-6xl w-full border border-gray-200"
              style={{ zIndex: 9999 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-b border-gray-200">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Commission History</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedAgent.agentName} - {selectedAgent.agentId}
                  </p>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <HiX className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="px-6 py-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                {/* Filters */}
                <div className="bg-white rounded-lg p-4 mb-6 border border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Month Filter */}
                    <div>
                      <label htmlFor="monthFilter" className="block text-sm font-medium text-gray-700 mb-2">
                        Select Month
                      </label>
                      <select
                        id="monthFilter"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer"
                      >
                        {monthNames.map((month, index) => (
                          <option key={index + 1} value={index + 1}>
                            {month}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Year Filter */}
                    <div>
                      <label htmlFor="yearFilter" className="block text-sm font-medium text-gray-700 mb-2">
                        Select Year
                      </label>
                      <select
                        id="yearFilter"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer"
                      >
                        {years.map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Commission Details Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Date (1 to 31 of {monthNames[selectedMonth - 1]})
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Timestamp
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Current Commission
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            Changed Commission
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                            New Changes Will Be In Effect From The Next Day Onwards
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {commissionDetails.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="px-6 py-12 text-center">
                              <p className="text-gray-600">No commission data available</p>
                            </td>
                          </tr>
                        ) : (
                          commissionDetails.map((detail) => {
                            const nextDay = detail.date < getDaysInMonth(selectedMonth, selectedYear) 
                              ? detail.date + 1 
                              : null
                            const effectDate = nextDay 
                              ? formatDate(nextDay, selectedMonth, selectedYear)
                              : null
                            
                            return (
                              <tr
                                key={detail.date}
                                className={`hover:bg-gray-100/50 transition-colors ${
                                  detail.hasChange ? 'bg-blue-50/30' : ''
                                }`}
                              >
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">
                                    {formatDate(detail.date, selectedMonth, selectedYear)}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-600">
                                    {detail.timestamp}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-700 font-semibold">
                                    {detail.currentCommission}%
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {detail.changedCommission ? (
                                    <div className="text-sm text-[#0A4DAD] font-semibold">
                                      {detail.changedCommission}%
                                    </div>
                                  ) : (
                                    <div className="text-sm text-gray-400">-</div>
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  {detail.hasChange && effectDate ? (
                                    <div className="text-sm text-green-700 font-medium">
                                      {effectDate}
                                    </div>
                                  ) : (
                                    <div className="text-sm text-gray-400">-</div>
                                  )}
                                </td>
                              </tr>
                            )
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Table Footer */}
                  {commissionDetails.length > 0 && (
                    <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-600">
                          Showing <span className="text-gray-900 font-medium">{commissionDetails.length}</span> days for {monthNames[selectedMonth - 1]} {selectedYear}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
                <button
                  onClick={handleCloseModal}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

export default CommissionHistory


