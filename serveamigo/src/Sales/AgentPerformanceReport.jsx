import { useState, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { HiX, HiFilter } from 'react-icons/hi'
import { Line, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function AgentPerformanceReport({ agent, onClose }) {
  const [unitsFilter, setUnitsFilter] = useState('monthly') // 'monthly' or 'yearly'
  const [unitsTypeFilter, setUnitsTypeFilter] = useState('total') // 'total', 'distributor', 'agent'
  const [revenueFilter, setRevenueFilter] = useState('monthly') // 'monthly' or 'yearly'
  const [salesFilter, setSalesFilter] = useState('total') // 'total', 'agent', 'distributor'
  const [lastUnitFilter, setLastUnitFilter] = useState('monthly') // 'monthly' or 'yearly'

  // Mock data - in production, this would come from an API
  const performanceData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const years = ['2020', '2021', '2022', '2023', '2024']
    
    // Monthly units sold data - Total Units
    const monthlyUnits = [12, 15, 18, 22, 25, 28, 30, 32, 35, 38, 40, 42]
    
    // Yearly units sold data - Total Units
    const yearlyUnits = [150, 180, 220, 280, 320]
    
    // Monthly units sold by distributor
    const monthlyUnitsByDistributor = [8, 10, 12, 15, 17, 19, 20, 21, 23, 25, 27, 28]
    
    // Yearly units sold by distributor
    const yearlyUnitsByDistributor = [100, 120, 150, 190, 220]
    
    // Monthly units sold by agent under distributor
    const monthlyUnitsByAgentUnderDistributor = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 13, 14]
    
    // Yearly units sold by agent under distributor
    const yearlyUnitsByAgentUnderDistributor = [50, 60, 70, 90, 100]
    
    // Monthly revenue data (in thousands) - Total Sales
    const monthlyRevenue = [120, 150, 180, 220, 250, 280, 300, 320, 350, 380, 400, 420]
    
    // Yearly revenue data (in thousands) - Total Sales
    const yearlyRevenue = [1500, 1800, 2200, 2800, 3200]
    
    // Monthly sales from agent (in thousands)
    const monthlySalesFromAgent = [80, 100, 120, 150, 170, 190, 200, 210, 230, 250, 270, 280]
    
    // Yearly sales from agent (in thousands)
    const yearlySalesFromAgent = [1000, 1200, 1500, 1900, 2200]
    
    // Monthly sales from distributor under agent (in thousands)
    const monthlySalesFromDistributor = [40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 130, 140]
    
    // Yearly sales from distributor under agent (in thousands)
    const yearlySalesFromDistributor = [500, 600, 700, 900, 1000]
    
    // Helper function to get date string for X days from today
    const getDateString = (daysFromToday) => {
      const date = new Date()
      date.setDate(date.getDate() + daysFromToday)
      return date.toISOString().split('T')[0]
    }

    // Product names
    const products = ['Amigo Uno', 'Amigo Signature', 'Advanced', 'Family']
    
    // Last units sold data - Monthly
    const lastUnitsMonthly = [
      { productName: 'Amigo Uno', productPrice: 2000, commission: 200, date: getDateString(-2), customerId: 'CUST-101' },
      { productName: 'Amigo Signature', productPrice: 5000, commission: 500, date: getDateString(-5), customerId: 'CUST-102' },
      { productName: 'Advanced', productPrice: 8000, commission: 800, date: getDateString(-8), customerId: 'CUST-103' },
      { productName: 'Family', productPrice: 12000, commission: 1200, date: getDateString(-12), customerId: 'CUST-104' },
      { productName: 'Amigo Uno', productPrice: 2000, commission: 200, date: getDateString(-15), customerId: 'CUST-105' },
      { productName: 'Amigo Signature', productPrice: 5000, commission: 500, date: getDateString(-18), customerId: 'CUST-106' },
      { productName: 'Advanced', productPrice: 8000, commission: 800, date: getDateString(-22), customerId: 'CUST-107' },
      { productName: 'Family', productPrice: 12000, commission: 1200, date: getDateString(-25), customerId: 'CUST-108' }
    ]

    // Last units sold data - Yearly (last 12 months)
    const lastUnitsYearly = [
      { productName: 'Amigo Uno', productPrice: 2000, commission: 200, date: getDateString(-2), customerId: 'CUST-101' },
      { productName: 'Amigo Signature', productPrice: 5000, commission: 500, date: getDateString(-5), customerId: 'CUST-102' },
      { productName: 'Advanced', productPrice: 8000, commission: 800, date: getDateString(-8), customerId: 'CUST-103' },
      { productName: 'Family', productPrice: 12000, commission: 1200, date: getDateString(-12), customerId: 'CUST-104' },
      { productName: 'Amigo Uno', productPrice: 2000, commission: 200, date: getDateString(-15), customerId: 'CUST-105' },
      { productName: 'Amigo Signature', productPrice: 5000, commission: 500, date: getDateString(-18), customerId: 'CUST-106' },
      { productName: 'Advanced', productPrice: 8000, commission: 800, date: getDateString(-22), customerId: 'CUST-107' },
      { productName: 'Family', productPrice: 12000, commission: 1200, date: getDateString(-25), customerId: 'CUST-108' },
      { productName: 'Amigo Uno', productPrice: 2000, commission: 200, date: getDateString(-60), customerId: 'CUST-109' },
      { productName: 'Amigo Signature', productPrice: 5000, commission: 500, date: getDateString(-90), customerId: 'CUST-110' },
      { productName: 'Advanced', productPrice: 8000, commission: 800, date: getDateString(-120), customerId: 'CUST-111' },
      { productName: 'Family', productPrice: 12000, commission: 1200, date: getDateString(-150), customerId: 'CUST-112' },
      { productName: 'Amigo Uno', productPrice: 2000, commission: 200, date: getDateString(-180), customerId: 'CUST-113' },
      { productName: 'Amigo Signature', productPrice: 5000, commission: 500, date: getDateString(-210), customerId: 'CUST-114' },
      { productName: 'Advanced', productPrice: 8000, commission: 800, date: getDateString(-240), customerId: 'CUST-115' }
    ]

    return {
      months,
      years,
      monthlyUnits,
      yearlyUnits,
      monthlyUnitsByDistributor,
      yearlyUnitsByDistributor,
      monthlyUnitsByAgentUnderDistributor,
      yearlyUnitsByAgentUnderDistributor,
      monthlyRevenue,
      yearlyRevenue,
      monthlySalesFromAgent,
      yearlySalesFromAgent,
      monthlySalesFromDistributor,
      yearlySalesFromDistributor,
      lastUnitsMonthly,
      lastUnitsYearly,
      totalUnitsMonthly: monthlyUnits.reduce((a, b) => a + b, 0),
      totalUnitsYearly: yearlyUnits.reduce((a, b) => a + b, 0),
      totalUnitsByDistributorMonthly: monthlyUnitsByDistributor.reduce((a, b) => a + b, 0),
      totalUnitsByDistributorYearly: yearlyUnitsByDistributor.reduce((a, b) => a + b, 0),
      totalUnitsByAgentUnderDistributorMonthly: monthlyUnitsByAgentUnderDistributor.reduce((a, b) => a + b, 0),
      totalUnitsByAgentUnderDistributorYearly: yearlyUnitsByAgentUnderDistributor.reduce((a, b) => a + b, 0),
      totalRevenueMonthly: monthlyRevenue.reduce((a, b) => a + b, 0),
      totalRevenueYearly: yearlyRevenue.reduce((a, b) => a + b, 0),
      totalSalesFromAgentMonthly: monthlySalesFromAgent.reduce((a, b) => a + b, 0),
      totalSalesFromAgentYearly: yearlySalesFromAgent.reduce((a, b) => a + b, 0),
      totalSalesFromDistributorMonthly: monthlySalesFromDistributor.reduce((a, b) => a + b, 0),
      totalSalesFromDistributorYearly: yearlySalesFromDistributor.reduce((a, b) => a + b, 0)
    }
  }, [])

  // Units sold chart data
  const unitsChartData = useMemo(() => {
    let data, label
    const isMonthly = unitsFilter === 'monthly'
    
    if (unitsTypeFilter === 'total') {
      data = isMonthly ? performanceData.monthlyUnits : performanceData.yearlyUnits
      label = 'Total Units Sold'
    } else if (unitsTypeFilter === 'distributor') {
      data = isMonthly ? performanceData.monthlyUnitsByDistributor : performanceData.yearlyUnitsByDistributor
      label = 'Units Sold by Distributor'
    } else { // agent
      data = isMonthly ? performanceData.monthlyUnitsByAgentUnderDistributor : performanceData.yearlyUnitsByAgentUnderDistributor
      label = 'Units Sold by Agent under Distributor'
    }
    
    return {
      labels: isMonthly ? performanceData.months : performanceData.years,
      datasets: [
        {
          label: label,
          data: data,
          borderColor: '#0A4DAD',
          backgroundColor: 'rgba(10, 77, 173, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#0A4DAD',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5
        }
      ]
    }
  }, [unitsFilter, unitsTypeFilter, performanceData])

  // Revenue chart data
  const revenueChartData = useMemo(() => {
    let data, label
    const isMonthly = revenueFilter === 'monthly'
    
    if (salesFilter === 'total') {
      data = isMonthly ? performanceData.monthlyRevenue : performanceData.yearlyRevenue
      label = 'Total Sales (₹)'
    } else if (salesFilter === 'agent') {
      data = isMonthly ? performanceData.monthlySalesFromAgent : performanceData.yearlySalesFromAgent
      label = 'Sales from Agent (₹)'
    } else { // distributor
      data = isMonthly ? performanceData.monthlySalesFromDistributor : performanceData.yearlySalesFromDistributor
      label = 'Sales from Distributor under Agent (₹)'
    }
    
    return {
      labels: isMonthly ? performanceData.months : performanceData.years,
      datasets: [
        {
          label: label,
          data: data,
          backgroundColor: '#F6C336',
          borderColor: '#F6C336',
          borderWidth: 2,
          borderRadius: 8
        }
      ]
    }
  }, [revenueFilter, salesFilter, performanceData])

  const unitsChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#6B7280',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#374151',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#6B7280'
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        }
      },
      y: {
        ticks: {
          color: '#6B7280'
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        }
      }
    }
  }

  const revenueChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#6B7280',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#374151',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            return `₹${context.parsed.y.toLocaleString('en-IN')}K`
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#6B7280'
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        }
      },
      y: {
        ticks: {
          color: '#6B7280',
          callback: function(value) {
            return `₹${value}K`
          }
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        }
      }
    }
  }

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  return createPortal(
    <div className="fixed inset-0 z-9999 overflow-y-auto" style={{ zIndex: 9999 }}>
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75"
          onClick={onClose}
          style={{ zIndex: 9998 }}
        ></div>

        {/* Modal panel */}
        <div 
          className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-6xl w-full border border-gray-200"
          style={{ zIndex: 9999 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="bg-gray-100 px-6 py-4 flex items-center justify-between border-b border-gray-300">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{agent.name}</h3>
              <p className="text-sm text-gray-600 mt-1">ID: {agent.id} - Performance Report</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              <HiX className="w-6 h-6" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="px-6 py-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            <div className="space-y-8">
              {/* Total Units Sold Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-semibold text-[#F6C336]">Total Units Sold</h4>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setUnitsFilter('monthly')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        unitsFilter === 'monthly'
                          ? 'bg-[#0A4DAD] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      onClick={() => setUnitsFilter('yearly')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        unitsFilter === 'yearly'
                          ? 'bg-[#0A4DAD] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Yearly
                    </button>
                  </div>
                </div>
                {/* Units Type Filter Dropdown */}
                <div className="mb-4">
                  <label htmlFor="unitsTypeFilter" className="block text-sm font-medium text-gray-700 mb-2">
                    Units Filter
                  </label>
                  <div className="relative inline-block w-full md:w-auto">
                    <HiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5 pointer-events-none" />
                    <select
                      id="unitsTypeFilter"
                      value={unitsTypeFilter}
                      onChange={(e) => setUnitsTypeFilter(e.target.value)}
                      className="w-full pl-10 pr-8 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent appearance-none cursor-pointer"
                    >
                      <option value="total">Total Units Sold</option>
                      <option value="distributor">Units Sold by Distributor</option>
                      <option value="agent">Units Sold by Agent under Distributor</option>
                    </select>
                  </div>
                </div>
                <div className="bg-gray-100 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        {unitsTypeFilter === 'total' ? 'Total Units Sold' : 
                         unitsTypeFilter === 'distributor' ? 'Units Sold by Distributor' : 
                         'Units Sold by Agent under Distributor'}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {(() => {
                          const isMonthly = unitsFilter === 'monthly'
                          let total
                          if (unitsTypeFilter === 'total') {
                            total = isMonthly ? performanceData.totalUnitsMonthly : performanceData.totalUnitsYearly
                          } else if (unitsTypeFilter === 'distributor') {
                            total = isMonthly ? performanceData.totalUnitsByDistributorMonthly : performanceData.totalUnitsByDistributorYearly
                          } else {
                            total = isMonthly ? performanceData.totalUnitsByAgentUnderDistributorMonthly : performanceData.totalUnitsByAgentUnderDistributorYearly
                          }
                          return total
                        })()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average per {unitsFilter === 'monthly' ? 'Month' : 'Year'}</p>
                      <p className="text-2xl font-bold text-[#F6C336]">
                        {(() => {
                          const isMonthly = unitsFilter === 'monthly'
                          let total, divisor
                          if (unitsTypeFilter === 'total') {
                            total = isMonthly ? performanceData.totalUnitsMonthly : performanceData.totalUnitsYearly
                            divisor = isMonthly ? 12 : 5
                          } else if (unitsTypeFilter === 'distributor') {
                            total = isMonthly ? performanceData.totalUnitsByDistributorMonthly : performanceData.totalUnitsByDistributorYearly
                            divisor = isMonthly ? 12 : 5
                          } else {
                            total = isMonthly ? performanceData.totalUnitsByAgentUnderDistributorMonthly : performanceData.totalUnitsByAgentUnderDistributorYearly
                            divisor = isMonthly ? 12 : 5
                          }
                          return Math.round(total / divisor)
                        })()}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="h-64">
                    <Line data={unitsChartData} options={unitsChartOptions} />
                  </div>
                </div>
              </div>

              {/* Sales generated on Sold Units Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-semibold text-[#F6C336]">Sales generated on Sold Units</h4>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setRevenueFilter('monthly')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        revenueFilter === 'monthly'
                          ? 'bg-[#0A4DAD] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      onClick={() => setRevenueFilter('yearly')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        revenueFilter === 'yearly'
                          ? 'bg-[#0A4DAD] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Yearly
                    </button>
                  </div>
                </div>
                {/* Sales Filter Dropdown */}
                <div className="mb-4">
                  <label htmlFor="salesFilter" className="block text-sm font-medium text-gray-700 mb-2">
                    Sales Filter
                  </label>
                  <div className="relative inline-block w-full md:w-auto">
                    <HiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5 pointer-events-none" />
                    <select
                      id="salesFilter"
                      value={salesFilter}
                      onChange={(e) => setSalesFilter(e.target.value)}
                      className="w-full pl-10 pr-8 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent appearance-none cursor-pointer"
                    >
                      <option value="total">Total Sales</option>
                      <option value="agent">Sales from Distributor</option>
                      <option value="distributor">Sales from Agent under Distributor</option>
                    </select>
                  </div>
                </div>
                <div className="bg-gray-100 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        {salesFilter === 'total' ? 'Total Sales' : 
                         salesFilter === 'agent' ? 'Sales from Agent' : 
                         'Sales from Distributor under Agent'}
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        ₹{(() => {
                          const isMonthly = revenueFilter === 'monthly'
                          let total
                          if (salesFilter === 'total') {
                            total = isMonthly ? performanceData.totalRevenueMonthly : performanceData.totalRevenueYearly
                          } else if (salesFilter === 'agent') {
                            total = isMonthly ? performanceData.totalSalesFromAgentMonthly : performanceData.totalSalesFromAgentYearly
                          } else {
                            total = isMonthly ? performanceData.totalSalesFromDistributorMonthly : performanceData.totalSalesFromDistributorYearly
                          }
                          return total.toLocaleString('en-IN')
                        })()}K
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average per {revenueFilter === 'monthly' ? 'Month' : 'Year'}</p>
                      <p className="text-2xl font-bold text-[#F6C336]">
                        ₹{(() => {
                          const isMonthly = revenueFilter === 'monthly'
                          let total, divisor
                          if (salesFilter === 'total') {
                            total = isMonthly ? performanceData.totalRevenueMonthly : performanceData.totalRevenueYearly
                            divisor = isMonthly ? 12 : 5
                          } else if (salesFilter === 'agent') {
                            total = isMonthly ? performanceData.totalSalesFromAgentMonthly : performanceData.totalSalesFromAgentYearly
                            divisor = isMonthly ? 12 : 5
                          } else {
                            total = isMonthly ? performanceData.totalSalesFromDistributorMonthly : performanceData.totalSalesFromDistributorYearly
                            divisor = isMonthly ? 12 : 5
                          }
                          return Math.round(total / divisor).toLocaleString('en-IN')
                        })()}K
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="h-64">
                    <Bar data={revenueChartData} options={revenueChartOptions} />
                  </div>
                </div>
              </div>

              {/* Last Unit Sold Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-semibold text-[#F6C336]">Recent Unit Sold Details</h4>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setLastUnitFilter('monthly')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        lastUnitFilter === 'monthly'
                          ? 'bg-[#0A4DAD] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      onClick={() => setLastUnitFilter('yearly')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        lastUnitFilter === 'yearly'
                          ? 'bg-[#0A4DAD] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Yearly
                    </button>
                  </div>
                </div>
                <div className="bg-gray-100 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Product Name</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-700 uppercase">Product Price</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-700 uppercase">Commission</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Customer ID</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {(lastUnitFilter === 'monthly' ? performanceData.lastUnitsMonthly : performanceData.lastUnitsYearly)
                          .sort((a, b) => new Date(b.date) - new Date(a.date))
                          .map((unit, index) => {
                            const date = new Date(unit.date)
                            const formattedDate = date.toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })
                            return (
                              <tr key={index} className="hover:bg-gray-200/50">
                                <td className="px-4 py-3 text-sm text-gray-900">{unit.productName}</td>
                                <td className="px-4 py-3 text-sm text-gray-700 text-right">₹{unit.productPrice.toLocaleString('en-IN')}</td>
                                <td className="px-4 py-3 text-sm text-[#F6C336] text-right font-semibold">₹{unit.commission.toLocaleString('en-IN')}</td>
                                <td className="px-4 py-3 text-sm text-gray-700">{formattedDate}</td>
                                <td className="px-4 py-3 text-sm text-gray-700">{unit.customerId}</td>
                              </tr>
                            )
                          })}
                      </tbody>
                    </table>
                  </div>
                  {((lastUnitFilter === 'monthly' ? performanceData.lastUnitsMonthly : performanceData.lastUnitsYearly).length === 0) && (
                    <div className="px-6 py-12 text-center">
                      <p className="text-gray-600">No units sold in the selected period</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default AgentPerformanceReport

