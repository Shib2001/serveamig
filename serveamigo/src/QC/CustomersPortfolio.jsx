import { useState, useMemo, useEffect } from 'react'
import { HiEye, HiX } from 'react-icons/hi'

function CustomersPortfolio() {
  // Basic/Policy filters for cards
  const [uploadedDocumentFilter, setUploadedDocumentFilter] = useState('all') // 'all', 'basic', 'policy'
  const [pendingDocumentFilter, setPendingDocumentFilter] = useState('all')
  const [rejectedDocumentFilter, setRejectedDocumentFilter] = useState('all')
  const [verifiedDocumentFilter, setVerifiedDocumentFilter] = useState('all')
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  
  // Contact view state
  const [contactViewState, setContactViewState] = useState({
    isOpen: false,
    customerId: null,
    phoneLast4: '',
    showContactCard: false,
    timer: 60,
    error: ''
  })
  
  // Search and sort filters for main table
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('latest') // 'latest' or 'oldest'

  // Mock data for customers
  const customersData = useMemo(() => [
    {
      id: 'CUST-001',
      name: 'Rahul Verma',
      phone: '+91 98765 43220',
      email: 'rahul.verma@example.com',
      town: 'Bangalore, Karnataka',
      dateOfUpload: '20 Nov 2024',
      totalDocuments: 12,
      pendingDocuments: 2,
      verifiedDocuments: 8,
      rejectedDocuments: 2,
      actionRequired: '2 documents rejected since 15 Nov 2024, 2 documents pending since 18 Nov 2024'
    },
    {
      id: 'CUST-002',
      name: 'Kavita Nair',
      phone: '+91 98765 43221',
      email: 'kavita.nair@example.com',
      town: 'Mumbai, Maharashtra',
      dateOfUpload: '24 Jan 2025',
      totalDocuments: 15,
      pendingDocuments: 4,
      verifiedDocuments: 9,
      rejectedDocuments: 2,
      actionRequired: '2 documents rejected since 20 Jan 2025, 4 documents pending since 22 Jan 2025'
    },
    {
      id: 'CUST-003',
      name: 'Arjun Mehta',
      phone: '+91 98765 43222',
      email: 'arjun.mehta@example.com',
      town: 'New Delhi, Delhi',
      dateOfUpload: '25 Mar 2025',
      totalDocuments: 10,
      pendingDocuments: 1,
      verifiedDocuments: 9,
      rejectedDocuments: 0,
      actionRequired: '1 document pending since 23 Mar 2025'
    },
    {
      id: 'CUST-004',
      name: 'Divya Iyer',
      phone: '+91 98765 43223',
      email: 'divya.iyer@example.com',
      town: 'Hyderabad, Telangana',
      dateOfUpload: '24 May 2025',
      totalDocuments: 8,
      pendingDocuments: 0,
      verifiedDocuments: 8,
      rejectedDocuments: 0,
      actionRequired: 'All documents are Verified. No action needed.'
    },
    {
      id: 'CUST-005',
      name: 'Suresh Kumar',
      phone: '+91 98765 43224',
      email: 'suresh.kumar@example.com',
      town: 'Noida, Uttar Pradesh',
      dateOfUpload: '23 Jul 2025',
      totalDocuments: 14,
      pendingDocuments: 3,
      verifiedDocuments: 9,
      rejectedDocuments: 2,
      actionRequired: '2 documents rejected since 20 Jul 2025, 3 documents pending since 21 Jul 2025'
    }
  ], [])

  // Calculate card values based on document type filter (Basic/Policy)
  const cardValues = useMemo(() => {
    const allData = customersData
    const isAll = (filter) => filter === 'all'
    const isBasic = (filter) => filter === 'basic'
    const isPolicy = (filter) => filter === 'policy'

    const getValue = (status, filter) => {
      // In a real app, this would filter based on document type
      // For now, using mock calculations
      let multiplier = 1.0
      if (isBasic(filter)) {
        multiplier = 0.6 // Basic documents
      } else if (isPolicy(filter)) {
        multiplier = 0.4 // Policy documents
      }
      
      switch (status) {
        case 'uploaded':
          return Math.round(allData.reduce((sum, customer) => sum + customer.totalDocuments, 0) * multiplier)
        case 'pending':
          return Math.round(allData.reduce((sum, customer) => sum + customer.pendingDocuments, 0) * multiplier)
        case 'verified':
          return Math.round(allData.reduce((sum, customer) => sum + customer.verifiedDocuments, 0) * multiplier)
        case 'rejected':
          return Math.round(allData.reduce((sum, customer) => sum + customer.rejectedDocuments, 0) * multiplier)
        default:
          return 0
      }
    }

    return {
      uploaded: getValue('uploaded', uploadedDocumentFilter),
      pending: getValue('pending', pendingDocumentFilter),
      rejected: getValue('rejected', rejectedDocumentFilter),
      verified: getValue('verified', verifiedDocumentFilter)
    }
  }, [uploadedDocumentFilter, pendingDocumentFilter, rejectedDocumentFilter, verifiedDocumentFilter, customersData])

  // Mock documents data - Basic Documents
  const basicDocumentsData = useMemo(() => ({
    'CUST-001': [
      { id: 1, type: 'Aadhar', dateUploaded: '15 Nov 2024', documentLink: '/documents/aadhar-001.pdf', status: 'rejected', reason: 'Document not clear', dateOfApproval: '-', actionPendingSince: '15 Nov 2024' },
      { id: 2, type: 'PAN', dateUploaded: '16 Nov 2024', documentLink: '/documents/pan-001.pdf', status: 'verified', reason: '-', dateOfApproval: '18 Nov 2024', actionPendingSince: '-' },
      { id: 3, type: 'Profile Photo', dateUploaded: '17 Nov 2024', documentLink: '/documents/photo-001.jpg', status: 'verified', reason: '-', dateOfApproval: '19 Nov 2024', actionPendingSince: '-' },
      { id: 4, type: 'Aadhar', dateUploaded: '18 Nov 2024', documentLink: '/documents/aadhar-002.pdf', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '18 Nov 2024' }
    ],
    'CUST-002': [
      { id: 1, type: 'PAN', dateUploaded: '20 Jan 2025', documentLink: '/documents/pan-002.pdf', status: 'rejected', reason: 'Invalid format', dateOfApproval: '-', actionPendingSince: '20 Jan 2025' },
      { id: 2, type: 'Aadhar', dateUploaded: '21 Jan 2025', documentLink: '/documents/aadhar-002.pdf', status: 'verified', reason: '-', dateOfApproval: '22 Jan 2025', actionPendingSince: '-' },
      { id: 3, type: 'Profile Photo', dateUploaded: '22 Jan 2025', documentLink: '/documents/photo-002.jpg', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '22 Jan 2025' }
    ],
    'CUST-003': [
      { id: 1, type: 'PAN', dateUploaded: '23 Mar 2025', documentLink: '/documents/pan-003.pdf', status: 'verified', reason: '-', dateOfApproval: '24 Mar 2025', actionPendingSince: '-' },
      { id: 2, type: 'Aadhar', dateUploaded: '24 Mar 2025', documentLink: '/documents/aadhar-003.pdf', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '24 Mar 2025' }
    ],
    'CUST-004': [
      { id: 1, type: 'PAN', dateUploaded: '24 May 2025', documentLink: '/documents/pan-004.pdf', status: 'verified', reason: '-', dateOfApproval: '25 May 2025', actionPendingSince: '-' },
      { id: 2, type: 'Aadhar', dateUploaded: '25 May 2025', documentLink: '/documents/aadhar-004.pdf', status: 'verified', reason: '-', dateOfApproval: '26 May 2025', actionPendingSince: '-' }
    ],
    'CUST-005': [
      { id: 1, type: 'PAN', dateUploaded: '20 Jul 2025', documentLink: '/documents/pan-005.pdf', status: 'rejected', reason: 'Document expired', dateOfApproval: '-', actionPendingSince: '20 Jul 2025' },
      { id: 2, type: 'Aadhar', dateUploaded: '21 Jul 2025', documentLink: '/documents/aadhar-005.pdf', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '21 Jul 2025' }
    ]
  }), [])

  // Mock documents data - Policy Documents
  const policyDocumentsData = useMemo(() => ({
    'CUST-001': [
      { id: 1, category: 'Health Insurance', companyName: 'HDFC Life', policyNumber: 'POL-123456', documentLink: '/documents/policy-hdfc-001.pdf', dateUploaded: '16 Nov 2024', status: 'verified', reason: '-', dateOfApproval: '18 Nov 2024', actionPendingSince: '-' },
      { id: 2, category: 'Term Insurance', companyName: 'LIC', policyNumber: 'POL-789012', documentLink: '/documents/policy-lic-001.pdf', dateUploaded: '17 Nov 2024', status: 'rejected', reason: 'Policy number mismatch', dateOfApproval: '-', actionPendingSince: '17 Nov 2024' }
    ],
    'CUST-002': [
      { id: 1, category: 'Health Insurance', companyName: 'ICICI Prudential', policyNumber: 'POL-345678', documentLink: '/documents/policy-icici-001.pdf', dateUploaded: '21 Jan 2025', status: 'verified', reason: '-', dateOfApproval: '22 Jan 2025', actionPendingSince: '-' },
      { id: 2, category: 'Life Insurance', companyName: 'SBI Life', policyNumber: 'POL-901234', documentLink: '/documents/policy-sbi-001.pdf', dateUploaded: '22 Jan 2025', status: 'pending', reason: '-', dateOfApproval: '-', actionPendingSince: '22 Jan 2025' }
    ],
    'CUST-003': [
      { id: 1, category: 'Health Insurance', companyName: 'Star Health', policyNumber: 'POL-567890', documentLink: '/documents/policy-star-001.pdf', dateUploaded: '23 Mar 2025', status: 'verified', reason: '-', dateOfApproval: '24 Mar 2025', actionPendingSince: '-' }
    ],
    'CUST-004': [
      { id: 1, category: 'Term Insurance', companyName: 'Max Life', policyNumber: 'POL-234567', documentLink: '/documents/policy-max-001.pdf', dateUploaded: '24 May 2025', status: 'verified', reason: '-', dateOfApproval: '25 May 2025', actionPendingSince: '-' }
    ],
    'CUST-005': [
      { id: 1, category: 'Health Insurance', companyName: 'Bajaj Allianz', policyNumber: 'POL-890123', documentLink: '/documents/policy-bajaj-001.pdf', dateUploaded: '20 Jul 2025', status: 'rejected', reason: 'Invalid policy', dateOfApproval: '-', actionPendingSince: '20 Jul 2025' }
    ]
  }), [])

  // Editable documents state for modal
  const [editableBasicDocuments, setEditableBasicDocuments] = useState([])
  const [editablePolicyDocuments, setEditablePolicyDocuments] = useState([])

  // Helper function to parse date string (e.g., "20 Nov 2024")
  const parseDate = (dateString) => {
    const [day, month, year] = dateString.split(' ')
    const monthMap = {
      'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
      'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    }
    return new Date(year, monthMap[month], parseInt(day))
  }

  // Filtered and sorted customers data
  const filteredAndSortedCustomers = useMemo(() => {
    let filtered = customersData

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(customer =>
        customer.name.toLowerCase().includes(query) ||
        customer.id.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.phone.includes(query) ||
        customer.town.toLowerCase().includes(query)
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
  }, [customersData, searchQuery, sortOrder])

  const handleViewDocuments = (customerId) => {
    const customer = customersData.find(c => c.id === customerId)
    if (customer) {
      setSelectedCustomer(customer)
      setIsModalOpen(true)
      // Initialize editable documents from static data
      if (basicDocumentsData[customerId]) {
        setEditableBasicDocuments([...basicDocumentsData[customerId]])
      }
      if (policyDocumentsData[customerId]) {
        setEditablePolicyDocuments([...policyDocumentsData[customerId]])
      }
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedCustomer(null)
    setEditableBasicDocuments([])
    setEditablePolicyDocuments([])
  }

  const handleBasicStatusChange = (docId, newStatus) => {
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    
    setEditableBasicDocuments(prevDocs => 
      prevDocs.map(doc => {
        if (doc.id === docId) {
          const updatedDoc = { ...doc, status: newStatus }
          
          if (newStatus === 'verified') {
            updatedDoc.dateOfApproval = today
            updatedDoc.actionPendingSince = '-'
            if (doc.status !== 'rejected') {
              updatedDoc.reason = '-'
            }
          }
          
          if (newStatus === 'pending') {
            updatedDoc.actionPendingSince = today
            updatedDoc.dateOfApproval = '-'
            if (doc.status !== 'rejected') {
              updatedDoc.reason = '-'
            }
          }
          
          if (newStatus === 'rejected') {
            updatedDoc.actionPendingSince = today
            updatedDoc.dateOfApproval = '-'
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

  const handlePolicyStatusChange = (docId, newStatus) => {
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    
    setEditablePolicyDocuments(prevDocs => 
      prevDocs.map(doc => {
        if (doc.id === docId) {
          const updatedDoc = { ...doc, status: newStatus }
          
          if (newStatus === 'verified') {
            updatedDoc.dateOfApproval = today
            updatedDoc.actionPendingSince = '-'
            if (doc.status !== 'rejected') {
              updatedDoc.reason = '-'
            }
          }
          
          if (newStatus === 'pending') {
            updatedDoc.actionPendingSince = today
            updatedDoc.dateOfApproval = '-'
            if (doc.status !== 'rejected') {
              updatedDoc.reason = '-'
            }
          }
          
          if (newStatus === 'rejected') {
            updatedDoc.actionPendingSince = today
            updatedDoc.dateOfApproval = '-'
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

  const handleBasicReasonChange = (docId, newReason) => {
    setEditableBasicDocuments(prevDocs =>
      prevDocs.map(doc => 
        doc.id === docId ? { ...doc, reason: newReason } : doc
      )
    )
  }

  const handlePolicyReasonChange = (docId, newReason) => {
    setEditablePolicyDocuments(prevDocs =>
      prevDocs.map(doc => 
        doc.id === docId ? { ...doc, reason: newReason } : doc
      )
    )
  }

  const handleSubmit = () => {
    // Handle submit action - save the changes
    console.log('Submit documents for customer:', selectedCustomer?.id)
    console.log('Updated basic documents:', editableBasicDocuments)
    console.log('Updated policy documents:', editablePolicyDocuments)
    
    // In production, you would send this to an API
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
              customerId: null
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
  const handleViewContact = (customerId) => {
    setContactViewState({
      isOpen: true,
      customerId,
      phoneLast4: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Handle phone last 4 digits submission
  const handlePhoneLast4Submit = () => {
    if (!contactViewState.customerId) return
    
    // Get the customer's phone number
    const customer = customersData.find(c => c.id === contactViewState.customerId)
    if (!customer || !customer.phone) {
      setContactViewState(prev => ({
        ...prev,
        error: 'Customer contact information not found'
      }))
      return
    }

    // Extract last 4 digits from phone number (remove all non-digit characters first)
    const phoneDigits = customer.phone.replace(/\D/g, '')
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
      customerId: null,
      phoneLast4: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Get customer contact details
  const getCustomerContact = () => {
    if (!contactViewState.customerId) return null
    return customersData.find(c => c.id === contactViewState.customerId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-blue-900">Customers Portfolio</h2>
        <p className="text-gray-600 mt-1">Manage and verify customer documents</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Documents Uploaded */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Documents Uploaded</h3>
            <div>
              <select
                value={uploadedDocumentFilter}
                onChange={(e) => setUploadedDocumentFilter(e.target.value)}
                className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
              >
                <option value="all">All</option>
                <option value="basic">Basic</option>
                <option value="policy">Policy</option>
              </select>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{cardValues.uploaded}</p>
          <p className="text-xs text-gray-500 mt-1">Total documents uploaded</p>
        </div>

        {/* Documents Pending */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Documents Pending</h3>
            <div>
              <select
                value={pendingDocumentFilter}
                onChange={(e) => setPendingDocumentFilter(e.target.value)}
                className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
              >
                <option value="all">All</option>
                <option value="basic">Basic</option>
                <option value="policy">Policy</option>
              </select>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{cardValues.pending}</p>
          <p className="text-xs text-gray-500 mt-1">Documents pending verification</p>
        </div>

        {/* Documents Rejected */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Documents Rejected</h3>
            <div>
              <select
                value={rejectedDocumentFilter}
                onChange={(e) => setRejectedDocumentFilter(e.target.value)}
                className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
              >
                <option value="all">All</option>
                <option value="basic">Basic</option>
                <option value="policy">Policy</option>
              </select>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{cardValues.rejected}</p>
          <p className="text-xs text-gray-500 mt-1">Documents rejected</p>
        </div>

        {/* Documents Verified */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Documents Verified</h3>
            <div>
              <select
                value={verifiedDocumentFilter}
                onChange={(e) => setVerifiedDocumentFilter(e.target.value)}
                className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
              >
                <option value="all">All</option>
                <option value="basic">Basic</option>
                <option value="policy">Policy</option>
              </select>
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
                  Customer Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Customers Id
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  View Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Town
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Date of Upload
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  View Documents
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Number of Documents Uploaded
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Documents Pending
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Documents Rejected
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Documents Verified
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[300px] w-[300px]">
                  Action Required
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{customer.id}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewContact(customer.id)}
                      className="inline-flex items-center px-3 py-1.5 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-xs font-medium rounded-md transition-colors"
                    >
                      <HiEye className="w-4 h-4 mr-1" />
                      View Contact Details
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{customer.town}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{customer.dateOfUpload}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewDocuments(customer.id)}
                      className="inline-flex items-center px-3 py-1.5 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-xs font-medium rounded-md transition-colors"
                    >
                      <HiEye className="w-4 h-4 mr-1" />
                      View
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{customer.totalDocuments}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-[#F6C336] font-medium">{customer.pendingDocuments}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-red-600 font-medium">{customer.rejectedDocuments}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-green-600 font-medium">{customer.verifiedDocuments}</div>
                  </td>
                  <td className="px-6 py-4 min-w-[300px] w-[300px]">
                    <div className="text-sm text-gray-700 break-words">
                      {customer.actionRequired}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for View Documents */}
      {isModalOpen && selectedCustomer && (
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

            {/* Customer Information */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-600">Customer Name:</span>
                  <span className="text-sm text-gray-900 ml-2">{selectedCustomer.name}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Customers Id:</span>
                  <span className="text-sm text-gray-900 ml-2">{selectedCustomer.id}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Phone Number:</span>
                  <span className="text-sm text-gray-900 ml-2">{selectedCustomer.phone}</span>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-8">
              {/* Basic Documents Table */}
              <div>
                <h4 className="text-lg font-semibold text-[#F6C336] mb-4">Basic Documents</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Type of Documents
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Document Link
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Date of Upload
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
                      {editableBasicDocuments.map((doc) => (
                        <tr key={doc.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{doc.type}</div>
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
                            <div className="text-sm text-gray-900">{doc.dateUploaded}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <select
                              value={doc.status}
                              onChange={(e) => handleBasicStatusChange(doc.id, e.target.value)}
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
                                onChange={(e) => handleBasicReasonChange(doc.id, e.target.value)}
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

              {/* Policy Documents Table */}
              <div>
                <h4 className="text-lg font-semibold text-[#F6C336] mb-4">Policy Documents</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Insurance Category
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Insurance Company Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Policy Number
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Document Link
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Date of Upload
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
                      {editablePolicyDocuments.map((doc) => (
                        <tr key={doc.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{doc.category}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{doc.companyName}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{doc.policyNumber}</div>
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
                            <div className="text-sm text-gray-900">{doc.dateUploaded}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <select
                              value={doc.status}
                              onChange={(e) => handlePolicyStatusChange(doc.id, e.target.value)}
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
                                onChange={(e) => handlePolicyReasonChange(doc.id, e.target.value)}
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
                      placeholder="e.g., 3220"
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
                  {getCustomerContact() && (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200">
                      <div>
                        <span className="text-sm font-medium text-gray-600">Phone Number:</span>
                        <p className="text-sm text-gray-900 mt-1">{getCustomerContact().phone}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">Email:</span>
                        <p className="text-sm text-gray-900 mt-1">{getCustomerContact().email}</p>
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

export default CustomersPortfolio
