import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { HiEye, HiX, HiSearch } from 'react-icons/hi'
import { getSalesEmployeeId } from '../utils/agentUtils'

function CommissionHistory() {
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
  const allCommissionData = [
    {
      id: 1,
      agentName: 'Shiv Jha',
      agentId: 'S002-P009',
      status: 'Active'
    },
    {
      id: 2,
      agentName: 'Rajesh Kumar',
      agentId: 'S001-P001',
      status: 'Active'
    },
    {
      id: 3,
      agentName: 'Priya Sharma',
      agentId: 'S001-P002',
      status: 'Active'
    },
    {
      id: 4,
      agentName: 'Amit Patel',
      agentId: 'S001-P003',
      status: 'Active'
    },
    {
      id: 5,
      agentName: 'Sneha Reddy',
      agentId: 'S001-P004',
      status: 'Inactive'
    }
  ]

  // Filter commission data to only show parent agents onboarded by current sales employee
  const commissionData = useMemo(() => {
    return allCommissionData.filter(record => {
      const agentSalesId = getSalesEmployeeId(record.agentId)
      return agentSalesId === currentSalesId
    })
  }, [currentSalesId])

  const [selectedAgent, setSelectedAgent] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1) // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [searchTerm, setSearchTerm] = useState('')

  // Filter commission data based on search term
  const filteredCommissionData = useMemo(() => {
    if (!searchTerm.trim()) {
      return commissionData
    }
    const searchLower = searchTerm.toLowerCase()
    return commissionData.filter(record => 
      record.agentName.toLowerCase().includes(searchLower) ||
      record.agentId.toLowerCase().includes(searchLower) ||
      record.status.toLowerCase().includes(searchLower)
    )
  }, [commissionData, searchTerm])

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
    
    let currentActiveCommission = 30 // Starting commission
    
    for (let day = 1; day <= daysInMonth; day++) {
      const hasChange = changeDays.includes(day)
      let changedCommission = null
      
      if (hasChange) {
        // On the day of change, show the new commission value
        changedCommission = changeValues[day]
        // The current commission on the change day is still the old value
        data.push({
          date: day,
          currentCommission: currentActiveCommission,
          changedCommission: changedCommission,
          hasChange: true
        })
        // Update the active commission for next day onwards
        currentActiveCommission = changedCommission
      } else {
        // No change on this day, use the current active commission
        data.push({
          date: day,
          currentCommission: currentActiveCommission,
          changedCommission: null,
          hasChange: false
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
    const agent = filteredCommissionData.find(a => a.agentId === agentId)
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

      {/* Search Filter */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="relative">
          <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by agent name, ID, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          />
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
              {filteredCommissionData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <p className="text-gray-600">
                      {searchTerm ? 'No commission records found matching your search' : 'No commission records found'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCommissionData.map((record) => (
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
        {filteredCommissionData.length > 0 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing <span className="text-gray-900 font-medium">{filteredCommissionData.length}</span> of{' '}
                <span className="text-gray-900 font-medium">{commissionData.length}</span> records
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
                            <td colSpan="4" className="px-6 py-12 text-center">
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