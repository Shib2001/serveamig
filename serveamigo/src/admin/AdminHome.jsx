import { useState, useMemo } from 'react'
import { HiUsers, HiUserGroup, HiShoppingCart, HiTrendingUp, HiShieldCheck, HiDocumentText } from 'react-icons/hi'

function AdminHome() {
  const [dateFilter, setDateFilter] = useState('all') // 'all', 'mtd', 'ytd', 'custom'
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [policyCategoryFilter, setPolicyCategoryFilter] = useState('all') // 'all', 'health', 'life', 'general', 'motor'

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

  // Dummy data for policies
  const allPolicies = [
    { category: 'health', uploadDate: '2024-01-15', premiumAmount: 25000 },
    { category: 'life', uploadDate: '2024-01-20', premiumAmount: 50000 },
    { category: 'motor', uploadDate: '2024-02-10', premiumAmount: 15000 },
    { category: 'health', uploadDate: '2024-02-15', premiumAmount: 30000 },
    { category: 'general', uploadDate: '2024-03-01', premiumAmount: 10000 },
    { category: 'life', uploadDate: '2024-03-10', premiumAmount: 40000 },
    { category: 'motor', uploadDate: '2024-03-20', premiumAmount: 18000 },
    { category: 'health', uploadDate: '2024-04-05', premiumAmount: 28000 },
    { category: 'life', uploadDate: '2024-04-12', premiumAmount: 45000 },
    { category: 'general', uploadDate: '2024-04-20', premiumAmount: 12000 },
    { category: 'motor', uploadDate: '2024-05-01', premiumAmount: 16000 },
    { category: 'health', uploadDate: '2024-05-10', premiumAmount: 32000 },
    { category: 'life', uploadDate: '2024-05-15', premiumAmount: 55000 },
    { category: 'general', uploadDate: '2024-05-20', premiumAmount: 11000 },
    { category: 'motor', uploadDate: '2024-06-01', premiumAmount: 17000 }
  ]

  // Filter policies based on date and category
  const filteredPolicies = useMemo(() => {
    const dateRange = getEffectiveDateRange()
    
    return allPolicies.filter(policy => {
      // Filter by category
      const matchesCategory = policyCategoryFilter === 'all' || policy.category === policyCategoryFilter
      
      // Filter by date
      if (dateFilter === 'all') {
        return matchesCategory
      }
      
      const policyDate = new Date(policy.uploadDate)
      const fromDate = dateRange.from ? new Date(dateRange.from) : null
      const toDate = dateRange.to ? new Date(dateRange.to) : null
      
      if (fromDate && toDate) {
        toDate.setHours(23, 59, 59, 999)
        return matchesCategory && policyDate >= fromDate && policyDate <= toDate
      } else if (fromDate) {
        return matchesCategory && policyDate >= fromDate
      } else if (toDate) {
        toDate.setHours(23, 59, 59, 999)
        return matchesCategory && policyDate <= toDate
      }
      
      return matchesCategory
    })
  }, [dateFilter, dateFrom, dateTo, policyCategoryFilter])

  // Dummy data for overview
  const stats = {
    totalEmployees: 15,
    salesEmployees: 8,
    qcEmployees: 6,
    totalDistributors: 42,
    activeDistributors: 38,
    totalCustomers: 1250,
    activeCustomers: 1180,
    totalRevenue: 2450000,
    monthlyRevenue: 185000,
    totalPolicies: filteredPolicies.length,
    totalPremium: filteredPolicies.reduce((sum, p) => sum + p.premiumAmount, 0)
  }

  const recentActivities = [
    { type: 'employee', action: 'New sales employee registered', name: 'John Doe', time: '2 hours ago' },
    { type: 'distributor', action: 'New distributor onboarded', name: 'Rajesh Kumar (S001-P001)', time: '5 hours ago' },
    { type: 'customer', action: 'New customer added', name: 'Priya Sharma (S001-P001-CUST001)', time: '1 day ago' },
    { type: 'qc', action: 'Document verified', name: 'Amit Patel - Aadhar verified', time: '2 days ago' },
    { type: 'sales', action: 'Commission updated', name: 'S001-P002 commission changed to 10%', time: '3 days ago' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
        <p className="text-gray-600 mt-1">Welcome back! Here's your system overview</p>
      </div>

      {/* Date Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Employees Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <HiUsers className="w-6 h-6 text-[#0A4DAD]" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Employees</h3>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalEmployees}</p>
          <div className="flex gap-4 text-xs text-gray-500">
            <span>Sales: {stats.salesEmployees}</span>
            <span>QC: {stats.qcEmployees}</span>
          </div>
        </div>

        {/* Distributors Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <HiUserGroup className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Distributors</h3>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalDistributors}</p>
          <p className="text-xs text-gray-500">Active: {stats.activeDistributors}</p>
        </div>

        {/* Customers Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <HiShoppingCart className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Customers</h3>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalCustomers}</p>
          <p className="text-xs text-gray-500">Active: {stats.activeCustomers}</p>
        </div>

        {/* Revenue Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <HiTrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Revenue</h3>
          <p className="text-3xl font-bold text-gray-900 mb-2">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-500">This Month: ₹{stats.monthlyRevenue.toLocaleString('en-IN')}</p>
        </div>

        {/* QC Verifications Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-indigo-100 rounded-lg">
              <HiShieldCheck className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">QC Verifications</h3>
          <p className="text-3xl font-bold text-gray-900 mb-2">1,245</p>
          <p className="text-xs text-gray-500">Pending: 23</p>
        </div>

        {/* Total Policies Uploaded Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-100 rounded-lg">
              <HiDocumentText className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Policies Uploaded</h3>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats.totalPolicies}</p>
          <div className="mt-3">
            <select
              value={policyCategoryFilter}
              onChange={(e) => setPolicyCategoryFilter(e.target.value)}
              className="w-full px-2 py-1 text-xs bg-gray-50 border border-gray-300 rounded text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="health">Health</option>
              <option value="life">Life</option>
              <option value="general">General</option>
              <option value="motor">Motor</option>
            </select>
          </div>
        </div>

        {/* Premium of Policies Uploaded Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 rounded-lg">
              <HiTrendingUp className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Premium of Policies Uploaded</h3>
          <p className="text-3xl font-bold text-gray-900 mb-2">₹{stats.totalPremium.toLocaleString('en-IN')}</p>
          <div className="mt-3">
            <select
              value={policyCategoryFilter}
              onChange={(e) => setPolicyCategoryFilter(e.target.value)}
              className="w-full px-2 py-1 text-xs bg-gray-50 border border-gray-300 rounded text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="health">Health</option>
              <option value="life">Life</option>
              <option value="general">General</option>
              <option value="motor">Motor</option>
            </select>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Recent Activities</h3>
        <div className="space-y-3">
          {recentActivities.map((activity, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className={`w-2 h-2 rounded-full mt-2 ${
                activity.type === 'employee' ? 'bg-blue-500' :
                activity.type === 'distributor' ? 'bg-green-500' :
                activity.type === 'customer' ? 'bg-yellow-500' :
                activity.type === 'qc' ? 'bg-indigo-500' :
                'bg-purple-500'
              }`}></div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">{activity.action}</p>
                <p className="text-xs text-gray-500">{activity.name}</p>
              </div>
              <p className="text-xs text-gray-400">{activity.time}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AdminHome

