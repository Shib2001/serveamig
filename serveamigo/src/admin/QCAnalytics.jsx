import { useState, useMemo } from 'react'
import { HiShieldCheck, HiUserGroup, HiShoppingCart, HiDocumentText, HiSearch, HiX } from 'react-icons/hi'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

function QCAnalytics() {
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleViewDetails = (employeeId) => {
    setSelectedEmployee(employeeId)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedEmployee(null)
  }

  // Dummy data for QC employees and their verifications
  const qcEmployees = [
    {
      id: 'QC001',
      name: 'Sneha Reddy',
      email: 'sneha.reddy@serveamigo.com',
      agentsVerified: 25,
      customersVerified: 180,
      documentsVerified: 450,
      verifications: [
        {
          type: 'agent',
          agentId: 'S001-P001',
          agentName: 'Rajesh Kumar',
          documentType: 'aadhar',
          verifiedDate: '2024-01-20',
          status: 'verified'
        },
        {
          type: 'agent',
          agentId: 'S001-P001',
          agentName: 'Rajesh Kumar',
          documentType: 'pan',
          verifiedDate: '2024-01-20',
          status: 'verified'
        },
        {
          type: 'customer',
          customerId: 'S001-P001-CUST001',
          customerName: 'Rahul Sharma',
          documentType: 'aadhar',
          verifiedDate: '2024-03-16',
          status: 'verified'
        },
        {
          type: 'customer',
          customerId: 'S001-P001-CUST001',
          customerName: 'Rahul Sharma',
          documentType: 'pan',
          verifiedDate: '2024-03-16',
          status: 'verified'
        }
      ]
    },
    {
      id: 'QC002',
      name: 'Vikram Singh',
      email: 'vikram.singh@serveamigo.com',
      agentsVerified: 18,
      customersVerified: 145,
      documentsVerified: 380,
      verifications: [
        {
          type: 'agent',
          agentId: 'S001-P002',
          agentName: 'Priya Sharma',
          documentType: 'aadhar',
          verifiedDate: '2024-01-25',
          status: 'verified'
        },
        {
          type: 'agent',
          agentId: 'S001-P002',
          agentName: 'Priya Sharma',
          documentType: 'pan',
          verifiedDate: '2024-01-25',
          status: 'verified'
        },
        {
          type: 'customer',
          customerId: 'S001-P002-CUST001',
          customerName: 'Priya Patel',
          documentType: 'aadhar',
          verifiedDate: '2024-03-21',
          status: 'verified'
        }
      ]
    },
    {
      id: 'QC003',
      name: 'Anjali Mehta',
      email: 'anjali.mehta@serveamigo.com',
      agentsVerified: 12,
      customersVerified: 95,
      documentsVerified: 240,
      verifications: [
        {
          type: 'agent',
          agentId: 'S002-P001',
          agentName: 'Anjali Mehta',
          documentType: 'aadhar',
          verifiedDate: '2024-02-20',
          status: 'verified'
        },
        {
          type: 'customer',
          customerId: 'S002-P001-CUST001',
          customerName: 'Vikram Singh',
          documentType: 'aadhar',
          verifiedDate: '2024-04-13',
          status: 'verified'
        }
      ]
    }
  ]

  const filteredEmployees = useMemo(() => {
    return qcEmployees.filter(emp => 
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [searchQuery])

  const selectedEmployeeData = selectedEmployee 
    ? qcEmployees.find(e => e.id === selectedEmployee)
    : null

  // Chart data for verifications
  const verificationsChartData = {
    labels: qcEmployees.map(e => e.name),
    datasets: [
      {
        label: 'Agents Verified',
        data: qcEmployees.map(e => e.agentsVerified),
        backgroundColor: '#0A4DAD',
        borderRadius: 8
      },
      {
        label: 'Customers Verified',
        data: qcEmployees.map(e => e.customersVerified),
        backgroundColor: '#10B981',
        borderRadius: 8
      },
      {
        label: 'Documents Verified',
        data: qcEmployees.map(e => e.documentsVerified),
        backgroundColor: '#F6C336',
        borderRadius: 8
      }
    ]
  }

  // Doughnut chart for total verifications
  const totalVerifications = qcEmployees.reduce((sum, e) => sum + e.documentsVerified, 0)
  const doughnutData = {
    labels: qcEmployees.map(e => e.name),
    datasets: [
      {
        data: qcEmployees.map(e => e.documentsVerified),
        backgroundColor: ['#0A4DAD', '#10B981', '#F6C336', '#EF4444', '#8B5CF6']
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'right'
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">QC Analytics</h2>
        <p className="text-gray-600 mt-1">View QC employee performance and verification records</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-indigo-100 rounded-lg">
              <HiShieldCheck className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total QC Employees</h3>
          <p className="text-3xl font-bold text-gray-900">{qcEmployees.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <HiUserGroup className="w-6 h-6 text-[#0A4DAD]" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Agents Verified</h3>
          <p className="text-3xl font-bold text-gray-900">
            {qcEmployees.reduce((sum, e) => sum + e.agentsVerified, 0)}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <HiShoppingCart className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Customers Verified</h3>
          <p className="text-3xl font-bold text-gray-900">
            {qcEmployees.reduce((sum, e) => sum + e.customersVerified, 0)}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <HiDocumentText className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Documents Verified</h3>
          <p className="text-3xl font-bold text-gray-900">{totalVerifications}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Verifications by QC Employee</h3>
          <div className="h-64">
            <Bar data={verificationsChartData} options={chartOptions} />
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Documents Verified Distribution</h3>
          <div className="h-64">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div className="relative">
          <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search QC employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          />
        </div>
      </div>

      {/* QC Employees List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">QC Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agents Verified</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customers Verified</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Documents Verified</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {employee.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                        <div className="text-sm text-gray-500">{employee.id}</div>
                        <div className="text-sm text-gray-500">{employee.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{employee.agentsVerified}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{employee.customersVerified}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{employee.documentsVerified}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewDetails(employee.id)}
                      className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QC Verification Details Modal */}
      {isModalOpen && selectedEmployeeData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Verification Details - {selectedEmployeeData.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">QC Employee ID: {selectedEmployeeData.id}</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <HiX className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Agents Verified</p>
              <p className="text-2xl font-bold text-blue-600">
                {selectedEmployeeData.verifications.filter(v => v.type === 'agent').length}
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Customers Verified</p>
              <p className="text-2xl font-bold text-green-600">
                {selectedEmployeeData.verifications.filter(v => v.type === 'customer').length}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Total Documents</p>
              <p className="text-2xl font-bold text-purple-600">
                {selectedEmployeeData.verifications.length}
              </p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Document Types</p>
              <p className="text-2xl font-bold text-yellow-600">
                {[...new Set(selectedEmployeeData.verifications.map(v => v.documentType))].length}
              </p>
            </div>
          </div>

          {/* Document Type Breakdown */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Document Type Breakdown</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['aadhar', 'pan', 'cancelled_cheque', 'passport_photo'].map(docType => {
                const count = selectedEmployeeData.verifications.filter(v => v.documentType === docType).length
                return (
                  <div key={docType} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1 capitalize">{docType.replace('_', ' ')}</p>
                    <p className="text-xl font-bold text-gray-900">{count}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Agents Verified Section */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">
              Agents Verified ({selectedEmployeeData.verifications.filter(v => v.type === 'agent').length})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verified Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {selectedEmployeeData.verifications
                    .filter(v => v.type === 'agent')
                    .map((verification, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {verification.agentId}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                          {verification.agentName}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">
                          {verification.documentType.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {new Date(verification.verifiedDate).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            verification.status === 'verified' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {verification.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Customers Verified Section */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">
              Customers Verified ({selectedEmployeeData.verifications.filter(v => v.type === 'customer').length})
            </h4>
            <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verified Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedEmployeeData.verifications
                      .filter(v => v.type === 'customer')
                      .map((verification, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {verification.customerId}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                            {verification.customerName}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">
                            {verification.documentType.replace('_', ' ')}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {new Date(verification.verifiedDate).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              verification.status === 'verified' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {verification.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* All Verifications Table */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">All Verification Records</h4>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verified Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedEmployeeData.verifications.map((verification, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            verification.type === 'agent' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {verification.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {verification.agentId || verification.customerId}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                          {verification.agentName || verification.customerName}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">
                          {verification.documentType.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {new Date(verification.verifiedDate).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            verification.status === 'verified' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {verification.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QCAnalytics

