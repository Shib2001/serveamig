import { useState, useMemo, useEffect } from 'react'
import { HiSearch, HiShoppingCart, HiX, HiDocumentText, HiEye } from 'react-icons/hi'

function CustomersView() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterDistributor, setFilterDistributor] = useState('all')
  const [filterLevel, setFilterLevel] = useState('all') // 'all', 'parent', 'child', 'grandchild'
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [isDocumentsModalOpen, setIsDocumentsModalOpen] = useState(false)

  // Contact view state
  const [contactViewState, setContactViewState] = useState({
    isOpen: false,
    customerId: null,
    phoneLast4: '',
    showContactCard: false,
    timer: 60,
    error: ''
  })

  // Dummy data for customers
  const customers = [
    {
      id: 'S001-P001-CUST001',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@example.com',
      phone: '+91 98765 43240',
      town: 'Bangalore',
      onboardedBy: 'S001-P001',
      onboardedByAgent: 'Rajesh Kumar',
      onboardedDate: '2024-03-15',
      status: 'active',
      purchases: [
        { product: 'Uno', price: 499, purchaseDate: '2024-03-15', startDate: '2024-03-15', endDate: '2025-03-15', status: 'completed' },
        { product: 'Smart', price: 2499, purchaseDate: '2024-04-20', startDate: '2024-04-20', endDate: '2025-04-20', status: 'completed' }
      ],
      totalSpent: 2998,
      policies: [
        {
          insuranceCompanyName: 'LIC India',
          insuranceCategory: 'life',
          policyNumber: 'LIC-2024-001',
          policyStartDate: '2024-01-01',
          policyEndDate: '2025-01-01',
          premiumAmount: 50000,
          documentStatus: 'approved',
          documentPath: '/documents/lic-policy-001.pdf'
        },
        {
          insuranceCompanyName: 'HDFC Life',
          insuranceCategory: 'health',
          policyNumber: 'HDFC-2024-002',
          policyStartDate: '2024-02-15',
          policyEndDate: '2025-02-15',
          premiumAmount: 25000,
          documentStatus: 'pending',
          documentPath: '/documents/hdfc-policy-002.pdf'
        }
      ]
    },
    {
      id: 'S001-P001-CUST002',
      name: 'Priya Patel',
      email: 'priya.patel@example.com',
      phone: '+91 98765 43241',
      town: 'Bangalore',
      onboardedBy: 'S001-P001',
      onboardedByAgent: 'Rajesh Kumar',
      onboardedDate: '2024-03-20',
      status: 'active',
      purchases: [
        { product: 'Signature', price: 3999, purchaseDate: '2024-03-20', startDate: '2024-03-20', endDate: '2025-03-20', status: 'completed' }
      ],
      totalSpent: 3999,
      policies: [
        {
          insuranceCompanyName: 'ICICI Prudential',
          insuranceCategory: 'health',
          policyNumber: 'ICICI-2024-003',
          policyStartDate: '2024-03-01',
          policyEndDate: '2025-03-01',
          premiumAmount: 30000,
          documentStatus: 'approved',
          documentPath: '/documents/icici-policy-003.pdf'
        }
      ]
    },
    {
      id: 'S001-P001-C001-CUST001',
      name: 'Amit Verma',
      email: 'amit.verma@example.com',
      phone: '+91 98765 43242',
      town: 'Bangalore',
      onboardedBy: 'S001-P001-C001',
      onboardedByAgent: 'Amit Patel',
      onboardedDate: '2024-04-10',
      status: 'active',
      purchases: [
        { product: 'Advanced', price: 3499, purchaseDate: '2024-04-10', startDate: '2024-04-10', endDate: '2025-04-10', status: 'completed' },
        { product: 'Uno', price: 499, purchaseDate: '2024-05-15', startDate: '2024-05-15', endDate: '2025-05-15', status: 'completed' }
      ],
      totalSpent: 3998,
      policies: [
        {
          insuranceCompanyName: 'Bajaj Allianz',
          insuranceCategory: 'motor',
          policyNumber: 'BAJAJ-2024-004',
          policyStartDate: '2024-04-01',
          policyEndDate: '2025-04-01',
          premiumAmount: 15000,
          documentStatus: 'rejected',
          documentPath: '/documents/bajaj-policy-004.pdf'
        }
      ]
    },
    {
      id: 'S001-P002-CUST001',
      name: 'Sneha Reddy',
      email: 'sneha.reddy@example.com',
      phone: '+91 98765 43243',
      town: 'Hyderabad',
      onboardedBy: 'S001-P002',
      onboardedByAgent: 'Sneha Reddy',
      onboardedDate: '2024-04-05',
      status: 'active',
      purchases: [
        { product: 'Smart', price: 2499, purchaseDate: '2024-04-05', startDate: '2024-04-05', endDate: '2025-04-05', status: 'completed' },
        { product: 'Signature', price: 3999, purchaseDate: '2024-05-10', startDate: '2024-05-10', endDate: '2025-05-10', status: 'completed' }
      ],
      totalSpent: 6498,
      policies: [
        {
          insuranceCompanyName: 'SBI Life',
          insuranceCategory: 'life',
          policyNumber: 'SBI-2024-005',
          policyStartDate: '2024-04-01',
          policyEndDate: '2025-04-01',
          premiumAmount: 40000,
          documentStatus: 'approved',
          documentPath: '/documents/sbi-policy-005.pdf'
        },
        {
          insuranceCompanyName: 'Star Health',
          insuranceCategory: 'health',
          policyNumber: 'STAR-2024-006',
          policyStartDate: '2024-05-01',
          policyEndDate: '2025-05-01',
          premiumAmount: 20000,
          documentStatus: 'pending',
          documentPath: '/documents/star-policy-006.pdf'
        }
      ]
    },
    {
      id: 'S002-P001-CUST001',
      name: 'Vikram Singh',
      email: 'vikram.singh@example.com',
      phone: '+91 98765 43244',
      town: 'Mumbai',
      onboardedBy: 'S002-P001',
      onboardedByAgent: 'Anjali Mehta',
      onboardedDate: '2024-04-12',
      status: 'active',
      purchases: [
        { product: 'Uno', price: 499, purchaseDate: '2024-04-12', startDate: '2024-04-12', endDate: '2025-04-12', status: 'completed' }
      ],
      totalSpent: 499,
      policies: []
    }
  ]

  // Helper function to determine distributor level from customer ID
  const getDistributorLevel = (customerId) => {
    if (customerId.includes('-GC') && customerId.match(/S\d+-P\d+-C\d+-GC/)) {
      return 'grandchild'
    } else if (customerId.includes('-C') && customerId.match(/S\d+-P\d+-C\d+/)) {
      return 'child'
    } else if (customerId.match(/S\d+-P\d+-CUST/)) {
      return 'parent'
    }
    return 'unknown'
  }

  const handleViewDocuments = (customer) => {
    setSelectedCustomer(customer)
    setIsDocumentsModalOpen(true)
  }

  const closeDocumentsModal = () => {
    setIsDocumentsModalOpen(false)
    setSelectedCustomer(null)
  }

  const uniqueDistributors = [...new Set(customers.map(c => c.onboardedBy))]

  const filteredCustomers = useMemo(() => {
    return customers.filter(customer => {
      const matchesSearch = 
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.town.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesDistributor = filterDistributor === 'all' || customer.onboardedBy === filterDistributor
      
      const customerLevel = getDistributorLevel(customer.id)
      const matchesLevel = filterLevel === 'all' || customerLevel === filterLevel
      
      return matchesSearch && matchesDistributor && matchesLevel
    })
  }, [searchQuery, filterDistributor, filterLevel])

  const stats = {
    total: customers.length,
    active: customers.filter(c => c.status === 'active').length,
    totalRevenue: customers.reduce((sum, c) => sum + c.totalSpent, 0),
    totalPurchases: customers.reduce((sum, c) => sum + c.purchases.length, 0)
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
    const customer = customers.find(c => c.id === contactViewState.customerId)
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
    return customers.find(c => c.id === contactViewState.customerId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Customers Management</h2>
        <p className="text-gray-600 mt-1">View all customers and their purchases</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Total Customers</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Active</p>
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Total Revenue</p>
          <p className="text-2xl font-bold text-blue-600">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Total Purchases</p>
          <p className="text-2xl font-bold text-purple-600">{stats.totalPurchases}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, ID, or town..."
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
          <select
            value={filterDistributor}
            onChange={(e) => setFilterDistributor(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          >
            <option value="all">All Distributors</option>
            {uniqueDistributors.map(dist => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Onboarded By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purchases</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan Dates</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Spent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Documents</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-yellow-500 flex items-center justify-center">
                        <HiShoppingCart className="w-5 h-5 text-white" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                        <div className="text-sm text-gray-500">{customer.id}</div>
                      </div>
                    </div>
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
                    <div className="text-sm text-gray-900">{customer.onboardedByAgent}</div>
                    <div className="text-sm text-gray-500">{customer.onboardedBy}</div>
                    <div className="text-sm text-gray-500">
                      {new Date(customer.onboardedDate).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      {customer.purchases.map((purchase, idx) => (
                        <div key={idx} className="mb-2">
                          <div>
                            <span className="text-gray-900 font-medium">{purchase.product}</span>
                            <span className="text-gray-500 ml-2">₹{purchase.price.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="text-gray-400 text-xs ml-0 mt-1">
                            Purchased: {new Date(purchase.purchaseDate).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      {customer.purchases.map((purchase, idx) => (
                        <div key={idx} className="mb-2">
                          <div className="text-gray-900">
                            <span className="font-medium">Start:</span> {new Date(purchase.startDate).toLocaleDateString('en-IN')}
                          </div>
                          <div className="text-gray-900">
                            <span className="font-medium">End:</span> {new Date(purchase.endDate).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      ₹{customer.totalSpent.toLocaleString('en-IN')}
                    </div>
                    <div className="text-sm text-gray-500">
                      {customer.purchases.length} purchase{customer.purchases.length !== 1 ? 's' : ''}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      customer.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewDocuments(customer)}
                      className="flex items-center space-x-1 text-[#0A4DAD] hover:text-[#0a5dd4] text-sm font-medium"
                    >
                      <HiDocumentText className="w-4 h-4" />
                      <span>View Documents</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Policy Documents Modal */}
      {isDocumentsModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Policy Documents - {selectedCustomer.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">Customer ID: {selectedCustomer.id}</p>
              </div>
              <button
                onClick={closeDocumentsModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <HiX className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {selectedCustomer.policies && selectedCustomer.policies.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Insurance Company Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Insurance Category</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Policy Number</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Policy Documents</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Policy Start Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Policy End Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Premium Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedCustomer.policies.map((policy, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                            {policy.insuranceCompanyName}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 capitalize">
                            {policy.insuranceCategory}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {policy.policyNumber}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <a
                              href={policy.documentPath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#0A4DAD] hover:text-[#0a5dd4] text-sm font-medium flex items-center space-x-1"
                            >
                              <HiDocumentText className="w-4 h-4" />
                              <span>View Document</span>
                            </a>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {new Date(policy.policyStartDate).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {new Date(policy.policyEndDate).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                            ₹{policy.premiumAmount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              policy.documentStatus === 'approved' 
                                ? 'bg-green-100 text-green-800' 
                                : policy.documentStatus === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {policy.documentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <HiDocumentText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No policy documents uploaded for this customer yet.</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={closeDocumentsModal}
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
                      placeholder="e.g., 3240"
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
                      <div>
                        <span className="text-sm font-medium text-gray-600">Town:</span>
                        <p className="text-sm text-gray-900 mt-1">{getCustomerContact().town}</p>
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

export default CustomersView

