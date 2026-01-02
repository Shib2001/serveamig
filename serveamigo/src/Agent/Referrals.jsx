import { useState, useMemo, useEffect } from 'react'
import { HiSearch, HiFilter, HiSortAscending, HiSortDescending, HiPencil, HiCheckCircle, HiXCircle } from 'react-icons/hi'
import { getParentAgentId } from '../utils/agentUtils'

function Referrals() {
  // Get current parent agent ID
  const [currentParentAgentId, setCurrentParentAgentId] = useState('S002-P009')
  // Parent agent's commission (set by sales person)
  const [parentAgentCommission, setParentAgentCommission] = useState(30)
  
  useEffect(() => {
    const loadAgentProfile = () => {
      const saved = localStorage.getItem('agentProfile')
      if (saved) {
        const profile = JSON.parse(saved)
        const agentId = profile.agentId || 'S002-P009'
        setCurrentParentAgentId(agentId)
        
        // Load parent agent's commission (set by sales person)
        // Priority 1: Check agent_{agentId} first (source of truth for upline changes)
        if (agentId) {
          const agentKey = `agent_${agentId}`
          const agentData = localStorage.getItem(agentKey)
          if (agentData) {
            const agentProfile = JSON.parse(agentData)
            if (agentProfile.commissionCut !== undefined && agentProfile.commissionCut !== null) {
              // Sync to agentProfile so it stays updated
              profile.commissionCut = agentProfile.commissionCut
              localStorage.setItem('agentProfile', JSON.stringify(profile))
              setParentAgentCommission(agentProfile.commissionCut)
              return
            }
          }
        }
        
        // Priority 2: If not found in agent_{agentId}, check agentProfile
        if (profile.commissionCut !== undefined && profile.commissionCut !== null) {
          setParentAgentCommission(profile.commissionCut)
        } else {
          // Default fallback
          setParentAgentCommission(30)
        }
      }
    }
    loadAgentProfile()
    
    // Listen for profile updates
    const handleProfileUpdate = () => loadAgentProfile()
    const handleCommissionUpdate = () => loadAgentProfile() // Listen for commission updates
    
    window.addEventListener('profileUpdated', handleProfileUpdate)
    window.addEventListener('storage', handleProfileUpdate)
    window.addEventListener('commissionUpdated', handleCommissionUpdate) // Listen for commission updates
    
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate)
      window.removeEventListener('storage', handleProfileUpdate)
      window.removeEventListener('commissionUpdated', handleCommissionUpdate) // Clean up
    }
  }, [])

  // Date filter state
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  
  // MTD/YTD filter state for each card
  const [totalFilter, setTotalFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [activeFilter, setActiveFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [inactiveFilter, setInactiveFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [commissionFilter, setCommissionFilter] = useState('all') // 'all', 'mtd', 'ytd'
  
  // Mock data - in production, this would come from an API
  // These are all child agents - will be filtered by current parent agent ID
  const [allReferrals, setAllReferrals] = useState([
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
    },
    {
      id: 'S001-P001-C001',
      name: 'Other Parent Child',
      joinedDate: '2024-01-15',
      status: 'Active',
      commissionEarned: 12500,
      commissionCut: 5,
      commissionFromChildDistributors: 3200
    }
  ])

  // Filter to only show child agents onboarded by current parent agent
  const referrals = useMemo(() => {
    return allReferrals.filter(referral => {
      const parentId = getParentAgentId(referral.id)
      return parentId === currentParentAgentId
    })
  }, [allReferrals, currentParentAgentId])
  
  const [referralsState, setReferrals] = useState(referrals)
  
  // Update state when filtered referrals change
  useEffect(() => {
    setReferrals(referrals)
  }, [referrals])

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [commissionCutFilter, setCommissionCutFilter] = useState('All')
  const [sortBy, setSortBy] = useState('latest') // 'latest' or 'oldest'
  const [editingCommissionCut, setEditingCommissionCut] = useState(null) // Track which row is being edited
  const [editValue, setEditValue] = useState('') // Store the value being edited

  // Helper function to get MTD date range
  const getMTDRange = () => {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    return {
      from: firstDayOfMonth.toISOString().split('T')[0],
      to: now.toISOString().split('T')[0]
    }
  }

  // Helper function to get YTD date range
  const getYTDRange = () => {
    const now = new Date()
    const firstDayOfYear = new Date(now.getFullYear(), 0, 1)
    return {
      from: firstDayOfYear.toISOString().split('T')[0],
      to: now.toISOString().split('T')[0]
    }
  }

  // Helper function to check if a date falls within the filter range
  const isDateInRange = (dateString, filterType = 'all') => {
    // Apply MTD/YTD filter if specified
    let effectiveDateFrom = dateFrom
    let effectiveDateTo = dateTo
    
    if (filterType === 'mtd') {
      const mtdRange = getMTDRange()
      effectiveDateFrom = mtdRange.from
      effectiveDateTo = mtdRange.to
    } else if (filterType === 'ytd') {
      const ytdRange = getYTDRange()
      effectiveDateFrom = ytdRange.from
      effectiveDateTo = ytdRange.to
    }
    
    if (!effectiveDateFrom && !effectiveDateTo) return true
    
    const date = new Date(dateString)
    date.setHours(0, 0, 0, 0)
    
    if (effectiveDateFrom && effectiveDateTo) {
      const fromDate = new Date(effectiveDateFrom)
      fromDate.setHours(0, 0, 0, 0)
      const toDate = new Date(effectiveDateTo)
      toDate.setHours(23, 59, 59, 999)
      return date >= fromDate && date <= toDate
    } else if (effectiveDateFrom) {
      const fromDate = new Date(effectiveDateFrom)
      fromDate.setHours(0, 0, 0, 0)
      return date >= fromDate
    } else if (effectiveDateTo) {
      const toDate = new Date(effectiveDateTo)
      toDate.setHours(23, 59, 59, 999)
      return date <= toDate
    }
    return true
  }

  // Calculate overall stats based on date filter
  const stats = useMemo(() => {
    // Filter referrals for each card based on their respective filters
    const referralsForTotal = referralsState.filter(r => isDateInRange(r.joinedDate, totalFilter))
    const referralsForActive = referralsState.filter(r => isDateInRange(r.joinedDate, activeFilter))
    const referralsForInactive = referralsState.filter(r => isDateInRange(r.joinedDate, inactiveFilter))
    const referralsForCommission = referralsState.filter(r => isDateInRange(r.joinedDate, commissionFilter))
    
    const total = referralsForTotal.length
    const active = referralsForActive.filter(r => r.status === 'Active').length
    const inactive = referralsForInactive.filter(r => r.status === 'Inactive').length
    const totalCommission = referralsForCommission.reduce((sum, r) => sum + r.commissionEarned, 0)
    
    return { total, active, inactive, totalCommission }
  }, [referralsState, dateFrom, dateTo, totalFilter, activeFilter, inactiveFilter, commissionFilter])

  // Filter and sort referrals (already filtered by parent ID, now apply search/filter)
  const filteredAndSortedReferrals = useMemo(() => {
    let filtered = referralsState.filter(referral => {
      const matchesSearch = referral.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          referral.id.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === 'All' || referral.status === statusFilter
      const matchesCommissionCut = commissionCutFilter === 'All' || 
                                   referral.commissionCut === parseInt(commissionCutFilter)
      return matchesSearch && matchesStatus && matchesCommissionCut
    })

    // Sort by joined date
    filtered.sort((a, b) => {
      const dateA = new Date(a.joinedDate)
      const dateB = new Date(b.joinedDate)
      return sortBy === 'latest' ? dateB - dateA : dateA - dateB
    })

    return filtered
  }, [referralsState, searchTerm, statusFilter, commissionCutFilter, sortBy])

  // Helper function to calculate commission to self
  const calculateCommissionToSelf = (commissionEarned, commissionCut) => {
    return (commissionEarned * commissionCut) / 100
  }

  // Helper function to calculate commission to child
  const calculateCommissionToChild = (commissionEarned, commissionCut) => {
    return commissionEarned - (commissionEarned * commissionCut) / 100
  }

  // Generate commission cut filter options (multiples of 5 from 5 to parent agent's commission)
  const commissionCutOptions = useMemo(() => {
    const options = ['All']
    const maxCommission = Math.min(40, parentAgentCommission) // Cap at 40% for display
    for (let i = 5; i <= maxCommission; i += 5) {
      options.push(i.toString())
    }
    return options
  }, [parentAgentCommission])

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
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-900/30 text-green-400 border border-green-700">
        Active
      </span>
    ) : (
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-300">
        Inactive
      </span>
    )
  }

  const handleEditCommissionCut = (referralId, currentValue) => {
    setEditingCommissionCut(referralId)
    setEditValue(currentValue.toString())
  }

  const handleSaveCommissionCut = (referralId) => {
    const newValue = parseInt(editValue)
    if (!isNaN(newValue) && newValue >= 5 && newValue <= parentAgentCommission && newValue % 5 === 0) {
      const updated = referralsState.map(r => 
        r.id === referralId ? { ...r, commissionCut: newValue } : r
      )
      setReferrals(updated)
      setAllReferrals(prev => prev.map(r => 
        r.id === referralId ? { ...r, commissionCut: newValue } : r
      ))
      
      // Update child agent profile in localStorage if it exists
      const agentKey = `agent_${referralId}`
      const agentProfile = localStorage.getItem(agentKey)
      if (agentProfile) {
        const profile = JSON.parse(agentProfile)
        profile.commissionCut = newValue
        profile.agentId = referralId // Ensure agentId is set
        localStorage.setItem(agentKey, JSON.stringify(profile))
      } else {
        // Create a new profile entry for this child agent with the commission
        const newProfile = {
          agentId: referralId,
          commissionCut: newValue
        }
        localStorage.setItem(agentKey, JSON.stringify(newProfile))
      }
      
      // Also update agentProfile if this is the current logged-in child agent
      const currentAgentProfile = localStorage.getItem('agentProfile')
      if (currentAgentProfile) {
        const profile = JSON.parse(currentAgentProfile)
        if (profile.agentId === referralId) {
          profile.commissionCut = newValue
          localStorage.setItem('agentProfile', JSON.stringify(profile))
          // Dispatch event to notify dashboard of commission change
          window.dispatchEvent(new Event('profileUpdated'))
        }
      }
      
      // Dispatch a custom event specifically for commission updates
      window.dispatchEvent(new CustomEvent('commissionUpdated', { 
        detail: { agentId: referralId, commissionCut: newValue } 
      }))
      
      setEditingCommissionCut(null)
      setEditValue('')
      // TODO: Call API to update commission in backend
    } else {
      alert(`Commission cut must be between 5% and ${parentAgentCommission}% (your total commission) and a multiple of 5`)
    }
  }

  const handleCancelEdit = () => {
    setEditingCommissionCut(null)
    setEditValue('')
  }

  const handleCommissionChange = (e) => {
    const value = e.target.value
    // Allow only numbers and validate range (max is parent agent's commission)
    if (value === '' || (parseInt(value) >= 5 && parseInt(value) <= parentAgentCommission)) {
      setEditValue(value)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">My distribution</h2>
        <p className="text-gray-600 mt-1">Track your distribution and your commission earnings</p>
      </div>

      {/* Date Filter */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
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
          <div>
            <button
              onClick={() => {
                setDateFrom('')
                setDateTo('')
              }}
              className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Distributors</h3>
            <div className="w-10 h-10 rounded-lg bg-[#0A4DAD]/20 flex items-center justify-center">
              <span className="text-[#0A4DAD] text-xl font-bold">{stats.total}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">All time Distributors</p>
          <div className="flex gap-2">
            <button
              onClick={() => setTotalFilter(totalFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                totalFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setTotalFilter(totalFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                totalFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Active</h3>
            <div className="w-10 h-10 rounded-lg bg-green-900/20 flex items-center justify-center">
              <span className="text-green-400 text-xl font-bold">{stats.active}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.active}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Currently active agents</p>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveFilter(activeFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                activeFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setActiveFilter(activeFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                activeFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Inactive</h3>
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
              <span className="text-gray-600 text-xl font-bold">{stats.inactive}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.inactive}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Inactive agents</p>
          <div className="flex gap-2">
            <button
              onClick={() => setInactiveFilter(inactiveFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                inactiveFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setInactiveFilter(inactiveFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                inactiveFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Commission To Self</h3>
            <div className="w-10 h-10 rounded-lg bg-[#F6C336]/20 flex items-center justify-center">
              <span className="text-[#F6C336] text-lg font-bold">₹</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">₹{stats.totalCommission.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Self Commission</p>
          <div className="flex gap-2">
            <button
              onClick={() => setCommissionFilter(commissionFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                commissionFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setCommissionFilter(commissionFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                commissionFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <HiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent appearance-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Commission Cut Filter */}
          <div className="relative">
            <HiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
            <select
              value={commissionCutFilter}
              onChange={(e) => setCommissionCutFilter(e.target.value)}
              className="pl-10 pr-8 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent appearance-none cursor-pointer"
            >
              {commissionCutOptions.map(option => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All Commission Cut' : `${option}%`}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="relative">
            <button
              onClick={() => setSortBy(sortBy === 'latest' ? 'oldest' : 'latest')}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-900 hover:bg-gray-200 transition-colors"
            >
              {sortBy === 'latest' ? (
                <>
                  <HiSortDescending className="w-5 h-5" />
                  <span>Latest First</span>
                </>
              ) : (
                <>
                  <HiSortAscending className="w-5 h-5" />
                  <span>Oldest First</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Referrals Table */}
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
                  Joined Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Commission Earned
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Commission offered
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Commission remained to self
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Commission to Child
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Commission to Self
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Commissions from Child Distributors
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Total Commission Earned
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAndSortedReferrals.length === 0 ? (
                <tr>
                  <td colSpan="11" className="px-6 py-12 text-center">
                    <p className="text-gray-600">No child distributors found matching your criteria</p>
                  </td>
                </tr>
              ) : (
                filteredAndSortedReferrals.map((referral, index) => {
                  const commissionToSelf = calculateCommissionToSelf(referral.commissionEarned, referral.commissionCut)
                  const commissionToChild = calculateCommissionToChild(referral.commissionEarned, referral.commissionCut)
                  
                  return (
                    <tr
                      key={referral.id}
                      className="hover:bg-gray-100/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{referral.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{referral.id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{formatDate(referral.joinedDate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(referral.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-[#F6C336]">
                          ₹{referral.commissionEarned.toLocaleString('en-IN')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {editingCommissionCut === referral.id ? (
                          <div className="flex items-center justify-center gap-2">
                            <input
                              type="number"
                              value={editValue}
                              onChange={handleCommissionChange}
                              min="5"
                              max={parentAgentCommission}
                              step="5"
                              className="w-20 px-2 py-1 text-sm text-center border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleSaveCommissionCut(referral.id)
                                } else if (e.key === 'Escape') {
                                  handleCancelEdit()
                                }
                              }}
                            />
                            <span className="text-sm text-gray-700">%</span>
                            <button
                              onClick={() => handleSaveCommissionCut(referral.id)}
                              className="text-green-600 hover:text-green-700"
                              title="Save"
                            >
                              <HiCheckCircle className="w-5 h-5" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="text-red-600 hover:text-red-700"
                              title="Cancel"
                            >
                              <HiXCircle className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-sm font-medium text-gray-900">
                              {referral.commissionCut}%
                            </span>
                            <button
                              onClick={() => handleEditCommissionCut(referral.id, referral.commissionCut)}
                              className="text-gray-600 hover:text-[#0A4DAD] transition-colors"
                              title="Edit commission"
                            >
                              <HiPencil className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="text-sm font-medium text-gray-900">
                          {parentAgentCommission - referral.commissionCut}%
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-green-400">
                          ₹{commissionToChild.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-blue-400">
                          ₹{commissionToSelf.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-gray-900">
                          ₹{referral.commissionFromChildDistributors.toLocaleString('en-IN')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-[#F6C336]">
                          ₹{(commissionToSelf + referral.commissionFromChildDistributors).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Summary */}
        {filteredAndSortedReferrals.length > 0 && (
          <div className="bg-gray-100 px-6 py-4 border-t border-gray-300">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing <span className="text-gray-900 font-medium">{filteredAndSortedReferrals.length}</span> of{' '}
                <span className="text-gray-900 font-medium">{referralsState.length}</span> child distributors
              </p>
              {statusFilter !== 'All' && (
                <p className="text-sm text-gray-600">
                  Filtered by: <span className="text-gray-900 font-medium">{statusFilter}</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Referrals


