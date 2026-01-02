import { useState, useMemo } from 'react'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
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
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function SalesHome() {
  // Date filter state for cards only
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  
  // Filter states for charts (keep MTD/YTD)
  const [agentsOnboardedFilter, setAgentsOnboardedFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [agentsActiveFilter, setAgentsActiveFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [productsSoldFilter, setProductsSoldFilter] = useState('all') // 'all', 'uno', 'signature', 'advanced', 'smart'
  const [productsSoldPeriodFilter, setProductsSoldPeriodFilter] = useState('mtd') // 'mtd' or 'ytd' for products sold
  const [businessGeneratedFilter, setBusinessGeneratedFilter] = useState('thisMonth') // 'thisMonth' or 'thisYear'

  // Helper function to get date string for X days from today
  const getDateString = (daysFromToday) => {
    const date = new Date()
    date.setDate(date.getDate() + daysFromToday)
    return date.toISOString().split('T')[0]
  }

  // Mock data - in production, this would come from an API
  const performanceData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    
    // Parent agents onboarded data
    const parentAgentsOnboarded = [5, 8, 12, 15, 18, 22, 25, 28, 32, 35, 38, 42]
    
    // Calculate cumulative
    const cumulative = parentAgentsOnboarded.reduce((acc, val, idx) => {
      acc.push((acc[idx - 1] || 0) + val)
      return acc
    }, [])

    // Growth ratio calculation (month-over-month)
    const growthRatio = parentAgentsOnboarded.map((val, idx) => {
      if (idx === 0) return 0
      const prev = parentAgentsOnboarded[idx - 1]
      return ((val - prev) / prev * 100).toFixed(1)
    })

    // Agents with sales data (to determine active status)
    const agents = [
      { id: 'S001-P001', onboardedDate: getDateString(-365), unitsSoldMTD: 5, unitsSoldYTD: 45 },
      { id: 'S001-P002', onboardedDate: getDateString(-300), unitsSoldMTD: 3, unitsSoldYTD: 38 },
      { id: 'S001-P003', onboardedDate: getDateString(-240), unitsSoldMTD: 8, unitsSoldYTD: 52 },
      { id: 'S001-P004', onboardedDate: getDateString(-180), unitsSoldMTD: 0, unitsSoldYTD: 25 },
      { id: 'S001-P005', onboardedDate: getDateString(-120), unitsSoldMTD: 2, unitsSoldYTD: 18 },
      { id: 'S001-P006', onboardedDate: getDateString(-90), unitsSoldMTD: 6, unitsSoldYTD: 32 },
      { id: 'S001-P007', onboardedDate: getDateString(-60), unitsSoldMTD: 4, unitsSoldYTD: 15 },
      { id: 'S001-P008', onboardedDate: getDateString(-30), unitsSoldMTD: 1, unitsSoldYTD: 8 },
      { id: 'S001-P009', onboardedDate: getDateString(-15), unitsSoldMTD: 0, unitsSoldYTD: 2 },
      { id: 'S001-P010', onboardedDate: getDateString(-10), unitsSoldMTD: 0, unitsSoldYTD: 0 }
    ]

    // Products sold data with dates
    const productsSoldRecords = [
      { product: 'uno', date: getDateString(-2), price: 2000 },
      { product: 'signature', date: getDateString(-5), price: 5000 },
      { product: 'advanced', date: getDateString(-8), price: 8000 },
      { product: 'smart', date: getDateString(-12), price: 10000 },
      { product: 'uno', date: getDateString(-15), price: 2000 },
      { product: 'signature', date: getDateString(-18), price: 5000 },
      { product: 'advanced', date: getDateString(-22), price: 8000 },
      { product: 'uno', date: getDateString(-25), price: 2000 },
      { product: 'signature', date: getDateString(-30), price: 5000 },
      { product: 'advanced', date: getDateString(-35), price: 8000 },
      { product: 'smart', date: getDateString(-40), price: 10000 },
      { product: 'uno', date: getDateString(-45), price: 2000 },
      { product: 'signature', date: getDateString(-50), price: 5000 },
      { product: 'advanced', date: getDateString(-55), price: 8000 },
      { product: 'uno', date: getDateString(-60), price: 2000 },
      { product: 'signature', date: getDateString(-65), price: 5000 },
      { product: 'smart', date: getDateString(-70), price: 10000 },
      { product: 'uno', date: getDateString(-75), price: 2000 },
      { product: 'signature', date: getDateString(-80), price: 5000 },
      { product: 'advanced', date: getDateString(-85), price: 8000 },
      { product: 'uno', date: getDateString(-90), price: 2000 },
      { product: 'signature', date: getDateString(-95), price: 5000 },
      { product: 'advanced', date: getDateString(-100), price: 8000 },
      { product: 'smart', date: getDateString(-105), price: 10000 },
      { product: 'uno', date: getDateString(-110), price: 2000 },
      { product: 'signature', date: getDateString(-115), price: 5000 },
      { product: 'advanced', date: getDateString(-120), price: 8000 },
      { product: 'uno', date: getDateString(-125), price: 2000 },
      { product: 'signature', date: getDateString(-130), price: 5000 }
    ]

    // Products sold data (for charts - keep MTD/YTD)
    const productsSoldData = {
      all: { mtd: 29, ytd: 228 },
      uno: { mtd: 8, ytd: 65 },
      signature: { mtd: 12, ytd: 95 },
      advanced: { mtd: 6, ytd: 48 },
      smart: { mtd: 3, ytd: 20 }
    }

    // Business generated data (in thousands)
    // For cards, we'll calculate from productsSoldRecords
    const businessGenerated = {
      thisMonth: 145, // ₹145K
      thisYear: 1820 // ₹1820K
    }

    // Calculate MTD and YTD agents onboarded
    const agentsOnboardedMTD = parentAgentsOnboarded[currentMonth] || 0
    const agentsOnboardedYTD = cumulative[currentMonth] || 0

    // Calculate active agents (must have sold at least 1 unit)
    const activeAgentsMTD = agents.filter(a => a.unitsSoldMTD > 0).length
    const activeAgentsYTD = agents.filter(a => a.unitsSoldYTD > 0).length

    return {
      months,
      parentAgentsOnboarded,
      cumulative,
      growthRatio,
      agents,
      productsSoldRecords,
      productsSoldData,
      businessGenerated,
      agentsOnboardedMTD,
      agentsOnboardedYTD,
      activeAgentsMTD,
      activeAgentsYTD,
      totalOnboarded: cumulative[cumulative.length - 1] || 0,
      thisMonth: parentAgentsOnboarded[parentAgentsOnboarded.length - 1] || 0,
      averageGrowth: (growthRatio.reduce((a, b) => parseFloat(a) + parseFloat(b), 0) / growthRatio.length).toFixed(1)
    }
  }, [])

  // Helper function to check if a date falls within the filter range
  const isDateInRange = (dateString) => {
    if (!dateFrom && !dateTo) return true
    
    const date = new Date(dateString)
    date.setHours(0, 0, 0, 0)
    
    if (dateFrom && dateTo) {
      const fromDate = new Date(dateFrom)
      fromDate.setHours(0, 0, 0, 0)
      const toDate = new Date(dateTo)
      toDate.setHours(23, 59, 59, 999)
      return date >= fromDate && date <= toDate
    } else if (dateFrom) {
      const fromDate = new Date(dateFrom)
      fromDate.setHours(0, 0, 0, 0)
      return date >= fromDate
    } else if (dateTo) {
      const toDate = new Date(dateTo)
      toDate.setHours(23, 59, 59, 999)
      return date <= toDate
    }
    return true
  }

  // Calculate filtered values for cards based on date range
  const filteredValues = useMemo(() => {
    // Filter agents based on onboardedDate
    const filteredAgents = performanceData.agents.filter(a => isDateInRange(a.onboardedDate))
    
    // Calculate agents onboarded in date range
    const agentsOnboarded = filteredAgents.length

    // Calculate active agents in date range (must have sold at least 1 unit MTD)
    const agentsActive = filteredAgents.filter(a => a.unitsSoldMTD > 0).length

    // Filter products sold based on date range
    const filteredProducts = performanceData.productsSoldRecords.filter(p => isDateInRange(p.date))
    
    // Calculate products sold by filter
    let productsSold = 0
    let productsForRevenue = filteredProducts
    if (productsSoldFilter === 'all') {
      productsSold = filteredProducts.length
    } else {
      productsSold = filteredProducts.filter(p => p.product === productsSoldFilter).length
      // Filter products for revenue calculation based on selected plan
      productsForRevenue = filteredProducts.filter(p => p.product === productsSoldFilter)
    }

    // Calculate business generated from filtered products (in thousands) - respect plan filter
    const businessGenerated = productsForRevenue.reduce((sum, p) => sum + (p.price / 1000), 0)

    return {
      agentsOnboarded,
      agentsActive,
      productsSold,
      businessGenerated
    }
  }, [dateFrom, dateTo, productsSoldFilter, performanceData])

  // Line chart for cumulative parent agents onboarded (filtered by MTD/YTD)
  const cumulativeChartData = useMemo(() => {
    const monthsToShow = agentsOnboardedFilter === 'mtd' 
      ? performanceData.months.slice(0, new Date().getMonth() + 1)
      : performanceData.months
    
    const dataToShow = agentsOnboardedFilter === 'mtd'
      ? performanceData.cumulative.slice(0, new Date().getMonth() + 1)
      : performanceData.cumulative

    return {
      labels: monthsToShow,
      datasets: [
        {
          label: agentsOnboardedFilter === 'mtd' ? 'Cumulative Parent Agents Onboarded (MTD)' : 'Cumulative Parent Agents Onboarded (YTD)',
          data: dataToShow,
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
  }, [agentsOnboardedFilter, performanceData])

  // Bar chart for monthly parent agents onboarded (filtered by MTD/YTD)
  const monthlyChartData = useMemo(() => {
    const monthsToShow = agentsOnboardedFilter === 'mtd'
      ? performanceData.months.slice(0, new Date().getMonth() + 1)
      : performanceData.months
    
    const dataToShow = agentsOnboardedFilter === 'mtd'
      ? performanceData.parentAgentsOnboarded.slice(0, new Date().getMonth() + 1)
      : performanceData.parentAgentsOnboarded

    return {
      labels: monthsToShow,
      datasets: [
        {
          label: agentsOnboardedFilter === 'mtd' ? 'Parent Agents Onboarded (MTD)' : 'Parent Agents Onboarded (YTD)',
          data: dataToShow,
          backgroundColor: '#F6C336',
          borderColor: '#F6C336',
          borderWidth: 2,
          borderRadius: 8
        }
      ]
    }
  }, [agentsOnboardedFilter, performanceData])

  // Products sold chart (filtered by product type)
  const productsSoldChartData = useMemo(() => {
    const productLabels = productsSoldFilter === 'all' 
      ? ['Amigo Uno', 'Amigo Signature', 'Advanced', 'smart']
      : [productsSoldFilter === 'uno' ? 'Amigo Uno' : productsSoldFilter === 'signature' ? 'Amigo Signature' : productsSoldFilter === 'advanced' ? 'Advanced' : 'smart']
    
    const productData = productsSoldFilter === 'all'
      ? [
          productsSoldPeriodFilter === 'mtd' ? performanceData.productsSoldData.uno.mtd : performanceData.productsSoldData.uno.ytd,
          productsSoldPeriodFilter === 'mtd' ? performanceData.productsSoldData.signature.mtd : performanceData.productsSoldData.signature.ytd,
          productsSoldPeriodFilter === 'mtd' ? performanceData.productsSoldData.advanced.mtd : performanceData.productsSoldData.advanced.ytd,
          productsSoldPeriodFilter === 'mtd' ? performanceData.productsSoldData.smart.mtd : performanceData.productsSoldData.smart.ytd
        ]
      : [productsSoldPeriodFilter === 'mtd' ? performanceData.productsSoldData[productsSoldFilter].mtd : performanceData.productsSoldData[productsSoldFilter].ytd]

    return {
      labels: productLabels,
      datasets: [
        {
          label: 'Products Sold',
          data: productData,
          backgroundColor: ['#0A4DAD', '#F6C336', '#10B981', '#8B5CF6'],
          borderColor: ['#0A4DAD', '#F6C336', '#10B981', '#8B5CF6'],
          borderWidth: 2
        }
      ]
    }
  }, [productsSoldFilter, productsSoldPeriodFilter, performanceData])

  // Business generated chart (filtered by month/year)
  const businessGeneratedChartData = useMemo(() => {
    const months = performanceData.months
    const monthlyRevenue = [120, 150, 180, 220, 250, 280, 300, 320, 350, 380, 400, 420]
    
    if (businessGeneratedFilter === 'thisMonth') {
      const currentMonth = new Date().getMonth()
      return {
        labels: months.slice(0, currentMonth + 1),
        datasets: [
          {
            label: 'Business Generated (This Month)',
            data: monthlyRevenue.slice(0, currentMonth + 1),
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#10B981',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 5
          }
        ]
      }
    } else {
      const years = ['2020', '2021', '2022', '2023', '2024']
      const yearlyRevenue = [1500, 1800, 2200, 2800, 3200]
      return {
        labels: years,
        datasets: [
          {
            label: 'Business Generated (This Year)',
            data: yearlyRevenue,
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#10B981',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 5
          }
        ]
      }
    }
  }, [businessGeneratedFilter, performanceData])

  // Doughnut chart for active/inactive agents (filtered by MTD/YTD)
  const statusChartData = useMemo(() => {
    const active = agentsActiveFilter === 'mtd' ? performanceData.activeAgentsMTD : performanceData.activeAgentsYTD
    const total = agentsActiveFilter === 'mtd' ? performanceData.agentsOnboardedMTD : performanceData.agentsOnboardedYTD
    const inactive = total - active

    return {
      labels: ['Active Parents', 'Inactive Parents'],
      datasets: [
        {
          data: [active, inactive],
          backgroundColor: ['#10B981', '#6B7280'],
          borderColor: ['#10B981', '#6B7280'],
          borderWidth: 2
        }
      ]
    }
  }, [agentsActiveFilter, performanceData])

  const chartOptions = {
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

  const businessChartOptions = {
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

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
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
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Employee Dashboard</h2>
        <p className="text-gray-600 mt-1">Track your sales performance and parent agent onboarding metrics</p>
      </div>

      {/* Date Filter for Cards */}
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
        {/* Total Agents Onboarded */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Agents Onboarded</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">{filteredValues.agentsOnboarded}</p>
          <p className="text-xs text-gray-500 mt-1">Agents onboarded in selected date range</p>
        </div>

        {/* Total Agents Active */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Agents Active</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">{filteredValues.agentsActive}</p>
          <p className="text-xs text-gray-500 mt-1">Active agents (sold ≥1 unit) in selected date range</p>
        </div>

        {/* Total Products Sold */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Products Sold</h3>
            <div>
              <select
                value={productsSoldFilter}
                onChange={(e) => setProductsSoldFilter(e.target.value)}
                className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
              >
                <option value="all">All Products</option>
                <option value="uno">UNO</option>
                <option value="signature">Signature</option>
                <option value="advanced">Advanced</option>
                <option value="smart">smart</option>
              </select>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{filteredValues.productsSold}</p>
          <p className="text-xs text-gray-500 mt-1">
            {productsSoldFilter === 'all' ? 'All products' : productsSoldFilter.charAt(0).toUpperCase() + productsSoldFilter.slice(1)} in selected date range
          </p>
        </div>

        {/* Total Business Generated */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Sales Generated</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">₹{filteredValues.businessGenerated.toFixed(1)}K</p>
          <p className="text-xs text-gray-500 mt-1">
            {productsSoldFilter === 'all' 
              ? 'Business generated in selected date range' 
              : `${productsSoldFilter.charAt(0).toUpperCase() + productsSoldFilter.slice(1)} revenue in selected date range`}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cumulative Parent Agents Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Cumulative Parent Agents Onboarded</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setAgentsOnboardedFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  agentsOnboardedFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-gray-900'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setAgentsOnboardedFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  agentsOnboardedFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-gray-900'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <div className="h-64">
            <Line data={cumulativeChartData} options={chartOptions} />
          </div>
        </div>

        {/* Monthly Parent Agents Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Parent Agents Onboarded</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setAgentsOnboardedFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  agentsOnboardedFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-gray-900'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setAgentsOnboardedFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  agentsOnboardedFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-gray-900'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <div className="h-64">
            <Bar data={monthlyChartData} options={chartOptions} />
          </div>
        </div>

        {/* Products Sold Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Products Sold</h3>
            <div className="flex items-center space-x-2">
              <select
                value={productsSoldFilter}
                onChange={(e) => setProductsSoldFilter(e.target.value)}
                className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
              >
                <option value="all">All</option>
                <option value="uno">UNO</option>
                <option value="signature">Signature</option>
                <option value="advanced">Advanced</option>
                <option value="smart">smart</option>
              </select>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setProductsSoldPeriodFilter('mtd')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    productsSoldPeriodFilter === 'mtd'
                      ? 'bg-[#0A4DAD] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  MTD
                </button>
                <button
                  onClick={() => setProductsSoldPeriodFilter('ytd')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    productsSoldPeriodFilter === 'ytd'
                      ? 'bg-[#0A4DAD] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  YTD
                </button>
              </div>
            </div>
          </div>
          <div className="h-64">
            <Bar data={productsSoldChartData} options={chartOptions} />
          </div>
        </div>

        {/* Business Generated Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Business Generated</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setBusinessGeneratedFilter('thisMonth')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  businessGeneratedFilter === 'thisMonth'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                This Month
              </button>
              <button
                onClick={() => setBusinessGeneratedFilter('thisYear')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  businessGeneratedFilter === 'thisYear'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                This Year
              </button>
            </div>
          </div>
          <div className="h-64">
            <Line data={businessGeneratedChartData} options={businessChartOptions} />
          </div>
        </div>

        {/* Active/Inactive Agents Status Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Parent Agents Status</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setAgentsActiveFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  agentsActiveFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setAgentsActiveFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  agentsActiveFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <div className="h-64">
            <Doughnut data={statusChartData} options={doughnutOptions} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default SalesHome

