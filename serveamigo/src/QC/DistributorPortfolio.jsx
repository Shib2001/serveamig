import { useState, useMemo, useEffect } from 'react'
import { HiEye, HiX } from 'react-icons/hi'

function DistributorPortfolio() {
  // MTD/YTD filters for cards
  const [uploadedPeriodFilter, setUploadedPeriodFilter] = useState('mtd')
  const [pendingPeriodFilter, setPendingPeriodFilter] = useState('mtd')
  const [rejectedPeriodFilter, setRejectedPeriodFilter] = useState('mtd')
  const [verifiedPeriodFilter, setVerifiedPeriodFilter] = useState('mtd')
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState(null)
  
  // Document status filter for modal table
  const [documentStatusFilter, setDocumentStatusFilter] = useState('all') // 'all', 'pending', 'rejected', 'verified'
  
  // Contact view state
  const [contactViewState, setContactViewState] = useState({
    isOpen: false,
    agentId: null,
    phoneLast4: '',
    showContactCard: false,
    timer: 60,
    error: ''
  })
  
  // Search and sort filters for main table
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('latest') // 'latest' or 'oldest'

  // Mock data for agents/distributors
  const agentsData = useMemo(() => [
    {
      id: 'S001-P001',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@example.com',
      phone: '+91 98765 43210',
      town: 'Bangalore, Karnataka',
      dateOfUpload: '20 Nov 2024',
      totalDocuments: 15,
      pendingDocuments: 3,
      verifiedDocuments: 10,
      rejectedDocuments: 2,
      rejectedSince: '2 documents rejected since 15 Nov 2024',
      pendingSince: '3 documents pending since 18 Nov 2024',
      action: 'pending'
    },
    {
      id: 'S001-P002',
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      phone: '+91 98765 43211',
      town: 'Mumbai, Maharashtra',
      dateOfUpload: '24 Jan 2025',
      totalDocuments: 20,
      pendingDocuments: 5,
      verifiedDocuments: 12,
      rejectedDocuments: 3,
      rejectedSince: '3 documents rejected since 20 Jan 2025',
      pendingSince: '5 documents pending since 22 Jan 2025',
      action: 'pending'
    },
    {
      id: 'S001-P003',
      name: 'Amit Patel',
      email: 'amit.patel@example.com',
      phone: '+91 98765 43212',
      town: 'New Delhi, Delhi',
      dateOfUpload: '25 Mar 2025',
      totalDocuments: 18,
      pendingDocuments: 2,
      verifiedDocuments: 16,
      rejectedDocuments: 0,
      rejectedSince: null,
      pendingSince: '2 documents pending since 23 Mar 2025',
      action: 'pending'
    },
    {
      id: 'S001-P004',
      name: 'Sneha Reddy',
      email: 'sneha.reddy@example.com',
      phone: '+91 98765 43213',
      town: 'Hyderabad, Telangana',
      dateOfUpload: '24 May 2025',
      totalDocuments: 12,
      pendingDocuments: 0,
      verifiedDocuments: 12,
      rejectedDocuments: 0,
      rejectedSince: null,
      pendingSince: null,
      action: 'verified'
    },
    {
      id: 'S001-P005',
      name: 'Vikram Singh',
      email: 'vikram.singh@example.com',
      phone: '+91 98765 43214',
      town: 'Noida, Uttar Pradesh',
      dateOfUpload: '23 Jul 2025',
      totalDocuments: 8,
      pendingDocuments: 4,
      verifiedDocuments: 2,
      rejectedDocuments: 2,
      rejectedSince: '2 documents rejected since 20 Jul 2025',
      pendingSince: '4 documents pending since 21 Jul 2025',
      action: 'pending'
    }
  ], [])

  // Calculate card values based on period filter
  const cardValues = useMemo(() => {
    const allData = agentsData
    const isMTD = (filter) => filter === 'mtd'

    const getValue = (status, period) => {
      // In a real app, this would filter based on actual dates
      // For now, using mock calculations
      const multiplier = isMTD(period) ? 0.6 : 1.0
      
      switch (status) {
        case 'uploaded':
          return Math.round(allData.reduce((sum, agent) => sum + agent.totalDocuments, 0) * multiplier)
        case 'pending':
          return Math.round(allData.reduce((sum, agent) => sum + agent.pendingDocuments, 0) * multiplier)
        case 'verified':
          return Math.round(allData.reduce((sum, agent) => sum + agent.verifiedDocuments, 0) * multiplier)
        case 'rejected':
          return Math.round(allData.reduce((sum, agent) => sum + agent.rejectedDocuments, 0) * multiplier)
        default:
          return 0
      }
    }

    return {
      uploaded: getValue('uploaded', uploadedPeriodFilter),
      pending: getValue('pending', pendingPeriodFilter),
      rejected: getValue('rejected', rejectedPeriodFilter),
      verified: getValue('verified', verifiedPeriodFilter)
    }
  }, [uploadedPeriodFilter, pendingPeriodFilter, rejectedPeriodFilter, verifiedPeriodFilter, agentsData])

  // Mock documents data - in production, this would come from an API
  const documentsData = useMemo(() => ({
    'S001-P001': [
      { id: 1, type: 'PAN Card', dateUploaded: '15 Nov 2024', documentLink: '/documents/pan-001.pdf', status: 'rejected', reason: 'Document not clear', dateOfApproval: '-', actionPendingSince: '15 Nov 2024' },
      { id: 2, type: 'Aadhaar Card', dateUploaded: '16 Nov 2024', documentLink: '/documents/aadhaar-001.pdf', status: 'verified', reason: '-', dateOfApproval: '18 Nov 2024', actionPendingSince: '-' },
      { id: 3, type: 'Bank Statement', dateUploaded: '17 Nov 2024', documentLink: '/documents/bank-001.pdf', status: 'verified', reason: '-', dateOfApproval: '19 Nov 2024', actionPendingSince: '-' },
      { id: 4, type: 'Address Proof', dateUploaded: '18 Nov 2024', documentLink: '/documents/address-001.pdf', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '18 Nov 2024' },
      { id: 5, type: 'Photo ID', dateUploaded: '19 Nov 2024', documentLink: '/documents/photo-001.pdf', status: 'verified', reason: '-', dateOfApproval: '20 Nov 2024', actionPendingSince: '-' }
    ],
    'S001-P002': [
      { id: 1, type: 'PAN Card', dateUploaded: '20 Jan 2025', documentLink: '/documents/pan-002.pdf', status: 'rejected', reason: 'Invalid format', dateOfApproval: '-', actionPendingSince: '20 Jan 2025' },
      { id: 2, type: 'Aadhaar Card', dateUploaded: '21 Jan 2025', documentLink: '/documents/aadhaar-002.pdf', status: 'verified', reason: '-', dateOfApproval: '22 Jan 2025', actionPendingSince: '-' },
      { id: 3, type: 'Bank Statement', dateUploaded: '22 Jan 2025', documentLink: '/documents/bank-002.pdf', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '22 Jan 2025' }
    ],
    'S001-P003': [
      { id: 1, type: 'PAN Card', dateUploaded: '23 Mar 2025', documentLink: '/documents/pan-003.pdf', status: 'verified', reason: '-', dateOfApproval: '24 Mar 2025', actionPendingSince: '-' },
      { id: 2, type: 'Aadhaar Card', dateUploaded: '24 Mar 2025', documentLink: '/documents/aadhaar-003.pdf', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '24 Mar 2025' }
    ],
    'PA-004': [
      { id: 1, type: 'PAN Card', dateUploaded: '24 May 2025', documentLink: '/documents/pan-004.pdf', status: 'verified', reason: '-', dateOfApproval: '25 May 2025', actionPendingSince: '-' },
      { id: 2, type: 'Aadhaar Card', dateUploaded: '25 May 2025', documentLink: '/documents/aadhaar-004.pdf', status: 'verified', reason: '-', dateOfApproval: '26 May 2025', actionPendingSince: '-' }
    ],
    'PA-005': [
      { id: 1, type: 'PAN Card', dateUploaded: '20 Jul 2025', documentLink: '/documents/pan-005.pdf', status: 'rejected', reason: 'Document expired', dateOfApproval: '-', actionPendingSince: '20 Jul 2025' },
      { id: 2, type: 'Aadhaar Card', dateUploaded: '21 Jul 2025', documentLink: '/documents/aadhaar-005.pdf', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '21 Jul 2025' }
    ]
  }), [])

  // Editable documents state for modal
  const [editableDocuments, setEditableDocuments] = useState([])

  const handleViewDocuments = (agentId) => {
    const agent = agentsData.find(a => a.id === agentId)
    if (agent) {
      setSelectedAgent(agent)
      setIsModalOpen(true)
      setDocumentStatusFilter('all')
      // Initialize editable documents from static data
      if (documentsData[agentId]) {
        setEditableDocuments([...documentsData[agentId]])
      }
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedAgent(null)
    setEditableDocuments([])
  }

  const handleStatusChange = (docId, newStatus) => {
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    
    setEditableDocuments(prevDocs => 
      prevDocs.map(doc => {
        if (doc.id === docId) {
          const updatedDoc = { ...doc, status: newStatus }
          
          // Update date of approval when verified
          if (newStatus === 'verified') {
            updatedDoc.dateOfApproval = today
            updatedDoc.actionPendingSince = '-'
            if (doc.status !== 'rejected') {
              updatedDoc.reason = '-'
            }
          }
          
          // Update action pending since when status changes to pending
          if (newStatus === 'pending') {
            updatedDoc.actionPendingSince = today
            updatedDoc.dateOfApproval = '-'
            if (doc.status !== 'rejected') {
              updatedDoc.reason = '-'
            }
          }
          
          // Update action pending since when rejected
          if (newStatus === 'rejected') {
            updatedDoc.actionPendingSince = today
            updatedDoc.dateOfApproval = '-'
            // Keep existing reason or set default
            if (!doc.reason || doc.reason === '-') {
              updatedDoc.reason = ''
            }
          }
          
          return updatedDoc
        }
        return doc
      })
    )
  }

  const handleReasonChange = (docId, newReason) => {
    setEditableDocuments(prevDocs =>
      prevDocs.map(doc => 
        doc.id === docId ? { ...doc, reason: newReason } : doc
      )
    )
  }

  const handleSubmit = () => {
    // Handle submit action - save the changes
    console.log('Submit documents for:', selectedAgent?.id)
    console.log('Updated documents:', editableDocuments)
    
    // In production, you would send this to an API
    // For now, just log and close
    handleCloseModal()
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
    const agent = agentsData.find(a => a.id === contactViewState.agentId)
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
    return agentsData.find(a => a.id === contactViewState.agentId)
  }
  
  // Filter documents based on status
  const filteredDocuments = useMemo(() => {
    if (!editableDocuments || editableDocuments.length === 0) return []
    
    if (documentStatusFilter === 'all') {
      return editableDocuments
    }
    return editableDocuments.filter(doc => doc.status === documentStatusFilter)
  }, [editableDocuments, documentStatusFilter])

  const getPendingAction = (agent) => {
    if (agent.action === 'verified') {
      return 'All documents are Verified. No action needed.'
    }
    
    const actions = []
    if (agent.rejectedDocuments > 0 && agent.rejectedSince) {
      actions.push(agent.rejectedSince)
    }
    if (agent.pendingDocuments > 0 && agent.pendingSince) {
      actions.push(agent.pendingSince)
    }
    
    return actions.join(', ') || 'No action needed'
  }

  // Helper function to parse date string (e.g., "20 Nov 2024")
  const parseDate = (dateString) => {
    const [day, month, year] = dateString.split(' ')
    const monthMap = {
      'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
      'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    }
    return new Date(year, monthMap[month], parseInt(day))
  }

  // Filtered and sorted agents data
  const filteredAndSortedAgents = useMemo(() => {
    let filtered = agentsData

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(agent =>
        agent.name.toLowerCase().includes(query) ||
        agent.id.toLowerCase().includes(query) ||
        agent.email.toLowerCase().includes(query) ||
        agent.phone.includes(query) ||
        agent.town.toLowerCase().includes(query)
      )
    }

    // Apply sort filter
    if (sortOrder === 'latest') {
      filtered = [...filtered].sort((a, b) => {
        const dateA = parseDate(a.dateOfUpload)
        const dateB = parseDate(b.dateOfUpload)
        return dateB - dateA // Latest first
      })
    } else if (sortOrder === 'oldest') {
      filtered = [...filtered].sort((a, b) => {
        const dateA = parseDate(a.dateOfUpload)
        const dateB = parseDate(b.dateOfUpload)
        return dateA - dateB // Oldest first
      })
    }

    return filtered
  }, [agentsData, searchQuery, sortOrder])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-blue-900">Distributor Portfolio</h2>
        <p className="text-gray-600 mt-1">Manage and verify distributor documents</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Documents Uploaded */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Documents Uploaded</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setUploadedPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  uploadedPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setUploadedPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  uploadedPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{cardValues.uploaded}</p>
          <p className="text-xs text-gray-500 mt-1">Total documents uploaded</p>
        </div>

        {/* Documents Pending */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Documents Pending</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setPendingPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  pendingPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setPendingPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  pendingPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{cardValues.pending}</p>
          <p className="text-xs text-gray-500 mt-1">Documents pending verification</p>
        </div>

        {/* Documents Rejected */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Documents Rejected</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setRejectedPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  rejectedPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setRejectedPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  rejectedPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{cardValues.rejected}</p>
          <p className="text-xs text-gray-500 mt-1">Documents rejected</p>
        </div>

        {/* Documents Verified */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Documents Verified</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setVerifiedPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  verifiedPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setVerifiedPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  verifiedPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{cardValues.verified}</p>
          <p className="text-xs text-gray-500 mt-1">Documents verified</p>
        </div>
      </div>

      {/* Search and Sort Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <input
              type="text"
              id="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID, email, phone, or town..."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            />
          </div>
          <div className="md:w-64">
            <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-2">
              Sort by Date of Upload
            </label>
            <select
              id="sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            >
              <option value="latest">Latest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Agent Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Agent ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  View Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Town
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  View Documents
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Date of Upload
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Number of Documents
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Number of Documents Pending
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Number of Documents Verified
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Number of Documents Rejected
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[300px] w-[300px]">
                  Pending Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedAgents.map((agent) => (
                <tr key={agent.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{agent.id}</div>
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
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{agent.town}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewDocuments(agent.id)}
                      className="inline-flex items-center px-3 py-1.5 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-xs font-medium rounded-md transition-colors"
                    >
                      <HiEye className="w-4 h-4 mr-1" />
                      View
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{agent.dateOfUpload}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{agent.totalDocuments}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-[#F6C336] font-medium">{agent.pendingDocuments}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-green-600 font-medium">{agent.verifiedDocuments}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-red-600 font-medium">{agent.rejectedDocuments}</div>
                  </td>
                  <td className="px-6 py-4 min-w-[300px] w-[300px]">
                    <div className="text-sm text-gray-700 break-words">
                      {getPendingAction(agent)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for View Documents */}
      {isModalOpen && selectedAgent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-y-auto relative">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-2xl font-bold text-blue-900">Document Details</h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <HiX className="w-6 h-6" />
              </button>
            </div>

            {/* Distributor Information */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-600">Distributor Name:</span>
                  <span className="text-sm text-gray-900 ml-2">{selectedAgent.name}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">ID:</span>
                  <span className="text-sm text-gray-900 ml-2">{selectedAgent.id}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Phone Number:</span>
                  <span className="text-sm text-gray-900 ml-2">{selectedAgent.phone}</span>
                </div>
              </div>
            </div>

            {/* Documents Table */}
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-lg font-semibold text-gray-900">Documents</h4>
                <select
                  value={documentStatusFilter}
                  onChange={(e) => setDocumentStatusFilter(e.target.value)}
                  className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD]"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                  <option value="verified">Verified</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Type of Documents
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Date Uploaded
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Documents Link
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[200px]">
                        Reason if Rejected
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Date of Approval
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[200px]">
                        Action Pending Since
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredDocuments.map((doc) => (
                      <tr key={doc.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{doc.type}</div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{doc.dateUploaded}</div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <a
                            href={doc.documentLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-[#0A4DAD] hover:underline"
                          >
                            View Document
                          </a>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <select
                            value={doc.status}
                            onChange={(e) => handleStatusChange(doc.id, e.target.value)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] ${
                              doc.status === 'verified'
                                ? 'bg-green-100 text-green-800 border-green-300'
                                : doc.status === 'rejected'
                                ? 'bg-red-100 text-red-800 border-red-300'
                                : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="verified">Verified</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                        <td className="px-4 py-4 min-w-[200px]">
                          {doc.status === 'rejected' ? (
                            <input
                              type="text"
                              value={doc.reason || ''}
                              onChange={(e) => handleReasonChange(doc.id, e.target.value)}
                              placeholder="Enter rejection reason"
                              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                            />
                          ) : (
                            <div className="text-sm text-gray-500">
                              {doc.reason === '-' ? '-' : doc.reason}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{doc.dateOfApproval}</div>
                        </td>
                        <td className="px-4 py-4 min-w-[200px]">
                          <div className="text-sm text-gray-900 break-words">
                            {doc.actionPendingSince === '-' ? '-' : doc.actionPendingSince}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer with Submit Button */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3">
              <button
                onClick={handleCloseModal}
                className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="px-6 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-medium rounded-lg transition-colors"
              >
                Submit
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

export default DistributorPortfolio
