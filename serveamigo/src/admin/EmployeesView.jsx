import { useState, useMemo, useEffect } from 'react'
import { HiSearch, HiUser, HiShieldCheck, HiTrendingUp, HiEye, HiX } from 'react-icons/hi'

function EmployeesView() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterDepartment, setFilterDepartment] = useState('all') // 'all', 'sales', 'qc'

  // Contact view state
  const [contactViewState, setContactViewState] = useState({
    isOpen: false,
    employeeId: null,
    adminId: '',
    showContactCard: false,
    timer: 60,
    error: ''
  })

  // Dummy data for employees
  const employees = [
    {
      id: 'S001',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@serveamigo.com',
      phone: '+91 98765 43210',
      department: 'sales',
      role: 'Sales Employee',
      joinedDate: '2024-01-15',
      status: 'active',
      parentAgentsOnboarded: 12,
      totalCommissionGiven: 45000
    },
    {
      id: 'S002',
      name: 'Priya Sharma',
      email: 'priya.sharma@serveamigo.com',
      phone: '+91 98765 43211',
      department: 'sales',
      role: 'Sales Employee',
      joinedDate: '2024-02-20',
      status: 'active',
      parentAgentsOnboarded: 8,
      totalCommissionGiven: 32000
    },
    {
      id: 'S003',
      name: 'Amit Patel',
      email: 'amit.patel@serveamigo.com',
      phone: '+91 98765 43212',
      department: 'sales',
      role: 'Sales Employee',
      joinedDate: '2024-03-10',
      status: 'active',
      parentAgentsOnboarded: 15,
      totalCommissionGiven: 58000
    },
    {
      id: 'QC001',
      name: 'Sneha Reddy',
      email: 'sneha.reddy@serveamigo.com',
      phone: '+91 98765 43213',
      department: 'qc',
      role: 'QC Employee',
      joinedDate: '2024-01-20',
      status: 'active',
      agentsVerified: 25,
      customersVerified: 180,
      documentsVerified: 450
    },
    {
      id: 'QC002',
      name: 'Vikram Singh',
      email: 'vikram.singh@serveamigo.com',
      phone: '+91 98765 43214',
      department: 'qc',
      role: 'QC Employee',
      joinedDate: '2024-02-15',
      status: 'active',
      agentsVerified: 18,
      customersVerified: 145,
      documentsVerified: 380
    },
    {
      id: 'QC003',
      name: 'Anjali Mehta',
      email: 'anjali.mehta@serveamigo.com',
      phone: '+91 98765 43215',
      department: 'qc',
      role: 'QC Employee',
      joinedDate: '2024-03-05',
      status: 'active',
      agentsVerified: 12,
      customersVerified: 95,
      documentsVerified: 240
    }
  ]

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.id.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesDepartment = filterDepartment === 'all' || emp.department === filterDepartment
      
      return matchesSearch && matchesDepartment
    })
  }, [searchQuery, filterDepartment])

  const stats = {
    total: employees.length,
    sales: employees.filter(e => e.department === 'sales').length,
    qc: employees.filter(e => e.department === 'qc').length,
    active: employees.filter(e => e.status === 'active').length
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
              adminId: '',
              isOpen: false,
              employeeId: null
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
  const handleViewContact = (employeeId) => {
    setContactViewState({
      isOpen: true,
      employeeId,
      adminId: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Handle Admin ID submission
  const handleAdminIdSubmit = () => {
    // Validate Admin ID format (ADMIN001, ADMIN002, etc.)
    const adminIdPattern = /^ADMIN\d{3}$/i
    if (!adminIdPattern.test(contactViewState.adminId)) {
      setContactViewState(prev => ({
        ...prev,
        error: 'Invalid Admin ID format. Please enter a valid Admin ID (e.g., ADMIN001)'
      }))
      return
    }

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
      employeeId: null,
      adminId: '',
      showContactCard: false,
      timer: 60,
      error: ''
    })
  }

  // Get employee contact details
  const getEmployeeContact = () => {
    if (!contactViewState.employeeId) return null
    return employees.find(e => e.id === contactViewState.employeeId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Employees Management</h2>
        <p className="text-gray-600 mt-1">View and manage all employees</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Total Employees</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Sales Employees</p>
          <p className="text-2xl font-bold text-blue-600">{stats.sales}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">QC Employees</p>
          <p className="text-2xl font-bold text-indigo-600">{stats.qc}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <p className="text-gray-600 text-sm">Active</p>
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            />
          </div>
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          >
            <option value="all">All Departments</option>
            <option value="sales">Sales</option>
            <option value="qc">QC</option>
          </select>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-[#0A4DAD] flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {employee.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                        <div className="text-sm text-gray-500">{employee.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {employee.department === 'sales' ? (
                        <HiTrendingUp className="w-5 h-5 text-blue-500 mr-2" />
                      ) : (
                        <HiShieldCheck className="w-5 h-5 text-indigo-500 mr-2" />
                      )}
                      <span className="text-sm text-gray-900 capitalize">{employee.role}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewContact(employee.id)}
                      className="inline-flex items-center px-3 py-1.5 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white text-xs font-medium rounded-md transition-colors"
                    >
                      <HiEye className="w-4 h-4 mr-1" />
                      View Contact Details
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(employee.joinedDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {employee.department === 'sales' ? (
                      <div className="text-sm">
                        <div className="text-gray-900">Agents: {employee.parentAgentsOnboarded}</div>
                        <div className="text-gray-500">Commission: ₹{employee.totalCommissionGiven.toLocaleString('en-IN')}</div>
                      </div>
                    ) : (
                      <div className="text-sm">
                        <div className="text-gray-900">Agents: {employee.agentsVerified}</div>
                        <div className="text-gray-500">Customers: {employee.customersVerified}</div>
                        <div className="text-gray-500">Docs: {employee.documentsVerified}</div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      employee.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {employee.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contact View Modal */}
      {contactViewState.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative">
            {!contactViewState.showContactCard ? (
              <>
                {/* Admin ID Input Form */}
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-blue-900 mb-2">Enter Your Admin ID</h3>
                  <p className="text-sm text-gray-600 mb-4">Please enter your Admin ID to view contact details</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="adminId" className="block text-sm font-medium text-gray-700 mb-2">
                      Admin ID
                    </label>
                    <input
                      type="text"
                      id="adminId"
                      value={contactViewState.adminId}
                      onChange={(e) => setContactViewState(prev => ({ ...prev, adminId: e.target.value, error: '' }))}
                      placeholder="e.g., ADMIN001"
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAdminIdSubmit()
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
                      onClick={handleAdminIdSubmit}
                      className="flex-1 px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-medium rounded-lg transition-colors"
                    >
                      Submit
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
                  {getEmployeeContact() && (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200">
                      <div>
                        <span className="text-sm font-medium text-gray-600">Phone Number:</span>
                        <p className="text-sm text-gray-900 mt-1">{getEmployeeContact().phone}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-600">Email:</span>
                        <p className="text-sm text-gray-900 mt-1">{getEmployeeContact().email}</p>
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

export default EmployeesView

