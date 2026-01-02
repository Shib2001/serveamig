import { useState, useMemo, useEffect } from 'react'
import { HiSearch, HiUserGroup, HiX, HiEye } from 'react-icons/hi'

function DistributorsView() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterLevel, setFilterLevel] = useState('all') // 'all', 'parent', 'child', 'grandchild'
  const [dateFilter, setDateFilter] = useState('all') // 'all', 'mtd', 'ytd', 'custom'
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [selectedDistributor, setSelectedDistributor] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [customerSearchQuery, setCustomerSearchQuery] = useState('')
  const [customerPlanFilter, setCustomerPlanFilter] = useState('all') // 'all', 'Uno', 'Smart', 'Advanced', 'Signature'
  const [customerStatusFilter, setCustomerStatusFilter] = useState('all') // 'all', 'active', 'inactive'

  // Contact view state
  const [contactViewState, setContactViewState] = useState({
    isOpen: false,
    distributorId: null,
    phoneLast4: '',
    showContactCard: false,
    timer: 60,
    error: ''
  })

  // Dummy data for distributors with hierarchy
  const distributors = [
    {
      id: 'S001-P001',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@example.com',
      phone: '+91 98765 43210',
      city: 'Bangalore',
      level: 'parent',
      status: 'active',
      commissionCut: 40,
      salesEmployeeId: 'S001',
      onboardedBy: 'S001',
      onboardedDate: '2024-01-15',
      totalSales: 450000,
      totalEarnings: 180000,
      customers: [
        {
          customerId: 'S001-P001-CUST001',
          customerName: 'Rahul Sharma',
          plan: 'Uno',
          planPrice: 499,
          purchaseDate: '2024-03-15',
          expiryDate: '2025-03-15',
          agentEarnings: 199.6, // 40% of 499
          status: 'active'
        },
        {
          customerId: 'S001-P001-CUST002',
          customerName: 'Priya Patel',
          plan: 'Signature',
          planPrice: 3999,
          purchaseDate: '2024-03-20',
          expiryDate: '2025-03-20',
          agentEarnings: 1599.6, // 40% of 3999
          status: 'active'
        },
        {
          customerId: 'S001-P001-CUST003',
          customerName: 'Amit Verma',
          plan: 'Smart',
          planPrice: 2499,
          purchaseDate: '2024-04-10',
          expiryDate: '2025-04-10',
          agentEarnings: 999.6, // 40% of 2499
          status: 'active'
        }
      ],
      children: [
        {
          id: 'S001-P001-C001',
          name: 'Amit Patel',
          email: 'amit.patel@example.com',
          phone: '+91 98765 43220',
          city: 'Bangalore',
          level: 'child',
          status: 'active',
          commissionCut: 30,
          parentAgentId: 'S001-P001',
          onboardedDate: '2024-02-10',
      totalSales: 250000,
      totalEarnings: 75000,
      customers: [
        {
          customerId: 'S001-P001-C001-CUST001',
          customerName: 'Suresh Iyer',
          plan: 'Advanced',
          planPrice: 3499,
          purchaseDate: '2024-04-12',
          expiryDate: '2025-04-12',
          agentEarnings: 1049.7, // 30% of 3499
          status: 'active'
        }
      ],
          children: [
            {
              id: 'S001-P001-C001-GC001',
              name: 'Priya Sharma',
              email: 'priya.sharma@example.com',
              phone: '+91 98765 43230',
              city: 'Bangalore',
              level: 'grandchild',
              status: 'active',
              commissionCut: 20,
              parentAgentId: 'S001-P001-C001',
              onboardedDate: '2024-03-05',
              totalSales: 120000,
              totalEarnings: 24000,
              customers: [
                {
                  customerId: 'S001-P001-C001-GC001-CUST001',
                  customerName: 'Kiran Desai',
                  plan: 'Uno',
                  planPrice: 499,
                  purchaseDate: '2024-05-01',
                  expiryDate: '2025-05-01',
                  agentEarnings: 99.8, // 20% of 499
                  status: 'active'
                }
              ]
            }
          ]
        },
        {
          id: 'S001-P001-C002',
          name: 'Vikram Singh',
          email: 'vikram.singh@example.com',
          phone: '+91 98765 43221',
          city: 'Mysore',
          level: 'child',
          status: 'active',
          commissionCut: 30,
          parentAgentId: 'S001-P001',
          onboardedDate: '2024-02-20',
      totalSales: 180000,
      totalEarnings: 54000,
      customers: [
        {
          customerId: 'S001-P001-C002-CUST001',
          customerName: 'Meera Joshi',
          plan: 'Uno',
          planPrice: 499,
          purchaseDate: '2024-04-15',
          expiryDate: '2025-04-15',
          agentEarnings: 149.7, // 30% of 499
          status: 'active'
        }
      ]
        }
      ]
    },
    {
      id: 'S001-P002',
      name: 'Sneha Reddy',
      email: 'sneha.reddy@example.com',
      phone: '+91 98765 43211',
      city: 'Hyderabad',
      level: 'parent',
      status: 'active',
      commissionCut: 40,
      salesEmployeeId: 'S001',
      onboardedBy: 'S001',
      onboardedDate: '2024-01-20',
      totalSales: 380000,
      totalEarnings: 152000,
      customers: [
        {
          customerId: 'S001-P002-CUST001',
          customerName: 'Sneha Reddy',
          plan: 'Smart',
          planPrice: 2499,
          purchaseDate: '2024-04-05',
          expiryDate: '2025-04-05',
          agentEarnings: 999.6, // 40% of 2499
          status: 'active'
        },
        {
          customerId: 'S001-P002-CUST002',
          customerName: 'Vikram Singh',
          plan: 'Signature',
          planPrice: 3999,
          purchaseDate: '2024-05-10',
          expiryDate: '2025-05-10',
          agentEarnings: 1599.6, // 40% of 3999
          status: 'active'
        }
      ],
      children: []
    },
    {
      id: 'S002-P001',
      name: 'Anjali Mehta',
      email: 'anjali.mehta@example.com',
      phone: '+91 98765 43212',
      city: 'Mumbai',
      level: 'parent',
      status: 'active',
      commissionCut: 40,
      salesEmployeeId: 'S002',
      onboardedBy: 'S002',
      onboardedDate: '2024-02-15',
      totalSales: 520000,
      totalEarnings: 208000,
      customers: [
        {
          customerId: 'S002-P001-CUST001',
          customerName: 'Anjali Mehta',
          plan: 'Uno',
          planPrice: 499,
          purchaseDate: '2024-04-12',
          expiryDate: '2025-04-12',
          agentEarnings: 199.6, // 40% of 499
          status: 'active'
        },
        {
          customerId: 'S002-P001-CUST002',
          customerName: 'Rohit Verma',
          plan: 'Advanced',
          planPrice: 3499,
          purchaseDate: '2024-05-01',
          expiryDate: '2025-05-01',
          agentEarnings: 1399.6, // 40% of 3499
          status: 'active'
        }
      ],
      children: [
        {
          id: 'S002-P001-C001',
          name: 'Rohit Verma',
          email: 'rohit.verma@example.com',
          phone: '+91 98765 43222',
          city: 'Mumbai',
          level: 'child',
          status: 'active',
          commissionCut: 30,
          parentAgentId: 'S002-P001',
          onboardedDate: '2024-03-10',
      totalSales: 300000,
      totalEarnings: 90000,
      customers: [
        {
          customerId: 'S002-P001-C001-CUST001',
          customerName: 'Kavita Nair',
          plan: 'Signature',
          planPrice: 3999,
          purchaseDate: '2024-05-05',
          expiryDate: '2025-05-05',
          agentEarnings: 1199.7, // 30% of 3999
          status: 'active'
        }
      ]
        }
      ]
    }
  ]

  // Helper functions for date filtering
  const getMTDRange = () => {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    return {
      from: firstDayOfMonth.toISOString().split('T')[0],
      to: now.toISOString().split('T')[0]
    }
  }

  const getYTDRange = () => {
    const now = new Date()
    const firstDayOfYear = new Date(now.getFullYear(), 0, 1)
    return {
      from: firstDayOfYear.toISOString().split('T')[0],
      to: now.toISOString().split('T')[0]
    }
  }

  const isDateInRange = (dateString, fromDate, toDate) => {
    if (!fromDate && !toDate) return true
    const date = new Date(dateString)
    if (fromDate && toDate) {
      const from = new Date(fromDate)
      const to = new Date(toDate)
      to.setHours(23, 59, 59, 999)
      return date >= from && date <= to
    } else if (fromDate) {
      const from = new Date(fromDate)
      return date >= from
    } else if (toDate) {
      const to = new Date(toDate)
      to.setHours(23, 59, 59, 999)
      return date <= to
    }
    return true
  }

  const getEffectiveDateRange = () => {
    if (dateFilter === 'mtd') {
      return getMTDRange()
    } else if (dateFilter === 'ytd') {
      return getYTDRange()
    } else if (dateFilter === 'custom') {
      return { from: dateFrom, to: dateTo }
    }
    return { from: '', to: '' }
  }

  const handleViewDetails = (distributor) => {
    setSelectedDistributor(distributor)
    setIsModalOpen(true)
    // Reset filters when opening modal
    setCustomerSearchQuery('')
    setCustomerPlanFilter('all')
    setCustomerStatusFilter('all')
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedDistributor(null)
    // Reset filters when closing modal
    setCustomerSearchQuery('')
    setCustomerPlanFilter('all')
    setCustomerStatusFilter('all')
  }

  // Filter customers based on search, plan, and status
  const filteredCustomers = useMemo(() => {
    if (!selectedDistributor || !selectedDistributor.customers) return []
    
    return selectedDistributor.customers.filter(customer => {
      // Search by name
      const matchesSearch = customerSearchQuery === '' || 
        customer.customerName.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
        customer.customerId.toLowerCase().includes(customerSearchQuery.toLowerCase())
      
      // Filter by plan
      const matchesPlan = customerPlanFilter === 'all' || customer.plan === customerPlanFilter
      
      // Filter by status
      const matchesStatus = customerStatusFilter === 'all' || customer.status === customerStatusFilter
      
      return matchesSearch && matchesPlan && matchesStatus
    })
  }, [selectedDistributor, customerSearchQuery, customerPlanFilter, customerStatusFilter])

  const flattenDistributors = (dists, indentLevel = 0) => {
    let result = []
    dists.forEach(dist => {
      const distCopy = { 
        ...dist,
        indentLevel, // Numeric level for indentation (0, 1, 2)
        // Preserve the original level string ('parent', 'child', 'grandchild')
        level: dist.level || (indentLevel === 0 ? 'parent' : indentLevel === 1 ? 'child' : 'grandchild'),
        // Ensure all properties are preserved
        salesEmployeeId: dist.salesEmployeeId || dist.onboardedBy,
        parentAgentId: dist.parentAgentId,
        customers: dist.customers || []
      }
      delete distCopy.children // Remove children from the copy
      result.push(distCopy)
      if (dist.children && dist.children.length > 0) {
        result = result.concat(flattenDistributors(dist.children, indentLevel + 1))
      }
    })
    return result
  }

  const allDistributors = flattenDistributors(distributors)

  const filteredDistributors = useMemo(() => {
    const dateRange = getEffectiveDateRange()
    
    return allDistributors.filter(dist => {
      const matchesSearch = 
        dist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dist.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dist.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dist.city.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesLevel = filterLevel === 'all' || dist.level === filterLevel
      
      // Filter by date if date filter is active
      const matchesDate = dateFilter === 'all' || 
        isDateInRange(dist.onboardedDate, dateRange.from, dateRange.to)
      
      return matchesSearch && matchesLevel && matchesDate
    })
  }, [searchQuery, filterLevel, dateFilter, dateFrom, dateTo, allDistributors])

  const stats = {
    total: distributors.length,
    parent: allDistributors.filter(d => d.level === 'parent').length,
    child: allDistributors.filter(d => d.level === 'child').length,
    grandchild: allDistributors.filter(d => d.level === 'grandchild').length,
    active: allDistributors.filter(d => d.status === 'active').length
  }

  const getLevelBadge = (level) => {
    const colors = {
      parent: 'bg-blue-100 text-blue-800',
      child: 'bg-green-100 text-green-800',
      grandchild: 'bg-purple-100 text-purple-800'
    }
    return colors[level] || 'bg-gray-100 text-gray-800'
  }

  const getIndent = (indentLevel) => {
    return (indentLevel || 0) * 24 // 24px per level
  }

  // Timer effect for contact view
  useEffect(() => {
    let interval = null
    if (contactViewState.showContactCard && contactViewState.timer > 0) {
      interval = setInterval(() => {
        setContactViewState(prev => {
          if (prev.timer <= 1) {
            return {
              ...prev,
              showContactCard: false,
              timer: 60,
              phoneLast4: '',
              isOpen: false,
              distributorId: null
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
  const handleViewContact = (distributorId) => {
    setContactViewState({
      isOpen: true,
      distributorId,
      phoneLast4: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Handle phone last 4 digits submission
  const handlePhoneLast4Submit = () => {
    if (!contactViewState.distributorId) return
    
    // Get the distributor's phone number
    const distributor = allDistributors.find(d => d.id === contactViewState.distributorId)
    if (!distributor || !distributor.phone) {
      setContactViewState(prev => ({
        ...prev,
        error: 'Distributor contact information not found'
      }))
      return
    }

    // Extract last 4 digits from phone number (remove all non-digit characters first)
    const phoneDigits = distributor.phone.replace(/\D/g, '')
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
      distributorId: null,
      phoneLast4: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Get distributor contact details
  const getDistributorContact = () => {
    if (!contactViewState.distributorId) return null
    return allDistributors.find(d => d.id === contactViewState.distributorId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Distributors Management</h2>
        <p className="text-gray-600 mt-1">View all distributors and their hierarchy</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Total</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Parent</p>
          <p className="text-2xl font-bold text-blue-600">{stats.parent}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Child</p>
          <p className="text-2xl font-bold text-green-600">{stats.child}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Grandchild</p>
          <p className="text-2xl font-bold text-purple-600">{stats.grandchild}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Active</p>
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, ID, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            />
          </div>
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          >
            <option value="all">All Levels</option>
            <option value="parent">Parent</option>
            <option value="child">Child</option>
            <option value="grandchild">Grandchild</option>
          </select>
        </div>
        
        {/* Date Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value)
              if (e.target.value !== 'custom') {
                setDateFrom('')
                setDateTo('')
              }
            }}
            className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          >
            <option value="all">All Time</option>
            <option value="mtd">Month to Date (MTD)</option>
            <option value="ytd">Year to Date (YTD)</option>
            <option value="custom">Custom Date Range</option>
          </select>
          
          {dateFilter === 'custom' && (
            <>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                placeholder="From Date"
                className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                placeholder="To Date"
                className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
              />
            </>
          )}
        </div>
      </div>

      {/* Distributors Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Distributor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Onboarded By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commission</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDistributors.map((distributor) => (
                <tr key={distributor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0" style={{ width: `${getIndent(distributor.indentLevel)}px` }}></div>
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-[#0A4DAD] flex items-center justify-center">
                        <HiUserGroup className="w-5 h-5 text-white" />
                      </div>
                      <div className="ml-4 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{distributor.name}</div>
                        <div className="text-sm text-gray-500 truncate">{distributor.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getLevelBadge(distributor.level)}`}>
                      {distributor.level}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewContact(distributor.id)}
                      className="inline-flex items-center px-3 py-1.5 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-xs font-medium rounded-md transition-colors"
                    >
                      <HiEye className="w-4 h-4 mr-1" />
                      View Contact Details
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {distributor.level === 'parent' 
                        ? (distributor.salesEmployeeId ? `Sales: ${distributor.salesEmployeeId}` : `Sales: ${distributor.onboardedBy || 'N/A'}`)
                        : (distributor.parentAgentId ? `Parent: ${distributor.parentAgentId}` : 'N/A')
                      }
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(distributor.onboardedDate).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{distributor.commissionCut}%</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="text-gray-900">Sales: ₹{distributor.totalSales.toLocaleString('en-IN')}</div>
                      <div className="text-gray-500">Earnings: ₹{distributor.totalEarnings.toLocaleString('en-IN')}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      distributor.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {distributor.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewDetails(distributor)}
                      className="flex items-center space-x-1 text-[#0A4DAD] hover:text-[#0a5dd4] text-sm font-medium whitespace-nowrap"
                    >
                      <HiEye className="w-4 h-4" />
                      <span>View More</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      {isModalOpen && selectedDistributor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Customer Details - {selectedDistributor.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">Agent ID: {selectedDistributor.id}</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <HiX className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {selectedDistributor.customers && selectedDistributor.customers.length > 0 ? (
                <div className="space-y-4">
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      Total Customers: <span className="font-semibold text-gray-900">{selectedDistributor.customers.length}</span>
                      {filteredCustomers.length !== selectedDistributor.customers.length && (
                        <span className="text-gray-500 ml-2">(Showing: {filteredCustomers.length})</span>
                      )}
                    </p>
                    <p className="text-sm text-gray-600">
                      Total Earnings from Customers: <span className="font-semibold text-gray-900">
                        ₹{selectedDistributor.customers.reduce((sum, c) => sum + c.agentEarnings, 0).toLocaleString('en-IN')}
                      </span>
                    </p>
                  </div>

                  {/* Filters */}
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex flex-col md:flex-row gap-3">
                      {/* Search by Name */}
                      <div className="flex-1 relative">
                        <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          placeholder="Search by customer name or ID..."
                          value={customerSearchQuery}
                          onChange={(e) => setCustomerSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                        />
                      </div>

                      {/* Filter by Plan */}
                      <select
                        value={customerPlanFilter}
                        onChange={(e) => setCustomerPlanFilter(e.target.value)}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent min-w-[150px]"
                      >
                        <option value="all">All Plans</option>
                        <option value="Uno">Uno</option>
                        <option value="Smart">Smart</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Signature">Signature</option>
                      </select>

                      {/* Filter by Status */}
                      <select
                        value={customerStatusFilter}
                        onChange={(e) => setCustomerStatusFilter(e.target.value)}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent min-w-[150px]"
                      >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan Price</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent Earnings</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purchase Date</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry Date</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredCustomers.length > 0 ? (
                          filteredCustomers.map((customer, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{customer.customerId}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{customer.customerName}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{customer.plan}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">₹{customer.planPrice.toLocaleString('en-IN')}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-green-600">₹{customer.agentEarnings.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {new Date(customer.purchaseDate).toLocaleDateString('en-IN')}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {new Date(customer.expiryDate).toLocaleDateString('en-IN')}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  customer.status === 'active' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {customer.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="8" className="px-4 py-8 text-center text-gray-500">
                              No customers found matching the filters.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">No customers onboarded by this distributor yet.</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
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
                  {getDistributorContact() && (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200">
                      <div>
                        <span className="text-sm font-medium text-gray-600">Phone Number:</span>
                        <p className="text-sm text-gray-900 mt-1">{getDistributorContact().phone}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">Email:</span>
                        <p className="text-sm text-gray-900 mt-1">{getDistributorContact().email}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">City:</span>
                        <p className="text-sm text-gray-900 mt-1">{getDistributorContact().city}</p>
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

export default DistributorsView

