import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { HiUserAdd, HiEye, HiX, HiDocument, HiCheckCircle, HiXCircle, HiClock, HiPlus, HiPencil } from 'react-icons/hi'

function CustomersOnboarded() {
  const navigate = useNavigate()
  
  // Date filter state
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  
  // MTD/YTD filter state for each card
  const [customersFilter, setCustomersFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [policiesFilter, setPoliciesFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [premiumFilter, setPremiumFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [earnedFilter, setEarnedFilter] = useState('all') // 'all', 'mtd', 'ytd'
  
  // Helper function to get date string for X days from today
  const getDateString = (daysFromToday) => {
    const date = new Date()
    date.setDate(date.getDate() + daysFromToday)
    return date.toISOString().split('T')[0]
  }

  // Mock data - in production, this would come from an API
  const [customers, setCustomers] = useState([
    {
      id: 'CUST-001',
      name: 'Rahul Sharma',
      phone: '+91 98765 43210',
      email: 'rahul.sharma@email.com',
      address: '123, MG Road, Bangalore, Karnataka - 560001',
      onboardedDate: getDateString(-30), // 30 days ago
      planRenewalDate: getDateString(4), // 4 days from now (within 5 days)
      status: 'Active',
      policiesUploaded: 2,
      totalPremium: 25000,
      earningsFromCustomer: 2500, // 10% commission
      policies: [
        {
          id: 'POL-001',
          insuranceCategory: 'Health Insurance',
          insuranceCompanyName: 'HDFC ERGO Health Insurance',
          policyStartDate: getDateString(-365),
          policyRenewalDate: getDateString(4),
          policyNumber: 'HDFC-HEALTH-2024-001',
          premiumCoverage: 15000,
          coverageDuration: 'Yearly'
        },
        {
          id: 'POL-002',
          insuranceCategory: 'Life Insurance',
          insuranceCompanyName: 'LIC of India',
          policyStartDate: getDateString(-730),
          policyRenewalDate: getDateString(60),
          policyNumber: 'LIC-LIFE-2023-456',
          premiumCoverage: 10000,
          coverageDuration: 'Yearly'
        }
      ],
      policyDocuments: [
        { id: 'DOC-001', name: 'Health Policy Document.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-002', name: 'Life Policy Document.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-003', name: 'Aadhar Card.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-004', name: 'PAN Card.pdf', kycStatus: 'Pending', rejectionReason: null },
        { id: 'DOC-005', name: 'Bank Statement.pdf', kycStatus: 'Rejected', rejectionReason: 'Document is not clear, please upload a clearer copy' }
      ],
      eligibleForService: ['Health Insurance', 'Life Insurance'],
      canBeCovered: ['Motor Insurance', 'Travel Insurance', 'Home Insurance'],
      planDetails: {
        planName: 'Signature',
        planPrice: 5000
      }
    },
    {
      id: 'CUST-002',
      name: 'Priya Patel',
      phone: '+91 98765 43211',
      email: 'priya.patel@email.com',
      address: '456, Park Street, Mumbai, Maharashtra - 400001',
      onboardedDate: getDateString(-20), // 20 days ago
      planRenewalDate: getDateString(8), // 8 days from now (within 10 days)
      status: 'Active',
      policiesUploaded: 1,
      totalPremium: 15000,
      earningsFromCustomer: 1500, // 10% commission
      policies: [
        {
          id: 'POL-003',
          insuranceCategory: 'Health Insurance',
          insuranceCompanyName: 'ICICI Lombard',
          policyStartDate: getDateString(-180),
          policyRenewalDate: getDateString(8),
          policyNumber: 'ICICI-HEALTH-2024-789',
          premiumCoverage: 12000,
          coverageDuration: 'Quarterly'
        }
      ],
      policyDocuments: [
        { id: 'DOC-006', name: 'Health Policy.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-007', name: 'Aadhar Card.pdf', kycStatus: 'Verified', rejectionReason: null }
      ],
      eligibleForService: ['Health Insurance'],
      canBeCovered: ['Life Insurance', 'Motor Insurance', 'Travel Insurance'],
      planDetails: {
        planName: 'Uno',
        planPrice: 2000
      }
    },
    {
      id: 'CUST-003',
      name: 'Amit Kumar',
      phone: '+91 98765 43212',
      email: 'amit.kumar@email.com',
      address: '789, Connaught Place, New Delhi - 110001',
      onboardedDate: getDateString(-60), // 60 days ago
      planRenewalDate: getDateString(-3), // 3 days ago (past renewal date)
      status: 'Inactive',
      policiesUploaded: 3,
      totalPremium: 45000,
      earningsFromCustomer: 4500, // 10% commission
      policies: [
        {
          id: 'POL-004',
          insuranceCategory: 'Health Insurance',
          insuranceCompanyName: 'Star Health Insurance',
          policyStartDate: getDateString(-365),
          policyRenewalDate: getDateString(-3),
          policyNumber: 'STAR-HEALTH-2023-123',
          premiumCoverage: 18000,
          coverageDuration: 'Yearly'
        },
        {
          id: 'POL-005',
          insuranceCategory: 'Life Insurance',
          insuranceCompanyName: 'SBI Life Insurance',
          policyStartDate: getDateString(-1095),
          policyRenewalDate: getDateString(90),
          policyNumber: 'SBI-LIFE-2021-789',
          premiumCoverage: 20000,
          coverageDuration: 'Yearly'
        },
        {
          id: 'POL-006',
          insuranceCategory: 'Motor Insurance',
          insuranceCompanyName: 'Bajaj Allianz',
          policyStartDate: getDateString(-90),
          policyRenewalDate: getDateString(275),
          policyNumber: 'BAJAJ-MOTOR-2024-456',
          premiumCoverage: 7000,
          coverageDuration: 'Half Yearly'
        }
      ],
      policyDocuments: [
        { id: 'DOC-008', name: 'Health Policy.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-009', name: 'Life Policy.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-010', name: 'Motor Policy.pdf', kycStatus: 'Pending', rejectionReason: null },
        { id: 'DOC-011', name: 'Aadhar Card.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-012', name: 'PAN Card.pdf', kycStatus: 'Rejected', rejectionReason: 'PAN card image is blurred' }
      ],
      eligibleForService: ['Health Insurance', 'Life Insurance', 'Motor Insurance'],
      canBeCovered: ['Travel Insurance', 'Home Insurance'],
      planDetails: {
        planName: 'Advanced',
        planPrice: 8000
      }
    },
    {
      id: 'CUST-004',
      name: 'Sneha Reddy',
      phone: '+91 98765 43213',
      email: 'sneha.reddy@email.com',
      address: '321, Jubilee Hills, Hyderabad, Telangana - 500033',
      onboardedDate: getDateString(-15), // 15 days ago
      planRenewalDate: getDateString(3), // 3 days from now (within 5 days)
      status: 'Active',
      policiesUploaded: 1,
      totalPremium: 18000,
      earningsFromCustomer: 1800, // 10% commission
      policies: [
        {
          id: 'POL-007',
          insuranceCategory: 'Health Insurance',
          insuranceCompanyName: 'Apollo Munich Health Insurance',
          policyStartDate: getDateString(-240),
          policyRenewalDate: getDateString(3),
          policyNumber: 'APOLLO-HEALTH-2024-321',
          premiumCoverage: 18000,
          coverageDuration: 'Monthly'
        }
      ],
      policyDocuments: [
        { id: 'DOC-013', name: 'Health Policy.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-014', name: 'Aadhar Card.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-015', name: 'PAN Card.pdf', kycStatus: 'Pending', rejectionReason: null }
      ],
      eligibleForService: ['Health Insurance'],
      canBeCovered: ['Life Insurance', 'Motor Insurance', 'Travel Insurance', 'Home Insurance'],
      planDetails: {
        planName: 'Uno',
        planPrice: 2000
      }
    },
    {
      id: 'CUST-005',
      name: 'Vikram Singh',
      phone: '+91 98765 43214',
      email: 'vikram.singh@email.com',
      address: '654, Sector 18, Noida, Uttar Pradesh - 201301',
      onboardedDate: getDateString(-45), // 45 days ago
      planRenewalDate: getDateString(15), // 15 days from now (beyond 10 days)
      status: 'Active',
      policiesUploaded: 2,
      totalPremium: 32000,
      earningsFromCustomer: 3200, // 10% commission
      policies: [
        {
          id: 'POL-008',
          insuranceCategory: 'Health Insurance',
          insuranceCompanyName: 'Reliance Health Insurance',
          policyStartDate: getDateString(-300),
          policyRenewalDate: getDateString(15),
          policyNumber: 'REL-HEALTH-2024-654',
          premiumCoverage: 15000,
          coverageDuration: 'Quarterly'
        },
        {
          id: 'POL-009',
          insuranceCategory: 'Life Insurance',
          insuranceCompanyName: 'Max Life Insurance',
          policyStartDate: getDateString(-600),
          policyRenewalDate: getDateString(30),
          policyNumber: 'MAX-LIFE-2023-987',
          premiumCoverage: 17000,
          coverageDuration: 'Yearly'
        }
      ],
      policyDocuments: [
        { id: 'DOC-016', name: 'Health Policy.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-017', name: 'Life Policy.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-018', name: 'Aadhar Card.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-019', name: 'PAN Card.pdf', kycStatus: 'Verified', rejectionReason: null }
      ],
      eligibleForService: ['Health Insurance', 'Life Insurance'],
      canBeCovered: ['Motor Insurance', 'Travel Insurance'],
      planDetails: {
        planName: 'Signature',
        planPrice: 5000
      }
    },
    {
      id: 'CUST-006',
      name: 'Anjali Mehta',
      phone: '+91 98765 43215',
      email: 'anjali.mehta@email.com',
      address: '987, Koregaon Park, Pune, Maharashtra - 411001',
      onboardedDate: getDateString(-90), // 90 days ago
      planRenewalDate: getDateString(-5), // 5 days ago (past renewal date)
      status: 'Inactive',
      policiesUploaded: 1,
      totalPremium: 12000,
      earningsFromCustomer: 1200, // 10% commission
      policies: [
        {
          id: 'POL-010',
          insuranceCategory: 'Health Insurance',
          insuranceCompanyName: 'New India Assurance',
          policyStartDate: getDateString(-365),
          policyRenewalDate: getDateString(-5),
          policyNumber: 'NIA-HEALTH-2023-147',
          premiumCoverage: 12000,
          coverageDuration: 'Half Yearly'
        }
      ],
      policyDocuments: [
        { id: 'DOC-020', name: 'Health Policy.pdf', kycStatus: 'Verified', rejectionReason: null },
        { id: 'DOC-021', name: 'Aadhar Card.pdf', kycStatus: 'Pending', rejectionReason: null }
      ],
      eligibleForService: ['Health Insurance'],
      canBeCovered: ['Life Insurance', 'Motor Insurance'],
      planDetails: {
        planName: 'Uno',
        planPrice: 2000
      }
    },
    {
      id: 'CUST-007',
      name: 'Ravi Desai',
      phone: '+91 98765 43216',
      email: 'ravi.desai@email.com',
      address: '555, MG Road, Ahmedabad, Gujarat - 380001',
      onboardedDate: getDateString(-10), // 10 days ago
      planRenewalDate: getDateString(20),
      status: 'Active',
      policiesUploaded: 0,
      totalPremium: 0,
      earningsFromCustomer: 0,
      policies: [], // Empty policies - will show "Add Details" button
      policyDocuments: [],
      eligibleForService: [],
      canBeCovered: ['Health Insurance', 'Life Insurance', 'Motor Insurance', 'Travel Insurance'],
      planDetails: {
        planName: 'Uno',
        planPrice: 2000
      }
    }
  ])

  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Filter states for policies table
  const [coverageDurationFilter, setCoverageDurationFilter] = useState('All')
  const [insuranceCategoryFilter, setInsuranceCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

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

  // Calculate renewal status message
  const getRenewalStatus = (renewalDate) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const renewal = new Date(renewalDate)
    renewal.setHours(0, 0, 0, 0)
    
    const diffTime = renewal - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) {
      return {
        message: `${Math.abs(diffDays)} days gone till renewed`,
        color: 'text-red-700',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-300'
      }
    } else if (diffDays <= 5) {
      return {
        message: `Renewal in next ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`,
        color: 'text-orange-700',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-300'
      }
    } else if (diffDays <= 10) {
      return {
        message: `Renewal in next ${diffDays} days`,
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-300'
      }
    } else {
      return {
        message: `Renewal in ${diffDays} days`,
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-300'
      }
    }
  }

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

  // Calculate stats based on date filter
  const stats = useMemo(() => {
    // Filter customers for each card based on their respective filters
    const customersForCustomersCard = customers.filter(c => {
      if (!c.onboardedDate) return true
      return isDateInRange(c.onboardedDate, customersFilter)
    })
    
    const customersForPoliciesCard = customers.filter(c => {
      if (!c.onboardedDate) return true
      return isDateInRange(c.onboardedDate, policiesFilter)
    })
    
    const customersForPremiumCard = customers.filter(c => {
      if (!c.onboardedDate) return true
      return isDateInRange(c.onboardedDate, premiumFilter)
    })
    
    const customersForEarnedCard = customers.filter(c => {
      if (!c.onboardedDate) return true
      return isDateInRange(c.onboardedDate, earnedFilter)
    })
    
    // Count customers in filtered range
    const customersThisMonth = customersForCustomersCard.length
    
    // Calculate total policies uploaded
    const totalPolicies = customersForPoliciesCard.reduce((sum, c) => sum + c.policiesUploaded, 0)
    
    // Calculate total premium
    const totalPremium = customersForPremiumCard.reduce((sum, c) => sum + c.totalPremium, 0)
    
    // Calculate earned (10% commission on total premium)
    const earnedThisMonth = customersForEarnedCard.reduce((sum, c) => sum + c.totalPremium, 0) * 0.1
    
    return {
      customersThisMonth,
      totalPolicies,
      totalPremium,
      earnedThisMonth
    }
  }, [customers, dateFrom, dateTo, customersFilter, policiesFilter, premiumFilter, earnedFilter])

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

  const handleAddCustomer = () => {
    navigate('/add-customer')
  }

  const handleViewMore = (customerId) => {
    const customer = customers.find(c => c.id === customerId)
    if (customer) {
      setSelectedCustomer(customer)
      setIsModalOpen(true)
      // Reset filters when opening modal
      setCoverageDurationFilter('All')
      setInsuranceCategoryFilter('All')
      setStatusFilter('All')
      console.log('Opening modal for customer:', customer.name)
    } else {
      console.log('Customer not found:', customerId)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedCustomer(null)
    // Reset filters when closing modal
    setCoverageDurationFilter('All')
    setInsuranceCategoryFilter('All')
    setStatusFilter('All')
  }

  const handleAddDetails = () => {
    // TODO: Implement add details functionality
    console.log('Add details clicked for customer:', selectedCustomer?.id)
  }

  const handleEditDetails = () => {
    // TODO: Implement edit details functionality
    console.log('Edit details clicked for customer:', selectedCustomer?.id)
  }

  // Check if customer has empty policy details
  const hasEmptyPolicyDetails = (customer) => {
    return !customer.policies || customer.policies.length === 0
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Helper function to find policy document for a policy
  const findPolicyDocument = (policy, policyDocuments) => {
    // Try to match by insurance category in document name
    // Match documents that contain the first word of the insurance category (e.g., "Health", "Life", "Motor")
    const categoryFirstWord = policy.insuranceCategory.toLowerCase().split(' ')[0]
    const categoryMatch = policyDocuments.find(doc => {
      const docNameLower = doc.name.toLowerCase()
      // Check if document name contains the category word and "policy" or "document"
      return docNameLower.includes(categoryFirstWord) && 
             (docNameLower.includes('policy') || docNameLower.includes('document'))
    })
    if (categoryMatch) return categoryMatch
    
    // If no match found, return null
    return null
  }

  const getKYCStatusBadge = (status, rejectionReason) => {
    if (status === 'Verified') {
      return (
        <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-300">
          <HiCheckCircle className="w-4 h-4" />
          <span>Verified</span>
        </span>
      )
    } else if (status === 'Rejected') {
      return (
        <div className="flex flex-col space-y-1">
          <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-300">
            <HiXCircle className="w-4 h-4" />
            <span>Rejected</span>
          </span>
          {rejectionReason && (
            <p className="text-xs text-red-600 mt-1">{rejectionReason}</p>
          )}
        </div>
      )
    } else {
      return (
        <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-300">
          <HiClock className="w-4 h-4" />
          <span>Pending</span>
        </span>
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">My Customers</h2>
            <p className="text-gray-600 mt-1">Manage and track your onboarded customers</p>
          </div>
          <button
            onClick={handleAddCustomer}
            className="flex items-center space-x-2 px-6 py-3 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white rounded-lg transition-colors font-semibold"
          >
            <HiUserAdd className="w-5 h-5" />
            <span>Add a Customer</span>
          </button>
        </div>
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
            <h3 className="text-gray-600 text-sm font-medium">Total Customers Onboarded This Month</h3>
            <div className="w-10 h-10 rounded-lg bg-[#0A4DAD]/20 flex items-center justify-center">
              <span className="text-[#0A4DAD] text-xl font-bold">{stats.customersThisMonth}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.customersThisMonth}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Customers this month</p>
          <div className="flex gap-2">
            <button
              onClick={() => setCustomersFilter(customersFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                customersFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setCustomersFilter(customersFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                customersFilter === 'ytd' 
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
            <h3 className="text-gray-600 text-sm font-medium">Total Policies Uploaded</h3>
            <div className="w-10 h-10 rounded-lg bg-[#F6C336]/20 flex items-center justify-center">
              <span className="text-[#F6C336] text-xl font-bold">{stats.totalPolicies}</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.totalPolicies}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">All policies uploaded</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPoliciesFilter(policiesFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                policiesFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setPoliciesFilter(policiesFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                policiesFilter === 'ytd' 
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
            <h3 className="text-gray-600 text-sm font-medium">Total Premium of Policies Uploaded</h3>
            <div className="w-10 h-10 rounded-lg bg-green-900/20 flex items-center justify-center">
              <span className="text-green-400 text-lg font-bold">₹</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">₹{stats.totalPremium.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Total premium amount</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPremiumFilter(premiumFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                premiumFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setPremiumFilter(premiumFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                premiumFilter === 'ytd' 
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
            <h3 className="text-gray-600 text-sm font-medium">Earned This Month</h3>
            <div className="w-10 h-10 rounded-lg bg-[#F6C336]/20 flex items-center justify-center">
              <span className="text-[#F6C336] text-lg font-bold">₹</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">₹{stats.earnedThisMonth.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-500 mt-1 mb-3">Commission earned</p>
          <div className="flex gap-2">
            <button
              onClick={() => setEarnedFilter(earnedFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                earnedFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setEarnedFilter(earnedFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                earnedFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Name of Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  ID of Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Phone Number
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Email ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Address
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Plan Renewal Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Earnings from Customer
                </th>
                <th className="px-6 py-4 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center">
                    <p className="text-gray-600">No customers found</p>
                  </td>
                </tr>
              ) : (
                customers.map((customer) => {
                  const renewalStatus = getRenewalStatus(customer.planRenewalDate)
                  return (
                    <tr
                      key={customer.id}
                      className="hover:bg-gray-100/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{customer.id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{customer.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700">{customer.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700 max-w-xs truncate" title={customer.address}>
                          {customer.address}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${renewalStatus.bgColor} ${renewalStatus.color} border ${renewalStatus.borderColor}`}>
                          {renewalStatus.message}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(customer.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-[#F6C336]">
                          ₹{customer.earningsFromCustomer.toLocaleString('en-IN')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => handleViewMore(customer.id)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          <HiEye className="w-4 h-4" />
                          <span>View More</span>
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {customers.length > 0 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing <span className="text-gray-900 font-medium">{customers.length}</span> customers
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Customer Details Modal */}
      {isModalOpen && selectedCustomer && createPortal(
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
                  <h3 className="text-2xl font-bold text-gray-900">{selectedCustomer.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">ID: {selectedCustomer.id}</p>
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
                <div className="space-y-8">
                  {/* Add/Edit Details Buttons */}
                  <div className="flex justify-end space-x-3">
                    {hasEmptyPolicyDetails(selectedCustomer) ? (
                      <button
                        onClick={handleAddDetails}
                        className="flex items-center space-x-2 px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white rounded-lg transition-colors font-medium"
                      >
                        <HiPlus className="w-5 h-5" />
                        <span>Add Details</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleEditDetails}
                        className="flex items-center space-x-2 px-4 py-2 bg-[#F6C336] hover:bg-[#f8d04a] text-gray-900 rounded-lg transition-colors font-medium"
                      >
                        <HiPencil className="w-5 h-5" />
                        <span>Edit Details</span>
                      </button>
                    )}
                  </div>

                  {/* Policies Details Section */}
                  <div>
                    <h4 className="text-xl font-semibold text-[#F6C336] mb-4">Policies Details</h4>
                    {hasEmptyPolicyDetails(selectedCustomer) ? (
                      <div className="bg-gray-100 rounded-lg p-8 text-center">
                        <p className="text-gray-600">No policy details available. Click "Add Details" to add policy information.</p>
                      </div>
                    ) : (
                      <>
                        {/* Filters */}
                        <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Coverage Duration Filter */}
                            <div>
                              <label htmlFor="coverageDurationFilter" className="block text-sm font-medium text-gray-700 mb-2">
                                Sort by Coverage Duration
                              </label>
                              <select
                                id="coverageDurationFilter"
                                value={coverageDurationFilter}
                                onChange={(e) => setCoverageDurationFilter(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer"
                              >
                                <option value="All">All Durations</option>
                                <option value="Monthly">Monthly</option>
                                <option value="Quarterly">Quarterly</option>
                                <option value="Half Yearly">Half Yearly</option>
                                <option value="Yearly">Yearly</option>
                              </select>
                            </div>

                            {/* Insurance Category Filter */}
                            <div>
                              <label htmlFor="insuranceCategoryFilter" className="block text-sm font-medium text-gray-700 mb-2">
                                Sort by Insurance Category
                              </label>
                              <select
                                id="insuranceCategoryFilter"
                                value={insuranceCategoryFilter}
                                onChange={(e) => setInsuranceCategoryFilter(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer"
                              >
                                <option value="All">All Categories</option>
                                <option value="Health Insurance">Health Insurance</option>
                                <option value="Life Insurance">Life Insurance</option>
                                <option value="Motor Insurance">Motor Insurance</option>
                                <option value="Travel Insurance">Travel Insurance</option>
                                <option value="Home Insurance">Home Insurance</option>
                              </select>
                            </div>

                            {/* Status Filter */}
                            <div>
                              <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 mb-2">
                                Sort by Status
                              </label>
                              <select
                                id="statusFilter"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer"
                              >
                                <option value="All">All Status</option>
                                <option value="Verified">Verified</option>
                                <option value="Pending">Pending</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Policies Table */}
                        <div className="bg-gray-100 rounded-lg overflow-hidden">
                          <table className="w-full">
                            <thead className="bg-gray-200">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Insurance Category</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Insurance Company Name</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Policy Start Date</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Policy Renewal Date</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Policy Number</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Premium Coverage</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Coverage Duration</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Policy Document Uploaded</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {(() => {
                                // Filter policies based on selected filters
                                let filteredPolicies = selectedCustomer.policies.filter((policy) => {
                                  const policyDoc = findPolicyDocument(policy, selectedCustomer.policyDocuments)
                                  
                                  // Coverage Duration filter
                                  const matchesDuration = coverageDurationFilter === 'All' || policy.coverageDuration === coverageDurationFilter
                                  
                                  // Insurance Category filter
                                  const matchesCategory = insuranceCategoryFilter === 'All' || policy.insuranceCategory === insuranceCategoryFilter
                                  
                                  // Status filter
                                  const matchesStatus = statusFilter === 'All' || (policyDoc && policyDoc.kycStatus === statusFilter) || (!policyDoc && statusFilter === 'Pending')
                                  
                                  return matchesDuration && matchesCategory && matchesStatus
                                })
                                
                                if (filteredPolicies.length === 0) {
                                  return (
                                    <tr>
                                      <td colSpan="9" className="px-4 py-8 text-center text-gray-600">
                                        No policies match the selected filters
                                      </td>
                                    </tr>
                                  )
                                }
                                
                                return filteredPolicies.map((policy) => {
                                  const policyDoc = findPolicyDocument(policy, selectedCustomer.policyDocuments)
                                  return (
                                    <tr key={policy.id} className="hover:bg-gray-200/50">
                                      <td className="px-4 py-3 text-sm text-gray-900">{policy.insuranceCategory}</td>
                                      <td className="px-4 py-3 text-sm text-gray-700">{policy.insuranceCompanyName}</td>
                                      <td className="px-4 py-3 text-sm text-gray-700">{formatDate(policy.policyStartDate)}</td>
                                      <td className="px-4 py-3 text-sm text-gray-700">{formatDate(policy.policyRenewalDate)}</td>
                                      <td className="px-4 py-3 text-sm text-gray-700 font-mono">{policy.policyNumber}</td>
                                      <td className="px-4 py-3 text-sm text-gray-700 font-semibold">
                                        ₹{policy.premiumCoverage?.toLocaleString('en-IN') || 'N/A'}
                                      </td>
                                      <td className="px-4 py-3 text-sm text-gray-700">{policy.coverageDuration || 'N/A'}</td>
                                      <td className="px-4 py-3 text-sm text-gray-700">
                                        {policyDoc ? (
                                          <div className="flex items-center space-x-2">
                                            <HiDocument className="w-4 h-4 text-gray-600" />
                                            <span className="truncate max-w-xs" title={policyDoc.name}>{policyDoc.name}</span>
                                          </div>
                                        ) : (
                                          <span className="text-gray-400 italic">No document</span>
                                        )}
                                      </td>
                                      <td className="px-4 py-3 text-sm">
                                        {policyDoc ? (
                                          <div>
                                            {getKYCStatusBadge(policyDoc.kycStatus, policyDoc.rejectionReason)}
                                          </div>
                                        ) : (
                                          <span className="text-gray-400 italic">N/A</span>
                                        )}
                                      </td>
                                    </tr>
                                  )
                                })
                              })()}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Policies Eligible for Service */}
                  <div>
                    <h4 className="text-xl font-semibold text-[#F6C336] mb-4">Policies Eligible for Service</h4>
                    <div className="bg-gray-100 rounded-lg p-4">
                      <div className="flex flex-wrap gap-2">
                        {selectedCustomer.eligibleForService.map((service, index) => (
                          <span key={index} className="px-4 py-2 bg-green-50 text-green-700 border border-green-300 rounded-lg text-sm font-medium">
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* More Policies That Can Be Covered */}
                  <div>
                    <h4 className="text-xl font-semibold text-[#F6C336] mb-4">More Policies That Can Be Covered Under This Service</h4>
                    <div className="bg-gray-100 rounded-lg p-4">
                      <div className="flex flex-wrap gap-2">
                        {selectedCustomer.canBeCovered.map((policy, index) => (
                          <span key={index} className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-300 rounded-lg text-sm font-medium">
                            {policy}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Plan Details Section */}
                  <div>
                    <h4 className="text-xl font-semibold text-[#F6C336] mb-4">Plan Details</h4>
                    <div className="bg-gray-100 rounded-lg p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-2">Plan Name</label>
                          <div className="text-2xl font-bold text-gray-900">{selectedCustomer.planDetails.planName}</div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-2">Plan Price</label>
                          <div className="text-2xl font-bold text-[#F6C336]">₹{selectedCustomer.planDetails.planPrice.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
                <button
                  onClick={handleCloseModal}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-500 text-gray-900 rounded-lg transition-colors font-medium"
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

export default CustomersOnboarded

