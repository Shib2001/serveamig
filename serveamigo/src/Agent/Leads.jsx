import { useState, useMemo, useEffect } from 'react'
import { 
  HiPlus, 
  HiSearch, 
  HiFilter, 
  HiEye, 
  HiPencil, 
  HiTrash, 
  HiPhone, 
  HiMail, 
  HiLocationMarker,
  HiClock,
  HiCheckCircle,
  HiXCircle,
  HiDocumentText,
  HiCalendar
} from 'react-icons/hi'

function Leads() {
  // Default dummy data
  const defaultLeads = [
    {
      id: 'LEAD-001',
      name: 'Rahul Sharma',
      mobile: '9876543210',
      email: 'rahul.sharma@email.com',
      city: 'Bangalore',
      state: 'Karnataka',
      leadSource: 'Referral',
      productInterest: 'Health',
      planSelected: 'Signature',
      planPrice: '5000',
      notes: 'Interested in health insurance',
      status: 'New',
      addedDate: new Date().toISOString(),
      lastFollowUp: null,
      followUps: [],
      documents: [],
      reminders: []
    },
    {
      id: 'LEAD-002',
      name: 'Priya Patel',
      mobile: '9876543211',
      email: 'priya.patel@email.com',
      city: 'Mumbai',
      state: 'Maharashtra',
      leadSource: 'Website',
      productInterest: 'Motor',
      planSelected: 'Uno',
      planPrice: '2000',
      notes: 'Looking for motor insurance',
      status: 'New',
      addedDate: new Date().toISOString(),
      lastFollowUp: null,
      followUps: [],
      documents: [],
      reminders: []
    },
    {
      id: 'LEAD-003',
      name: 'Amit Kumar',
      mobile: '9876543212',
      email: 'amit.kumar@email.com',
      city: 'Delhi',
      state: 'Delhi',
      leadSource: 'Social Media',
      productInterest: 'Term',
      planSelected: 'Advanced',
      planPrice: '8000',
      notes: 'Interested in term life insurance',
      status: 'New',
      addedDate: new Date().toISOString(),
      lastFollowUp: null,
      followUps: [],
      documents: [],
      reminders: []
    }
  ]

  const [leads, setLeads] = useState(() => {
    const saved = localStorage.getItem('leads')
    if (saved) {
      const parsed = JSON.parse(saved)
      // If saved data is empty array, return dummy data
      if (Array.isArray(parsed) && parsed.length === 0) {
        localStorage.setItem('leads', JSON.stringify(defaultLeads))
        return defaultLeads
      }
      return parsed
    }
    // If no saved data, save and return dummy data
    localStorage.setItem('leads', JSON.stringify(defaultLeads))
    return defaultLeads
  })

  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedLead, setSelectedLead] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('latest')
  
  // MTD/YTD filter state for each card
  const [totalContactedFilter, setTotalContactedFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [notInterestedFilter, setNotInterestedFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [interestedFilter, setInterestedFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [convertedFilter, setConvertedFilter] = useState('all') // 'all', 'mtd', 'ytd'

  const [editingLead, setEditingLead] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    city: '',
    state: '',
    leadSource: '',
    productInterest: '',
    planSelected: '',
    planPrice: '',
    notes: '',
    status: 'New'
  })

  // Initialize dummy data if leads array is empty
  useEffect(() => {
    if (leads.length === 0) {
      setLeads(defaultLeads)
      localStorage.setItem('leads', JSON.stringify(defaultLeads))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Save leads to localStorage whenever it changes
  useEffect(() => {
    if (leads.length > 0) {
      localStorage.setItem('leads', JSON.stringify(leads))
    }
  }, [leads])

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

  // Calculate stats
  const stats = useMemo(() => {
    // Filter leads for each card based on their respective filters
    const leadsForTotalContacted = leads.filter(l => isDateInRange(l.addedDate, totalContactedFilter))
    const leadsForNotInterested = leads.filter(l => isDateInRange(l.addedDate, notInterestedFilter))
    const leadsForInterested = leads.filter(l => isDateInRange(l.addedDate, interestedFilter))
    const leadsForConverted = leads.filter(l => isDateInRange(l.addedDate, convertedFilter))
    
    const totalContacted = leadsForTotalContacted.filter(l => l.status === 'Contacted' || l.status === 'Interested' || l.status === 'Not Interested' || l.status === 'Policy Created').length
    const notInterested = leadsForNotInterested.filter(l => l.status === 'Not Interested').length
    const interested = leadsForInterested.filter(l => l.status === 'Interested').length
    const converted = leadsForConverted.filter(l => l.status === 'Policy Created').length
    return { totalContacted, notInterested, interested, converted }
  }, [leads, dateFrom, dateTo, totalContactedFilter, notInterestedFilter, interestedFilter, convertedFilter])

  // Filter and sort leads
  const filteredLeads = useMemo(() => {
    let filtered = leads.filter(lead => {
      const matchesSearch = 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.mobile.includes(searchTerm) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase())
      
      // Status filter - map "Converted" to "Policy Created" and "Closed" to "Lost" or "Not Interested"
      let matchesStatus = true
      if (statusFilter === 'All') {
        matchesStatus = true
      } else if (statusFilter === 'Converted') {
        matchesStatus = lead.status === 'Policy Created'
      } else if (statusFilter === 'Closed') {
        matchesStatus = lead.status === 'Lost' || lead.status === 'Not Interested' || lead.closed === true
      } else {
        matchesStatus = lead.status === statusFilter
      }
      
      // Date filter
      const matchesDate = (() => {
        if (!dateFrom && !dateTo) return true
        const leadDate = new Date(lead.addedDate)
        leadDate.setHours(0, 0, 0, 0)
        
        if (dateFrom && dateTo) {
          const fromDate = new Date(dateFrom)
          fromDate.setHours(0, 0, 0, 0)
          const toDate = new Date(dateTo)
          toDate.setHours(23, 59, 59, 999)
          return leadDate >= fromDate && leadDate <= toDate
        } else if (dateFrom) {
          const fromDate = new Date(dateFrom)
          fromDate.setHours(0, 0, 0, 0)
          return leadDate >= fromDate
        } else if (dateTo) {
          const toDate = new Date(dateTo)
          toDate.setHours(23, 59, 59, 999)
          return leadDate <= toDate
        }
        return true
      })()
      
      return matchesSearch && matchesStatus && matchesDate
    })
    
    // Sort leads
    if (sortBy === 'latest') {
      filtered.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate))
    } else if (sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.addedDate) - new Date(b.addedDate))
    }
    
    return filtered
  }, [leads, searchTerm, statusFilter, dateFrom, dateTo, sortBy])

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingLead) {
      // Update existing lead
      const updated = leads.map(l => 
        l.id === editingLead.id 
          ? { ...l, ...formData }
          : l
      )
      setLeads(updated)
      localStorage.setItem('leads', JSON.stringify(updated))
      setEditingLead(null)
    } else {
      // Create new lead
      const newLead = {
        id: `LEAD-${Date.now()}`,
        ...formData,
        addedDate: new Date().toISOString(),
        lastFollowUp: null,
        followUps: [],
        documents: [],
        reminders: []
      }
      setLeads([...leads, newLead])
      localStorage.setItem('leads', JSON.stringify([...leads, newLead]))
    }
    setFormData({
      name: '',
      mobile: '',
      email: '',
      city: '',
      state: '',
      leadSource: '',
      productInterest: '',
      planSelected: '',
      planPrice: '',
      notes: '',
      status: 'New'
    })
    setShowAddForm(false)
  }

  const handleDelete = (leadId) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      const updated = leads.filter(l => l.id !== leadId)
      setLeads(updated)
      localStorage.setItem('leads', JSON.stringify(updated))
    }
  }

  const handleStatusChange = (leadId, newStatus) => {
    const updated = leads.map(lead => 
      lead.id === leadId ? { ...lead, status: newStatus } : lead
    )
    setLeads(updated)
    localStorage.setItem('leads', JSON.stringify(updated))
  }

  const handleInterested = (leadId) => {
    const updated = leads.map(lead => {
      if (lead.id === leadId) {
        // If already Interested, revert to New status
        if (lead.status === 'Interested') {
          return { ...lead, status: 'New', closed: false }
        }
        // Set to Interested and remove closed status if it exists
        return { ...lead, status: 'Interested', closed: false }
      }
      return lead
    })
    setLeads(updated)
    localStorage.setItem('leads', JSON.stringify(updated))
  }

  const handleNotInterested = (leadId) => {
    const updated = leads.map(lead => {
      if (lead.id === leadId) {
        // If already Not Interested, revert to New status
        if (lead.status === 'Not Interested') {
          return { ...lead, status: 'New', closed: false }
        }
        // Set to Not Interested and automatically close
        return { ...lead, status: 'Not Interested', closed: true }
      }
      return lead
    })
    setLeads(updated)
    localStorage.setItem('leads', JSON.stringify(updated))
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'New': { bg: 'bg-blue-900/30', text: 'text-blue-400', border: 'border-blue-700' },
      'Contacted': { bg: 'bg-yellow-900/30', text: 'text-yellow-400', border: 'border-yellow-700' },
      'Interested': { bg: 'bg-purple-900/30', text: 'text-purple-400', border: 'border-purple-700' },
      'Not Interested': { bg: 'bg-red-900/30', text: 'text-red-400', border: 'border-red-700' },
      'Document Pending': { bg: 'bg-orange-900/30', text: 'text-orange-400', border: 'border-orange-700' },
      'Policy Created': { bg: 'bg-green-900/30', text: 'text-green-400', border: 'border-green-700' },
      'Lost': { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-600' }
    }
    const config = statusConfig[status] || statusConfig['New']
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text} border ${config.border}`}>
        {status}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Leads</h2>
          <p className="text-gray-600 mt-1">Manage and track potential customers</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Customers Contacted</h3>
            <div className="w-10 h-10 rounded-lg bg-[#0A4DAD]/20 flex items-center justify-center">
              <span className="text-[#0A4DAD] text-xl font-bold">{stats.totalContacted}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.totalContacted}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">All time contacted</p>
          <div className="flex gap-2">
            <button
              onClick={() => setTotalContactedFilter(totalContactedFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                totalContactedFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setTotalContactedFilter(totalContactedFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                totalContactedFilter === 'ytd' 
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
            <h3 className="text-gray-600 text-sm font-medium">Not Interested</h3>
            <div className="w-10 h-10 rounded-lg bg-red-900/20 flex items-center justify-center">
              <span className="text-red-600 text-xl font-bold">{stats.notInterested}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-red-600">{stats.notInterested}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Not interested leads</p>
          <div className="flex gap-2">
            <button
              onClick={() => setNotInterestedFilter(notInterestedFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                notInterestedFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setNotInterestedFilter(notInterestedFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                notInterestedFilter === 'ytd' 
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
            <h3 className="text-gray-600 text-sm font-medium">Interested</h3>
            <div className="w-10 h-10 rounded-lg bg-purple-900/20 flex items-center justify-center">
              <span className="text-purple-600 text-xl font-bold">{stats.interested}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-purple-600">{stats.interested}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Interested leads</p>
          <div className="flex gap-2">
            <button
              onClick={() => setInterestedFilter(interestedFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                interestedFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setInterestedFilter(interestedFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                interestedFilter === 'ytd' 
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
            <h3 className="text-gray-600 text-sm font-medium">Converted</h3>
            <div className="w-10 h-10 rounded-lg bg-green-900/20 flex items-center justify-center">
              <span className="text-green-600 text-xl font-bold">{stats.converted}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.converted}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Converted leads</p>
          <div className="flex gap-2">
            <button
              onClick={() => setConvertedFilter(convertedFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                convertedFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setConvertedFilter(convertedFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                convertedFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>
      </div>

      {/* Add Lead Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-semibold text-gray-900">
                {editingLead ? 'Edit Lead' : 'Add New Lead'}
              </h3>
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setEditingLead(null)
                  setFormData({
                    name: '',
                    mobile: '',
                    email: '',
                    city: '',
                    state: '',
                    leadSource: '',
                    productInterest: '',
                    planSelected: '',
                    planPrice: '',
                    notes: '',
                    status: 'New'
                  })
                }}
                className="text-gray-600 hover:text-gray-900"
              >
                <HiXCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleInputChange}
                    required
                    maxLength="10"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                    placeholder="10-digit mobile number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                    placeholder="email@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                    placeholder="Enter city"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                    placeholder="Enter state"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lead Source <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="leadSource"
                    value={formData.leadSource}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                  >
                    <option value="">Select source</option>
                    <option value="Referral">Referral</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Website">Website</option>
                    <option value="Cold Call">Cold Call</option>
                    <option value="Advertisement">Advertisement</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Interest <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="productInterest"
                    value={formData.productInterest}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                  >
                    <option value="">Select product</option>
                    <option value="Health">Health Insurance</option>
                    <option value="Motor">Motor Insurance</option>
                    <option value="Term">Term Life Insurance</option>
                    <option value="Travel">Travel Insurance</option>
                    <option value="Home">Home Insurance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Plan Selected
                  </label>
                  <input
                    type="text"
                    name="planSelected"
                    value={formData.planSelected}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                    placeholder="e.g., Signature, Uno, Advanced"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Plan Price
                  </label>
                  <input
                    type="number"
                    name="planPrice"
                    value={formData.planPrice}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                    placeholder="Enter plan price"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Interested">Interested</option>
                    <option value="Not Interested">Not Interested</option>
                    <option value="Document Pending">Document Pending</option>
                    <option value="Policy Created">Policy Created</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes/Remarks
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] resize-none"
                  placeholder="Add any additional notes or remarks..."
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-gray-900 font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  {editingLead ? 'Update Lead' : 'Add Lead'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingLead(null)
                    setFormData({
                      name: '',
                      mobile: '',
                      email: '',
                      city: '',
                      state: '',
                      leadSource: '',
                      productInterest: '',
                      planSelected: '',
                      planPrice: '',
                      notes: '',
                      status: 'New'
                    })
                  }}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, mobile, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            />
          </div>
          <div className="relative">
            <HiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5 z-10" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="All">All Status</option>
              <option value="New">New</option>
              <option value="Converted">Converted</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label className="block text-xs text-gray-600 mb-1.5">From this date</label>
            <div className="relative">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="pl-4 pr-10 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent min-w-[160px]"
              />
              <HiCalendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-4 h-4 pointer-events-none" />
            </div>
          </div>
          <div className="flex flex-col">
            <label className="block text-xs text-gray-600 mb-1.5">To this date</label>
            <div className="relative">
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="pl-4 pr-10 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent min-w-[160px]"
              />
              <HiCalendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-4 h-4 pointer-events-none" />
            </div>
          </div>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="pl-4 pr-8 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent appearance-none cursor-pointer min-w-[150px]"
            >
              <option value="latest">Sort by Latest</option>
              <option value="oldest">Sort by Oldest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase">Lead Name</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase">Mobile</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase">Email ID</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase">City</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase">Plan Selected</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase">Plan Price</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase">Interested</th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase">Not Interested</th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase">Converted</th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase">Close the Customer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan="11" className="px-6 py-12 text-center">
                    <p className="text-gray-600">No leads found. Add your first lead to get started!</p>
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700 flex items-center">
                        <HiPhone className="w-4 h-4 mr-2 text-gray-600" />
                        {lead.mobile}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700 flex items-center">
                        <HiMail className="w-4 h-4 mr-2 text-gray-600" />
                        {lead.email || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700">{lead.city || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700">{lead.planSelected || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700 font-semibold">
                        {lead.planPrice ? `₹${lead.planPrice}` : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-700">
                        {formatDate(lead.addedDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {lead.status === 'Interested' ? (
                        <button
                          onClick={() => handleInterested(lead.id)}
                          className="flex items-center justify-center mx-auto"
                          title="Click to revert"
                        >
                          <HiCheckCircle className="w-6 h-6 text-green-600 hover:text-green-700 cursor-pointer" />
                        </button>
                      ) : lead.status === 'Not Interested' ? (
                        <div className="flex items-center justify-center">
                          <span className="text-gray-400 text-xs">-</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleInterested(lead.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors bg-purple-50 text-purple-700 hover:bg-purple-100"
                        >
                          Interested
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {lead.status === 'Not Interested' ? (
                        <button
                          onClick={() => handleNotInterested(lead.id)}
                          className="flex items-center justify-center mx-auto"
                          title="Click to revert"
                        >
                          <HiXCircle className="w-6 h-6 text-red-600 hover:text-red-700 cursor-pointer" />
                        </button>
                      ) : lead.status === 'Interested' ? (
                        <div className="flex items-center justify-center">
                          <span className="text-gray-400 text-xs">-</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleNotInterested(lead.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors bg-red-50 text-red-700 hover:bg-red-100"
                        >
                          Not Interested
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {lead.status === 'Policy Created' ? (
                        <div className="flex items-center justify-center">
                          <HiCheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                      ) : (
                        <div className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-500">
                          Converted
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {lead.status === 'Not Interested' || lead.closed ? (
                        <span className="px-4 py-1.5 bg-gray-300 text-gray-700 text-xs font-medium rounded-lg">
                          Closed
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to close this customer?')) {
                              handleStatusChange(lead.id, 'Lost')
                            }
                          }}
                          className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-900 text-xs font-medium rounded-lg transition-colors"
                        >
                          Close the Customer
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Details Modal */}
      {showDetails && selectedLead && (
        <LeadDetailsModal
          lead={selectedLead}
          onClose={() => {
            setShowDetails(false)
            setSelectedLead(null)
          }}
          onUpdate={(updatedLead) => {
            const updated = leads.map(l => l.id === updatedLead.id ? updatedLead : l)
            setLeads(updated)
            localStorage.setItem('leads', JSON.stringify(updated))
            setSelectedLead(updatedLead)
          }}
        />
      )}
    </div>
  )
}

// Lead Details Modal Component
function LeadDetailsModal({ lead, onClose, onUpdate }) {
  const [activeTab, setActiveTab] = useState('details')
  const [newFollowUp, setNewFollowUp] = useState({
    type: 'Call',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  })
  const [newReminder, setNewReminder] = useState({
    title: '',
    date: '',
    time: '',
    notes: ''
  })
  const [showReminderForm, setShowReminderForm] = useState(false)

  const handleStatusChange = (newStatus) => {
    onUpdate({ ...lead, status: newStatus })
  }

  const handleAddFollowUp = () => {
    const followUp = {
      id: `FU-${Date.now()}`,
      ...newFollowUp,
      createdAt: new Date().toISOString()
    }
    const updated = {
      ...lead,
      followUps: [...(lead.followUps || []), followUp],
      lastFollowUp: new Date().toISOString()
    }
    onUpdate(updated)
    setNewFollowUp({ type: 'Call', notes: '', date: new Date().toISOString().split('T')[0] })
  }

  const handleAddReminder = () => {
    const reminder = {
      id: `REM-${Date.now()}`,
      ...newReminder,
      createdAt: new Date().toISOString(),
      completed: false
    }
    const updated = {
      ...lead,
      reminders: [...(lead.reminders || []), reminder]
    }
    onUpdate(updated)
    setNewReminder({ title: '', date: '', time: '', notes: '' })
    setShowReminderForm(false)
  }

  const handleConvertToCustomer = () => {
    if (window.confirm('Convert this lead to a customer? This will change the status to "Policy Created".')) {
      handleStatusChange('Policy Created')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-semibold text-gray-900">{lead.name}</h3>
            <p className="text-sm text-gray-600 mt-1">Lead ID: {lead.id}</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={lead.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="px-4 py-2 bg-gray-100 border border-gray-600 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
            >
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Interested">Interested</option>
              <option value="Not Interested">Not Interested</option>
              <option value="Document Pending">Document Pending</option>
              <option value="Policy Created">Policy Created</option>
              <option value="Lost">Lost</option>
            </select>
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-gray-900"
            >
              <HiXCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-700 px-6">
          <div className="flex space-x-4">
            {['details', 'followups', 'reminders', 'documents'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-[#0A4DAD] text-gray-900'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-gray-600">Mobile Number</label>
                  <div className="mt-1 flex items-center text-gray-900">
                    <HiPhone className="w-4 h-4 mr-2 text-gray-600" />
                    {lead.mobile}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Email</label>
                  <div className="mt-1 flex items-center text-gray-900">
                    <HiMail className="w-4 h-4 mr-2 text-gray-600" />
                    {lead.email || 'N/A'}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Location</label>
                  <div className="mt-1 flex items-center text-gray-900">
                    <HiLocationMarker className="w-4 h-4 mr-2 text-gray-600" />
                    {lead.city && lead.state ? `${lead.city}, ${lead.state}` : lead.city || lead.state || 'N/A'}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Lead Source</label>
                  <div className="mt-1 text-gray-900">{lead.leadSource}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Product Interest</label>
                  <div className="mt-1 text-gray-900">{lead.productInterest}</div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Added Date</label>
                  <div className="mt-1 flex items-center text-gray-900">
                    <HiCalendar className="w-4 h-4 mr-2 text-gray-600" />
                    {new Date(lead.addedDate).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-600">Notes/Remarks</label>
                <div className="mt-2 p-4 bg-gray-100 rounded-lg text-gray-900">
                  {lead.notes || 'No notes added'}
                </div>
              </div>
              {lead.status !== 'Policy Created' && (
                <button
                  onClick={handleConvertToCustomer}
                  className="w-full bg-[#F6C336] hover:bg-[#f8d04a] text-gray-900 font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  Convert to Customer
                </button>
              )}
            </div>
          )}

          {activeTab === 'followups' && (
            <div className="space-y-4">
              <div className="bg-gray-100 p-4 rounded-lg">
                <h4 className="text-gray-900 font-semibold mb-4">Add Follow-up</h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <select
                      value={newFollowUp.type}
                      onChange={(e) => setNewFollowUp({ ...newFollowUp, type: e.target.value })}
                      className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-900"
                    >
                      <option value="Call">Call</option>
                      <option value="Visit">Visit</option>
                      <option value="Message">Message</option>
                      <option value="Email">Email</option>
                    </select>
                    <input
                      type="date"
                      value={newFollowUp.date}
                      onChange={(e) => setNewFollowUp({ ...newFollowUp, date: e.target.value })}
                      className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-900"
                    />
                  </div>
                  <textarea
                    value={newFollowUp.notes}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, notes: e.target.value })}
                    placeholder="Add notes about this follow-up..."
                    rows="3"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 resize-none"
                  />
                  <button
                    onClick={handleAddFollowUp}
                    className="w-full bg-[#0A4DAD] hover:bg-[#0a5dd4] text-gray-900 font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Add Follow-up
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-gray-900 font-semibold">Follow-up History</h4>
                {lead.followUps && lead.followUps.length > 0 ? (
                  lead.followUps.map((fu) => (
                    <div key={fu.id} className="bg-gray-100 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <HiClock className="w-4 h-4 text-gray-600" />
                          <span className="text-gray-900 font-medium">{fu.type}</span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {new Date(fu.date).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm mt-2">{fu.notes}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No follow-ups yet</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'reminders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-gray-900 font-semibold">Reminders</h4>
                <button
                  onClick={() => setShowReminderForm(!showReminderForm)}
                  className="px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-gray-900 text-sm font-semibold rounded-lg transition-colors"
                >
                  {showReminderForm ? 'Cancel' : 'Add Reminder'}
                </button>
              </div>
              {showReminderForm && (
                <div className="bg-gray-100 p-4 rounded-lg space-y-4">
                  <input
                    type="text"
                    value={newReminder.title}
                    onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                    placeholder="Reminder title..."
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      value={newReminder.date}
                      onChange={(e) => setNewReminder({ ...newReminder, date: e.target.value })}
                      className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-900"
                    />
                    <input
                      type="time"
                      value={newReminder.time}
                      onChange={(e) => setNewReminder({ ...newReminder, time: e.target.value })}
                      className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-900"
                    />
                  </div>
                  <textarea
                    value={newReminder.notes}
                    onChange={(e) => setNewReminder({ ...newReminder, notes: e.target.value })}
                    placeholder="Reminder notes..."
                    rows="2"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-900 placeholder-gray-400 resize-none"
                  />
                  <button
                    onClick={handleAddReminder}
                    className="w-full bg-[#0A4DAD] hover:bg-[#0a5dd4] text-gray-900 font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Create Reminder
                  </button>
                </div>
              )}
              <div className="space-y-3">
                {lead.reminders && lead.reminders.length > 0 ? (
                  lead.reminders.map((rem) => (
                    <div key={rem.id} className="bg-gray-100 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="text-gray-900 font-medium">{rem.title}</h5>
                          <p className="text-sm text-gray-600 mt-1">
                            {new Date(rem.date).toLocaleDateString('en-IN')} at {rem.time}
                          </p>
                          {rem.notes && (
                            <p className="text-sm text-gray-700 mt-2">{rem.notes}</p>
                          )}
                        </div>
                        {rem.completed ? (
                          <HiCheckCircle className="w-6 h-6 text-green-400" />
                        ) : (
                          <button
                            onClick={() => {
                              const updated = {
                                ...lead,
                                reminders: lead.reminders.map(r =>
                                  r.id === rem.id ? { ...r, completed: true } : r
                                )
                              }
                              onUpdate(updated)
                            }}
                            className="px-3 py-1 bg-green-900/30 text-green-400 text-sm rounded-lg hover:bg-green-900/50"
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No reminders set</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-4">
              <h4 className="text-gray-900 font-semibold">Documents</h4>
              {lead.documents && lead.documents.length > 0 ? (
                <div className="space-y-3">
                  {lead.documents.map((doc) => (
                    <div key={doc.id} className="bg-gray-100 p-4 rounded-lg flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <HiDocumentText className="w-6 h-6 text-gray-600" />
                        <div>
                          <p className="text-gray-900">{doc.name}</p>
                          <p className="text-sm text-gray-600">{doc.uploadedAt}</p>
                        </div>
                      </div>
                      <a
                        href={doc.url}
                        download
                        className="text-[#0A4DAD] hover:text-[#0a5dd4] text-sm"
                      >
                        Download
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No documents uploaded</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Leads

