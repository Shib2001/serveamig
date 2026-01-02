import { useState, useMemo } from 'react'
import { HiTrendingUp, HiUserGroup, HiCurrencyRupee, HiSearch, HiX } from 'react-icons/hi'
import { Bar, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
)

function SalesAnalytics() {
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

  // Dummy data for sales employees and their onboarded agents
  const salesEmployees = [
    {
      id: 'S001',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@serveamigo.com',
      totalAgentsOnboarded: 12,
      activeAgents: 10,
      totalCommissionGiven: 45000,
      agents: [
        {
          agentId: 'S001-P001',
          agentName: 'Rajesh Kumar',
          city: 'Bangalore',
          email: 'rajesh.kumar@example.com',
          phone: '+91 98765 43210',
          onboardedDate: '2024-01-15',
          commissionCut: 40,
          status: 'active',
          parentSales: 450000, // Sales from parent's own customers
          childSales: 320000, // Sales from children (child + grandchild)
          totalSales: 770000, // Combined sales
          totalEarnings: 180000
        },
        {
          agentId: 'S001-P002',
          agentName: 'Priya Sharma',
          city: 'Mumbai',
          email: 'priya.sharma@example.com',
          phone: '+91 98765 43211',
          onboardedDate: '2024-01-20',
          commissionCut: 40,
          status: 'active',
          parentSales: 380000,
          childSales: 250000,
          totalSales: 630000,
          totalEarnings: 152000
        },
        {
          agentId: 'S001-P003',
          agentName: 'Amit Patel',
          city: 'Delhi',
          email: 'amit.patel@example.com',
          phone: '+91 98765 43212',
          onboardedDate: '2024-02-10',
          commissionCut: 35,
          status: 'active',
          parentSales: 520000,
          childSales: 410000,
          totalSales: 930000,
          totalEarnings: 182000
        },
        {
          agentId: 'S001-P004',
          agentName: 'Sneha Reddy',
          city: 'Hyderabad',
          email: 'sneha.reddy@example.com',
          phone: '+91 98765 43213',
          onboardedDate: '2024-02-15',
          commissionCut: 40,
          status: 'active',
          parentSales: 320000,
          childSales: 180000,
          totalSales: 500000,
          totalEarnings: 128000
        },
        {
          agentId: 'S001-P005',
          agentName: 'Vikram Singh',
          city: 'Noida',
          email: 'vikram.singh@example.com',
          phone: '+91 98765 43214',
          onboardedDate: '2024-03-01',
          commissionCut: 30,
          status: 'active',
          parentSales: 280000,
          childSales: 0,
          totalSales: 280000,
          totalEarnings: 84000
        }
      ]
    },
    {
      id: 'S002',
      name: 'Priya Sharma',
      email: 'priya.sharma@serveamigo.com',
      totalAgentsOnboarded: 8,
      activeAgents: 7,
      totalCommissionGiven: 32000,
      agents: [
        {
          agentId: 'S002-P001',
          agentName: 'Anjali Mehta',
          city: 'Mumbai',
          email: 'anjali.mehta@example.com',
          phone: '+91 98765 43215',
          onboardedDate: '2024-02-15',
          commissionCut: 40,
          status: 'active',
          parentSales: 520000,
          childSales: 300000,
          totalSales: 820000,
          totalEarnings: 208000
        },
        {
          agentId: 'S002-P002',
          agentName: 'Rohit Verma',
          city: 'Pune',
          email: 'rohit.verma@example.com',
          phone: '+91 98765 43216',
          onboardedDate: '2024-02-20',
          commissionCut: 40,
          status: 'active',
          parentSales: 450000,
          childSales: 220000,
          totalSales: 670000,
          totalEarnings: 180000
        },
        {
          agentId: 'S002-P003',
          agentName: 'Kavita Nair',
          city: 'Chennai',
          email: 'kavita.nair@example.com',
          phone: '+91 98765 43217',
          onboardedDate: '2024-03-10',
          commissionCut: 35,
          status: 'active',
          parentSales: 380000,
          childSales: 150000,
          totalSales: 530000,
          totalEarnings: 133000
        }
      ]
    },
    {
      id: 'S003',
      name: 'Amit Patel',
      email: 'amit.patel@serveamigo.com',
      totalAgentsOnboarded: 15,
      activeAgents: 14,
      totalCommissionGiven: 58000,
      agents: [
        {
          agentId: 'S003-P001',
          agentName: 'Suresh Iyer',
          city: 'Chennai',
          email: 'suresh.iyer@example.com',
          phone: '+91 98765 43218',
          onboardedDate: '2024-03-05',
          commissionCut: 40,
          status: 'active',
          parentSales: 600000,
          childSales: 450000,
          totalSales: 1050000,
          totalEarnings: 240000
        },
        {
          agentId: 'S003-P002',
          agentName: 'Meera Joshi',
          city: 'Ahmedabad',
          email: 'meera.joshi@example.com',
          phone: '+91 98765 43219',
          onboardedDate: '2024-03-12',
          commissionCut: 40,
          status: 'active',
          parentSales: 480000,
          childSales: 320000,
          totalSales: 800000,
          totalEarnings: 192000
        }
      ]
    }
  ]

  const filteredEmployees = useMemo(() => {
    return salesEmployees.filter(emp => 
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [searchQuery])

  const selectedEmployeeData = selectedEmployee 
    ? salesEmployees.find(e => e.id === selectedEmployee)
    : null

  // Chart data for commission distribution
  const commissionChartData = {
    labels: salesEmployees.map(e => e.name),
    datasets: [
      {
        label: 'Total Commission Given (₹)',
        data: salesEmployees.map(e => e.totalCommissionGiven),
        backgroundColor: '#0A4DAD',
        borderRadius: 8
      }
    ]
  }

  // Chart data for agents onboarded
  const agentsChartData = {
    labels: salesEmployees.map(e => e.name),
    datasets: [
      {
        label: 'Agents Onboarded',
        data: salesEmployees.map(e => e.totalAgentsOnboarded),
        backgroundColor: '#10B981',
        borderRadius: 8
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Sales Analytics</h2>
        <p className="text-gray-600 mt-1">View sales employee performance and parent agents onboarded</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <HiUserGroup className="w-6 h-6 text-[#0A4DAD]" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Sales Employees</h3>
          <p className="text-3xl font-bold text-gray-900">{salesEmployees.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <HiTrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Agents Onboarded</h3>
          <p className="text-3xl font-bold text-gray-900">
            {salesEmployees.reduce((sum, e) => sum + e.totalAgentsOnboarded, 0)}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <HiCurrencyRupee className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Commission Given</h3>
          <p className="text-3xl font-bold text-gray-900">
            ₹{salesEmployees.reduce((sum, e) => sum + e.totalCommissionGiven, 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Agents Onboarded by Sales Employee</h3>
          <div className="h-64">
            <Bar data={agentsChartData} options={chartOptions} />
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Commission Given by Sales Employee</h3>
          <div className="h-64">
            <Bar data={commissionChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div className="relative">
          <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search sales employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
          />
        </div>
      </div>

      {/* Sales Employees List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sales Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agents Onboarded</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commission Given</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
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
                        <div className="text-sm text-gray-500">{employee.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{employee.totalAgentsOnboarded}</div>
                    <div className="text-sm text-gray-500">Active: {employee.activeAgents}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      ₹{employee.totalCommissionGiven.toLocaleString('en-IN')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewDetails(employee.id)}
                      className="text-[#0A4DAD] hover:text-[#0a5dd4] text-sm font-medium"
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

      {/* Parent Agents Details Modal */}
      {isModalOpen && selectedEmployeeData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Parent Agents Onboarded by {selectedEmployeeData.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">Sales Employee ID: {selectedEmployeeData.id}</p>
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

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Total Parent Agents</p>
              <p className="text-2xl font-bold text-blue-600">{selectedEmployeeData.agents.length}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Total Parent Sales</p>
              <p className="text-2xl font-bold text-green-600">
                ₹{selectedEmployeeData.agents.reduce((sum, a) => sum + (a.parentSales || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Total Child Sales</p>
              <p className="text-2xl font-bold text-purple-600">
                ₹{selectedEmployeeData.agents.reduce((sum, a) => sum + (a.childSales || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Total Combined Sales</p>
              <p className="text-2xl font-bold text-orange-600">
                ₹{selectedEmployeeData.agents.reduce((sum, a) => sum + (a.totalSales || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Parent Agents Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commission Cut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parent Sales</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Child Sales</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Sales</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Earnings</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Onboarded Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {selectedEmployeeData.agents.map((agent) => (
                  <tr key={agent.agentId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{agent.agentName}</div>
                        <div className="text-sm text-gray-500">{agent.agentId}</div>
                        <div className="text-sm text-gray-500">{agent.city}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{agent.email || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{agent.phone || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{agent.commissionCut}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₹{(agent.parentSales || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-gray-500">From own customers</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-purple-600">
                        ₹{(agent.childSales || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-gray-500">From children</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-[#0A4DAD]">
                        ₹{(agent.totalSales || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-gray-500">Combined</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-green-600">
                        ₹{(agent.totalEarnings || 0).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(agent.onboardedDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        agent.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {agent.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
    </div>
  )
}

export default SalesAnalytics

