import { useState, useMemo, useEffect } from 'react'
import { HiFilter, HiPencil, HiCheck, HiX, HiSearch } from 'react-icons/hi'
import { getSalesEmployeeId } from '../utils/agentUtils'

function OnboardedParentAnalysis() {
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
    
    // Listen for profile updates
    const handleProfileUpdate = () => loadSalesProfile()
    window.addEventListener('salesProfileUpdated', handleProfileUpdate)
    window.addEventListener('storage', handleProfileUpdate)
    
    return () => {
      window.removeEventListener('salesProfileUpdated', handleProfileUpdate)
      window.removeEventListener('storage', handleProfileUpdate)
    }
  }, [])

  // Helper function to get date string for X days from today
  const getDateString = (daysFromToday) => {
    const date = new Date()
    date.setDate(date.getDate() + daysFromToday)
    return date.toISOString().split('T')[0]
  }

  // Mock data - in production, this would come from an API
  // This should only include parent agents onboarded by the current sales employee
  const [allParentAgents, setAllParentAgents] = useState([
    {
      id: 'S002-P009',
      name: 'Shiv Jha',
      location: 'Mumbai, Maharashtra',
      status: 'Active',
      commissionCut: 30,
      dateJoined: getDateString(-365),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-2), amount: 2500 },
        { date: getDateString(-5), amount: 3000 },
        { date: getDateString(-10), amount: 2000 },
        { date: getDateString(-15), amount: 2500 },
        { date: getDateString(-20), amount: 2500 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-3), amount: 1200 },
        { date: getDateString(-6), amount: 1500 },
        { date: getDateString(-11), amount: 1300 },
        { date: getDateString(-16), amount: 1400 }
      ]
    },
    {
      id: 'S001-P001',
      name: 'Rajesh Kumar',
      location: 'Bangalore, Karnataka',
      status: 'Active',
      commissionCut: 5,
      dateJoined: getDateString(-365),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-2), amount: 2500 },
        { date: getDateString(-5), amount: 3000 },
        { date: getDateString(-10), amount: 2000 },
        { date: getDateString(-15), amount: 2500 },
        { date: getDateString(-20), amount: 2500 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-3), amount: 1200 },
        { date: getDateString(-6), amount: 1500 },
        { date: getDateString(-11), amount: 1300 },
        { date: getDateString(-16), amount: 1400 }
      ]
    },
    {
      id: 'S001-P002',
      name: 'Priya Sharma',
      location: 'Mumbai, Maharashtra',
      status: 'Active',
      commissionCut: 10,
      dateJoined: getDateString(-300),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-3), amount: 4500 },
        { date: getDateString(-8), amount: 4800 },
        { date: getDateString(-12), amount: 4600 },
        { date: getDateString(-18), amount: 5000 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-4), amount: 2200 },
        { date: getDateString(-9), amount: 2400 },
        { date: getDateString(-13), amount: 2300 }
      ]
    },
    {
      id: 'S001-P003',
      name: 'Amit Patel',
      location: 'New Delhi, Delhi',
      status: 'Active',
      commissionCut: 15,
      dateJoined: getDateString(-240),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-1), amount: 5500 },
        { date: getDateString(-6), amount: 6000 },
        { date: getDateString(-11), amount: 5500 },
        { date: getDateString(-16), amount: 5500 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-2), amount: 3000 },
        { date: getDateString(-7), amount: 3200 },
        { date: getDateString(-12), amount: 3100 },
        { date: getDateString(-17), amount: 3300 }
      ]
    },
    {
      id: 'S001-P004',
      name: 'Sneha Reddy',
      location: 'Hyderabad, Telangana',
      status: 'Active',
      commissionCut: 5,
      dateJoined: getDateString(-180),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-4), amount: 2000 },
        { date: getDateString(-9), amount: 2600 },
        { date: getDateString(-14), amount: 2600 },
        { date: getDateString(-19), amount: 2600 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-5), amount: 800 },
        { date: getDateString(-10), amount: 900 },
        { date: getDateString(-15), amount: 850 }
      ]
    },
    {
      id: 'S001-P005',
      name: 'Vikram Singh',
      location: 'Noida, Uttar Pradesh',
      status: 'Inactive',
      commissionCut: 20,
      dateJoined: getDateString(-120),
      isEditingCommission: false,
      earningsRecords: [],
      earningsFromChildDistributors: []
    },
    {
      id: 'S001-P006',
      name: 'Anjali Mehta',
      location: 'Pune, Maharashtra',
      status: 'Active',
      commissionCut: 10,
      dateJoined: getDateString(-90),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-2), amount: 3800 },
        { date: getDateString(-7), amount: 3800 },
        { date: getDateString(-13), amount: 3800 },
        { date: getDateString(-17), amount: 3800 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-3), amount: 1800 },
        { date: getDateString(-8), amount: 1900 },
        { date: getDateString(-14), amount: 1750 }
      ]
    },
    {
      id: 'S001-P007',
      name: 'Rohit Verma',
      location: 'Chennai, Tamil Nadu',
      status: 'Active',
      commissionCut: 25,
      dateJoined: getDateString(-60),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-1), amount: 8000 },
        { date: getDateString(-5), amount: 8000 },
        { date: getDateString(-10), amount: 8000 },
        { date: getDateString(-15), amount: 8000 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-2), amount: 4500 },
        { date: getDateString(-6), amount: 4800 },
        { date: getDateString(-11), amount: 4600 },
        { date: getDateString(-16), amount: 4900 }
      ]
    },
    {
      id: 'PA-008',
      name: 'Kavita Nair',
      location: 'Kolkata, West Bengal',
      status: 'Active',
      commissionCut: 5,
      dateJoined: getDateString(-30),
      isEditingCommission: false,
      earningsRecords: [
        { date: getDateString(-2), amount: 1300 },
        { date: getDateString(-7), amount: 1300 },
        { date: getDateString(-12), amount: 1300 },
        { date: getDateString(-17), amount: 1300 },
        { date: getDateString(-22), amount: 1300 }
      ],
      earningsFromChildDistributors: [
        { date: getDateString(-3), amount: 500 },
        { date: getDateString(-8), amount: 600 },
        { date: getDateString(-13), amount: 550 }
      ]
    }
  ])

  // Initialize with filtered agents (only those onboarded by current sales employee)
  const [parentAgents, setParentAgents] = useState(() => {
    return allParentAgents.filter(agent => {
      const agentSalesId = getSalesEmployeeId(agent.id)
      return agentSalesId === currentSalesId
    })
  })
  
  // Update when sales ID or all agents change
  useEffect(() => {
    const filtered = allParentAgents.filter(agent => {
      const agentSalesId = getSalesEmployeeId(agent.id)
      return agentSalesId === currentSalesId
    })
    setParentAgents(filtered)
  }, [currentSalesId, allParentAgents])

  const [commissionCutFilter, setCommissionCutFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [salesFilter, setSalesFilter] = useState('MTD') // 'MTD', 'YTD'
  const [searchTerm, setSearchTerm] = useState('')
  const [editingCommission, setEditingCommission] = useState(null)
  const [tempCommissionValue, setTempCommissionValue] = useState('')

  // Generate commission cut filter options (multiples of 5 from 5 to 40)
  const commissionCutOptions = useMemo(() => {
    const options = ['All']
    for (let i = 5; i <= 40; i += 5) {
      options.push(i.toString())
    }
    return options
  }, [])

  // Helper function to check if a date falls within the filter range
  const isDateInRange = (dateString) => {
    if (!dateFrom && !dateTo) return true
    
    const date = new Date(dateString)
    date.setHours(0, 0, 0, 0)
    
    if (dateFrom && dateTo) {
      const fromDate = new Date(dateFrom)
      fromDate.setHours(0, 0, 0, 0)
      const toDate = new Date(dateTo)
      toDate.setHours(23, 59, 59, 999)
      return date >= fromDate && date <= toDate
    } else if (dateFrom) {
      const fromDate = new Date(dateFrom)
      fromDate.setHours(0, 0, 0, 0)
      return date >= fromDate
    } else if (dateTo) {
      const toDate = new Date(dateTo)
      toDate.setHours(23, 59, 59, 999)
      return date <= toDate
    }
    return true
  }

  // Calculate earnings for an agent within the date range
  const calculateEarningsInRange = (agent) => {
    if (!agent.earningsRecords || agent.earningsRecords.length === 0) return 0
    return agent.earningsRecords
      .filter(record => isDateInRange(record.date))
      .reduce((sum, record) => sum + record.amount, 0)
  }

  // Calculate MTD (Month To Date) sales from agent
  const calculateMTD = (agent) => {
    if (!agent.earningsRecords || agent.earningsRecords.length === 0) return 0
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    
    return agent.earningsRecords
      .filter(record => {
        const recordDate = new Date(record.date)
        return recordDate >= firstDayOfMonth && recordDate <= now
      })
      .reduce((sum, record) => sum + record.amount, 0)
  }

  // Calculate YTD (Year To Date) sales from agent
  const calculateYTD = (agent) => {
    if (!agent.earningsRecords || agent.earningsRecords.length === 0) return 0
    const now = new Date()
    const firstDayOfYear = new Date(now.getFullYear(), 0, 1)
    
    return agent.earningsRecords
      .filter(record => {
        const recordDate = new Date(record.date)
        return recordDate >= firstDayOfYear && recordDate <= now
      })
      .reduce((sum, record) => sum + record.amount, 0)
  }

  // Calculate MTD (Month To Date) sales from agent distributors
  const calculateMTDChildDistributors = (agent) => {
    if (!agent.earningsFromChildDistributors || agent.earningsFromChildDistributors.length === 0) return 0
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    
    return agent.earningsFromChildDistributors
      .filter(record => {
        const recordDate = new Date(record.date)
        return recordDate >= firstDayOfMonth && recordDate <= now
      })
      .reduce((sum, record) => sum + record.amount, 0)
  }

  // Calculate YTD (Year To Date) sales from agent distributors
  const calculateYTDChildDistributors = (agent) => {
    if (!agent.earningsFromChildDistributors || agent.earningsFromChildDistributors.length === 0) return 0
    const now = new Date()
    const firstDayOfYear = new Date(now.getFullYear(), 0, 1)
    
    return agent.earningsFromChildDistributors
      .filter(record => {
        const recordDate = new Date(record.date)
        return recordDate >= firstDayOfYear && recordDate <= now
      })
      .reduce((sum, record) => sum + record.amount, 0)
  }

  // Get sales from agent based on selected filter
  const getSalesFromAgent = (agent) => {
    if (salesFilter === 'MTD') {
      return calculateMTD(agent)
    } else if (salesFilter === 'YTD') {
      return calculateYTD(agent)
    }
    // Default to MTD if somehow filter is not set
    return calculateMTD(agent)
  }

  // Get sales from agent distributors based on selected filter
  const getSalesFromAgentDistributors = (agent) => {
    if (salesFilter === 'MTD') {
      return calculateMTDChildDistributors(agent)
    } else if (salesFilter === 'YTD') {
      return calculateYTDChildDistributors(agent)
    }
    // Default to MTD if somehow filter is not set
    return calculateMTDChildDistributors(agent)
  }

  // Get total sales (agent + agent distributors) based on selected filter
  const getTotalSales = (agent) => {
    const agentSales = getSalesFromAgent(agent)
    const agentDistributorSales = getSalesFromAgentDistributors(agent)
    return agentSales + agentDistributorSales
  }

  // Filter parent agents (already filtered by sales ID, now apply search/filter)
  const filteredParentAgents = useMemo(() => {
    return parentAgents.filter(agent => {
      const matchesCommissionCut = commissionCutFilter === 'All' || 
                                   agent.commissionCut === parseInt(commissionCutFilter)
      
      // Search filter - matches name, ID, or location
      const matchesSearch = searchTerm === '' || 
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.location.toLowerCase().includes(searchTerm.toLowerCase())
      
      return matchesCommissionCut && matchesSearch
    })
  }, [parentAgents, commissionCutFilter, searchTerm])
  
  // Handle commission save - update local state and sync with agent profile
  const handleSaveCommission = (agentId) => {
    const value = parseInt(tempCommissionValue)
    if (value >= 5 && value <= 40 && value % 5 === 0) {
      const updatedAgents = parentAgents.map(agent => 
        agent.id === agentId 
          ? { ...agent, commissionCut: value, isEditingCommission: false }
          : agent
      )
      setParentAgents(updatedAgents)
      setAllParentAgents(prev => prev.map(agent => 
        agent.id === agentId ? { ...agent, commissionCut: value } : agent
      ))
      
      // Always update the agent-specific storage key
      // This ensures the commission is stored for the agent, whether they're logged in or not
      const agentKey = `agent_${agentId}`
      const agentProfile = localStorage.getItem(agentKey)
      if (agentProfile) {
        const profile = JSON.parse(agentProfile)
        profile.commissionCut = value
        profile.agentId = agentId // Ensure agentId is set
        localStorage.setItem(agentKey, JSON.stringify(profile))
      } else {
        // Create a new profile entry for this agent with the commission
        const newProfile = {
          agentId: agentId,
          commissionCut: value
        }
        localStorage.setItem(agentKey, JSON.stringify(newProfile))
      }
      
      // Also update agentProfile if this agent is currently logged in
      const currentAgentProfile = localStorage.getItem('agentProfile')
      if (currentAgentProfile) {
        const profile = JSON.parse(currentAgentProfile)
        if (profile.agentId === agentId) {
          profile.commissionCut = value
          localStorage.setItem('agentProfile', JSON.stringify(profile))
          // Dispatch event to notify dashboard of commission change
          window.dispatchEvent(new Event('profileUpdated'))
        }
      }
      
      // Dispatch a custom event specifically for commission updates
      // This allows other components to listen for commission changes
      window.dispatchEvent(new CustomEvent('commissionUpdated', { 
        detail: { agentId, commissionCut: value } 
      }))
      
      setEditingCommission(null)
      setTempCommissionValue('')
      // TODO: Call API to update commission in backend
    } else {
      alert('Commission cut must be between 5% and 40% and a multiple of 5')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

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

  const handleEditCommission = (agentId) => {
    const agent = parentAgents.find(a => a.id === agentId)
    if (agent) {
      setEditingCommission(agentId)
      setTempCommissionValue(agent.commissionCut.toString())
    }
  }

  const handleCancelEdit = () => {
    setEditingCommission(null)
    setTempCommissionValue('')
  }

  const handleCommissionChange = (e) => {
    const value = e.target.value
    // Allow only numbers and validate range (up to 40% for parent agents)
    if (value === '' || (parseInt(value) >= 5 && parseInt(value) <= 40)) {
      setTempCommissionValue(value)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Onboarded Distributors Analysis</h2>
        <p className="text-gray-600 mt-1">Manage and analyze Distributors you've onboarded</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Filter */}
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <div className="relative">
              <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, ID, or location..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
              />
            </div>
          </div>
          {/* Commission Cut Filter */}
          <div className="flex-1">
            <label htmlFor="commissionCut" className="block text-sm font-medium text-gray-700 mb-2">
              Commission offered
            </label>
            <div className="relative">
              <HiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
              <select
                id="commissionCut"
                value={commissionCutFilter}
                onChange={(e) => setCommissionCutFilter(e.target.value)}
                className="w-full pl-10 pr-8 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent appearance-none cursor-pointer"
              >
                {commissionCutOptions.map(option => (
                  <option key={option} value={option}>
                    {option === 'All' ? 'All Commission Cut' : `${option}%`}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Date Range Filter */}
          <div className="flex-1">
            <label htmlFor="dateFrom" className="block text-sm font-medium text-gray-700 mb-2">
              From this date
            </label>
            <input
              type="date"
              id="dateFrom"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            />
          </div>
          <div className="flex-1">
            <label htmlFor="dateTo" className="block text-sm font-medium text-gray-700 mb-2">
              To this date
            </label>
            <input
              type="date"
              id="dateTo"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setDateFrom('')
                setDateTo('')
                setCommissionCutFilter('All')
                setSalesFilter('MTD')
                setSearchTerm('')
              }}
              className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
        
        {/* Sales Filter Buttons */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sales Filter
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSalesFilter('MTD')
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                salesFilter === 'MTD'
                  ? 'bg-[#0A4DAD] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              type="button"
              onClick={() => {
                setSalesFilter('YTD')
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                salesFilter === 'YTD'
                  ? 'bg-[#0A4DAD] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>
      </div>

      {/* Parent Agents Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Distributor Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Distributor ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Commission offered
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Date Joined
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Total Sale from Distributor
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Total Sale from Agent under Distributor
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Total Sales
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredParentAgents.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center">
                    <p className="text-gray-600">No parent agents found matching your criteria</p>
                  </td>
                </tr>
              ) : (
                filteredParentAgents.map((agent) => (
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
                      <div className="text-sm text-gray-700">{agent.location}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {editingCommission === agent.id ? (
                        <div className="flex items-center justify-center space-x-2">
                          <input
                            type="number"
                            min="5"
                            max="40"
                            step="5"
                            value={tempCommissionValue}
                            onChange={handleCommissionChange}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleSaveCommission(agent.id)
                              } else if (e.key === 'Escape') {
                                handleCancelEdit()
                              }
                            }}
                            className="w-20 px-2 py-1 bg-gray-100 border border-gray-300 rounded text-gray-900 text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                            autoFocus
                          />
                          <span className="text-sm text-gray-600">%</span>
                          <button
                            onClick={() => handleSaveCommission(agent.id)}
                            className="p-1 text-green-400 hover:text-green-300 transition-colors"
                            title="Save"
                          >
                            <HiCheck className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-1 text-red-400 hover:text-red-300 transition-colors"
                            title="Cancel"
                          >
                            <HiX className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">
                            {agent.commissionCut}%
                          </span>
                          <button
                            onClick={() => handleEditCommission(agent.id)}
                            className="p-1 text-gray-600 hover:text-[#0A4DAD] transition-colors"
                            title="Edit Commission Cut"
                          >
                            <HiPencil className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700">{formatDate(agent.dateJoined)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-semibold text-[#F6C336]">
                        ₹{getSalesFromAgent(agent).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-semibold text-blue-400">
                        ₹{getSalesFromAgentDistributors(agent).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-semibold text-green-400">
                        ₹{getTotalSales(agent).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(agent.status)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {filteredParentAgents.length > 0 && (
          <div className="bg-gray-100 px-6 py-4 border-t border-gray-300">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing <span className="text-gray-900 font-medium">{filteredParentAgents.length}</span> of{' '}
                <span className="text-gray-900 font-medium">{parentAgents.length}</span> parent agents
              </p>
              {commissionCutFilter !== 'All' && (
                <p className="text-sm text-gray-600">
                  Filtered by: <span className="text-gray-900 font-medium">{commissionCutFilter}%</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default OnboardedParentAnalysis

