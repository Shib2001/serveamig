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
import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import { HiUserAdd, HiShare } from 'react-icons/hi'

// Register Chart.js components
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

function Home() {
  const navigate = useNavigate()
  // Date filter state
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  
  // Unit type filter
  const [unitTypeFilter, setUnitTypeFilter] = useState('All') // 'All', 'Uno', 'Signature', 'Smart', 'Advanced'
  
  // Self/Distributors filter for Units Sold and Total Sales cards
  const [unitsSourceFilter, setUnitsSourceFilter] = useState('Total') // 'Total', 'Self', 'My Distributors'
  const [totalSalesSourceFilter, setTotalSalesSourceFilter] = useState('Total') // 'Total', 'Self', 'My Distributors'
  
  // MTD/YTD filter state for each card
  const [unitsFilter, setUnitsFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [totalSalesFilter, setTotalSalesFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [earningsFilter, setEarningsFilter] = useState('all') // 'all', 'mtd', 'ytd'
  const [referralFilter, setReferralFilter] = useState('all') // 'all', 'mtd', 'ytd'
  
  // Price per unit by type
  const pricePerUnitByType = {
    'Uno': 499,
    'Smart': 2499,
    'Advanced': 3499,
    'Signature': 3999
  }
  
  // Get average price per unit based on filter
  const getPricePerUnit = () => {
    if (unitTypeFilter === 'All') {
      // Average of all prices
      return Object.values(pricePerUnitByType).reduce((a, b) => a + b, 0) / Object.values(pricePerUnitByType).length
    }
    return pricePerUnitByType[unitTypeFilter] || 2000
  }
  
  const pricePerUnit = getPricePerUnit()

  // Original mock data - in production, this would come from an API
  const allMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const allUnitsData = [12, 19, 15, 25, 22, 30, 28, 35, 32, 40, 38, 45]
  const allEarningsData = [15000, 22000, 18000, 30000, 28000, 35000, 32000, 42000, 38000, 48000, 45000, 55000]
  const allReferralEarningsData = [3000, 4500, 3500, 6000, 5500, 7000, 6500, 8500, 7500, 9500, 9000, 11000]

  // Helper function to get month index from month name
  const getMonthIndex = (monthName) => {
    return allMonths.indexOf(monthName)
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

  // Helper function to check if a month falls within date range
  const isMonthInRange = (monthName, year = new Date().getFullYear(), filterType = 'all') => {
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
    
    const monthIndex = getMonthIndex(monthName)
    const monthDate = new Date(year, monthIndex, 1)
    
    if (effectiveDateFrom && effectiveDateTo) {
      const fromDate = new Date(effectiveDateFrom)
      const toDate = new Date(effectiveDateTo)
      toDate.setHours(23, 59, 59, 999)
      return monthDate >= fromDate && monthDate <= toDate
    } else if (effectiveDateFrom) {
      const fromDate = new Date(effectiveDateFrom)
      return monthDate >= fromDate
    } else if (effectiveDateTo) {
      const toDate = new Date(effectiveDateTo)
      toDate.setHours(23, 59, 59, 999)
      return monthDate <= toDate
    }
    return true
  }

  // Filter data for cards only (charts remain unchanged)
  const filteredData = useMemo(() => {
    const filteredUnits = allUnitsData.filter((_, index) => isMonthInRange(allMonths[index], new Date().getFullYear(), unitsFilter))
    const filteredTotalSales = allUnitsData.filter((_, index) => isMonthInRange(allMonths[index], new Date().getFullYear(), totalSalesFilter))
    const filteredEarnings = allEarningsData.filter((_, index) => isMonthInRange(allMonths[index], new Date().getFullYear(), earningsFilter))
    const filteredReferralEarnings = allReferralEarningsData.filter((_, index) => isMonthInRange(allMonths[index], new Date().getFullYear(), referralFilter))

    return {
      units: filteredUnits,
      totalSales: filteredTotalSales,
      earnings: filteredEarnings,
      referralEarnings: filteredReferralEarnings
    }
  }, [dateFrom, dateTo, unitsFilter, totalSalesFilter, earningsFilter, referralFilter])

  // Default values (used when no filter is applied)
  const currentUnits = 45
  const previousUnits = 38
  const currentEarnings = 55000
  const previousEarnings = 45000
  const currentReferralEarnings = 11000
  const previousReferralEarnings = 9000

  // Unit type distribution (percentage of total units for each type)
  // This simulates how units are distributed across different types
  const unitTypeDistribution = {
    'All': 1.0, // 100% - show all
    'Uno': 0.25, // 25% of total units
    'Smart': 0.30, // 30% of total units
    'Advanced': 0.20, // 20% of total units
    'Signature': 0.25 // 25% of total units
  }

  // Calculate filtered card values
  const filteredStats = useMemo(() => {
    // Get multiplier based on unit type filter
    const unitMultiplier = unitTypeDistribution[unitTypeFilter] || 1.0
    
    // Source filter multipliers (Total, Self vs My Distributors)
    // Total = 100%, Self = 60% of total, My Distributors = 40% of total
    const unitsSourceMultiplier = unitsSourceFilter === 'Total' ? 1.0 : (unitsSourceFilter === 'Self' ? 0.6 : 0.4)
    const totalSalesSourceMultiplier = totalSalesSourceFilter === 'Total' ? 1.0 : (totalSalesSourceFilter === 'Self' ? 0.6 : 0.4)
    
    // Apply unit type filter and source filter to Units Sold card
    const lastUnits = (filteredData.units.length > 0 ? filteredData.units[filteredData.units.length - 1] : currentUnits) * unitMultiplier * unitsSourceMultiplier
    const secondLastUnits = (filteredData.units.length > 1 ? filteredData.units[filteredData.units.length - 2] : previousUnits) * unitMultiplier * unitsSourceMultiplier
    const unitsGrowth = secondLastUnits > 0 ? ((lastUnits - secondLastUnits) / secondLastUnits * 100).toFixed(1) : defaultUnitsGrowth

    // Apply unit type filter and source filter to Total Sales card
    const lastTotalSales = (filteredData.totalSales.length > 0 ? filteredData.totalSales[filteredData.totalSales.length - 1] * pricePerUnit : currentUnits * pricePerUnit) * unitMultiplier * totalSalesSourceMultiplier
    const secondLastTotalSales = (filteredData.totalSales.length > 1 ? filteredData.totalSales[filteredData.totalSales.length - 2] * pricePerUnit : previousUnits * pricePerUnit) * unitMultiplier * totalSalesSourceMultiplier
    const totalSalesGrowth = secondLastTotalSales > 0 ? ((lastTotalSales - secondLastTotalSales) / secondLastTotalSales * 100).toFixed(1) : '0.0'

    // My Total Earnings is NOT affected by source filter, only unit type filter
    const lastEarnings = (filteredData.earnings.length > 0 ? filteredData.earnings[filteredData.earnings.length - 1] : currentEarnings) * unitMultiplier
    const secondLastEarnings = (filteredData.earnings.length > 1 ? filteredData.earnings[filteredData.earnings.length - 2] : previousEarnings) * unitMultiplier
    const earningsGrowth = secondLastEarnings > 0 ? ((lastEarnings - secondLastEarnings) / secondLastEarnings * 100).toFixed(1) : defaultEarningsGrowth

    // Referral Earnings is NOT affected by unit type filter or source filter
    const lastReferralEarnings = filteredData.referralEarnings.length > 0 ? filteredData.referralEarnings[filteredData.referralEarnings.length - 1] : currentReferralEarnings
    const secondLastReferralEarnings = filteredData.referralEarnings.length > 1 ? filteredData.referralEarnings[filteredData.referralEarnings.length - 2] : previousReferralEarnings
    const referralGrowth = secondLastReferralEarnings > 0 ? ((lastReferralEarnings - secondLastReferralEarnings) / secondLastReferralEarnings * 100).toFixed(1) : defaultReferralGrowth

    return {
      lastUnits: Math.round(lastUnits),
      lastTotalSales,
      lastEarnings: Math.round(lastEarnings),
      lastReferralEarnings,
      unitsGrowth,
      totalSalesGrowth,
      earningsGrowth,
      referralGrowth
    }
  }, [filteredData, pricePerUnit, unitTypeFilter, unitsSourceFilter, totalSalesSourceFilter])

  // Chart data - always show all data (unfiltered)
  const unitsSoldData = {
    labels: allMonths,
    datasets: [
      {
        label: 'Units Sold',
        data: allUnitsData,
        borderColor: '#0A4DAD',
        backgroundColor: 'rgba(10, 77, 173, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#0A4DAD',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5
      }
    ]
  }

  // Calculate total sales data (units * average price)
  const allTotalSalesData = allUnitsData.map(units => units * 2000) // Using average price for the chart

  const totalSalesData = {
    labels: allMonths,
    datasets: [
      {
        label: 'Total Sales (₹)',
        data: allTotalSalesData,
        backgroundColor: '#10B981',
        borderRadius: 8,
        borderSkipped: false
      }
    ]
  }

  const totalEarningsData = {
    labels: allMonths,
    datasets: [
      {
        label: ' My Total Earnings (₹)',
        data: allEarningsData,
        backgroundColor: '#F6C336',
        borderRadius: 8,
        borderSkipped: false
      }
    ]
  }

  const referralEarningsData = {
    labels: allMonths,
    datasets: [
      {
        label: 'My Distributor Earnings (₹)',
        data: allReferralEarningsData,
        backgroundColor: '#0A4DAD',
        borderRadius: 8,
        borderSkipped: false
      }
    ]
  }

  // Default growth values (used when no filter is applied)
  const defaultUnitsGrowth = ((currentUnits - previousUnits) / previousUnits * 100).toFixed(1)
  const defaultEarningsGrowth = ((currentEarnings - previousEarnings) / previousEarnings * 100).toFixed(1)
  const defaultReferralGrowth = ((currentReferralEarnings - previousReferralEarnings) / previousReferralEarnings * 100).toFixed(1)

  // Load commission from agent profile in localStorage
  const [commissionCutPercentage, setCommissionCutPercentage] = useState(() => {
    const saved = localStorage.getItem('agentProfile')
    if (saved) {
      const profile = JSON.parse(saved)
      
      // Priority 1: Check agent_{agentId} first (source of truth for upline changes)
      if (profile.agentId) {
        const agentKey = `agent_${profile.agentId}`
        const agentData = localStorage.getItem(agentKey)
        if (agentData) {
          const agentProfile = JSON.parse(agentData)
          if (agentProfile.commissionCut !== undefined && agentProfile.commissionCut !== null) {
            // Sync to agentProfile so it stays updated
            profile.commissionCut = agentProfile.commissionCut
            localStorage.setItem('agentProfile', JSON.stringify(profile))
            return agentProfile.commissionCut
          }
        }
      }
      
      // Priority 2: If not found in agent_{agentId}, check agentProfile
      if (profile.commissionCut) {
        return profile.commissionCut
      }
    }
    return 30 // Default fallback
  })

  // Listen for profile updates to refresh commission
  useEffect(() => {
    const loadCommission = () => {
      const saved = localStorage.getItem('agentProfile')
      if (saved) {
        const profile = JSON.parse(saved)
        let newCommission = null
        
        // Priority 1: Check agent_{agentId} first (source of truth for upline changes)
        if (profile.agentId) {
          const agentKey = `agent_${profile.agentId}`
          const agentData = localStorage.getItem(agentKey)
          if (agentData) {
            const agentProfile = JSON.parse(agentData)
            if (agentProfile.commissionCut !== undefined && agentProfile.commissionCut !== null) {
              newCommission = agentProfile.commissionCut
              // Sync to agentProfile so it stays updated
              profile.commissionCut = newCommission
              localStorage.setItem('agentProfile', JSON.stringify(profile))
            }
          }
        }
        
        // Priority 2: If not found in agent_{agentId}, check agentProfile
        if (!newCommission && profile.commissionCut) {
          newCommission = profile.commissionCut
        }
        
        // Priority 3: Default fallback
        setCommissionCutPercentage(newCommission || 30)
      } else {
        // No agentProfile found, use default
        setCommissionCutPercentage(30)
      }
    }
    
    const handleCommissionUpdate = (event) => {
      // When commission is updated by sales/parent, update if it's for this agent
      if (event.detail && event.detail.agentId) {
        const saved = localStorage.getItem('agentProfile')
        if (saved) {
          const profile = JSON.parse(saved)
          if (profile.agentId === event.detail.agentId) {
            setCommissionCutPercentage(event.detail.commissionCut)
            // Update both agentProfile and agent_{agentId}
            profile.commissionCut = event.detail.commissionCut
            localStorage.setItem('agentProfile', JSON.stringify(profile))
            const agentKey = `agent_${profile.agentId}`
            const existingAgentData = localStorage.getItem(agentKey)
            if (existingAgentData) {
              const agentData = JSON.parse(existingAgentData)
              agentData.commissionCut = event.detail.commissionCut
              localStorage.setItem(agentKey, JSON.stringify(agentData))
            }
          }
        }
      }
      // Also reload commission in case the event didn't have detail but storage was updated
      loadCommission()
    }
    
    loadCommission()
    
    // Listen for profile update events
    window.addEventListener('profileUpdated', loadCommission)
    window.addEventListener('storage', loadCommission)
    // Listen for commission update events (when sales/parent changes commission)
    window.addEventListener('commissionUpdated', handleCommissionUpdate)
    
    return () => {
      window.removeEventListener('profileUpdated', loadCommission)
      window.removeEventListener('storage', loadCommission)
      window.removeEventListener('commissionUpdated', handleCommissionUpdate)
    }
  }, [])

  // Commission chart data - use dynamic commission percentage
  const commissionCutData = useMemo(() => ({
    labels: ['To Self', 'To Company'],
    datasets: [
      {
        data: [commissionCutPercentage, 100 - commissionCutPercentage],
        backgroundColor: ['#0A4DAD', '#374151'],
        borderWidth: 0,
        cutout: '70%'
      }
    ]
  }), [commissionCutPercentage])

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
          },
          padding: 15,
          usePointStyle: true
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#374151',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(209, 213, 219, 0.5)',
          drawBorder: false
        },
        ticks: {
          color: '#6B7280'
        }
      },
      y: {
        grid: {
          color: 'rgba(209, 213, 219, 0.5)',
          drawBorder: false
        },
        ticks: {
          color: '#6B7280',
          callback: function(value) {
            return '₹' + value.toLocaleString('en-IN')
          }
        }
      }
    }
  }

  const lineChartOptions = {
    ...chartOptions,
    scales: {
      x: {
        grid: {
          color: 'rgba(209, 213, 219, 0.5)',
          drawBorder: false
        },
        ticks: {
          color: '#6B7280'
        }
      },
      y: {
        grid: {
          color: 'rgba(209, 213, 219, 0.5)',
          drawBorder: false
        },
        ticks: {
          color: '#6B7280'
        }
      }
    }
  }

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#111827',
        bodyColor: '#374151',
        borderColor: '#E5E7EB',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header with Onboard Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigate('/add-customer')}
              className="px-6 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
            >
              Sell
            </button>
            <button
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title="Share"
            >
              <HiShare className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div>
          <p className="text-gray-600 mt-1">Welcome back! Here's your performance overview</p>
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

      {/* Unit Type Filter */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center gap-4">
          <label htmlFor="unitTypeFilter" className="block text-sm font-medium text-gray-700">
            Filter by Unit Type:
          </label>
          <select
            id="unitTypeFilter"
            value={unitTypeFilter}
            onChange={(e) => setUnitTypeFilter(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer min-w-[180px]"
          >
            <option value="All">All Units</option>
            <option value="Uno">Uno</option>
            <option value="Smart">Smart</option>
            <option value="Advanced">Advanced</option>
            <option value="Signature">Signature</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Units Sold Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Units Sold</h3>
            <div className={`px-2 py-1 rounded text-xs font-semibold ${parseFloat(filteredStats.unitsGrowth) >= 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
              {filteredStats.unitsGrowth >= 0 ? '+' : ''}{filteredStats.unitsGrowth}%
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{filteredStats.lastUnits}</p>
          <p className="text-xs text-gray-500 mb-3">ServeAmigo Units</p>
          <div className="mb-3">
            <select
              value={unitsSourceFilter}
              onChange={(e) => setUnitsSourceFilter(e.target.value)}
              className="w-full px-2 py-1 text-xs bg-gray-50 border border-gray-300 rounded text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer"
            >
              <option value="Total">Total</option>
              <option value="Self">Self</option>
              <option value="My Distributors">My Distributors</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setUnitsFilter(unitsFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                unitsFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setUnitsFilter(unitsFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                unitsFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>

        {/* Total Sales Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Sales</h3>
            <div className={`px-2 py-1 rounded text-xs font-semibold ${parseFloat(filteredStats.totalSalesGrowth) >= 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
              {filteredStats.totalSalesGrowth >= 0 ? '+' : ''}{filteredStats.totalSalesGrowth}%
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">₹{Math.round(filteredStats.lastTotalSales).toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-500 mb-3">From Units Sold</p>
          <div className="mb-3">
            <select
              value={totalSalesSourceFilter}
              onChange={(e) => setTotalSalesSourceFilter(e.target.value)}
              className="w-full px-2 py-1 text-xs bg-gray-50 border border-gray-300 rounded text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent cursor-pointer"
            >
              <option value="Total">Total</option>
              <option value="Self">Self</option>
              <option value="My Distributors">My Distributors</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTotalSalesFilter(totalSalesFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                totalSalesFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setTotalSalesFilter(totalSalesFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                totalSalesFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>

        {/* Total Earnings Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium"> My Total Earnings</h3>
            <div className={`px-2 py-1 rounded text-xs font-semibold ${parseFloat(filteredStats.earningsGrowth) >= 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
              {filteredStats.earningsGrowth >= 0 ? '+' : ''}{filteredStats.earningsGrowth}%
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">₹{filteredStats.lastEarnings.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-500 mb-3">From Customers</p>
          <div className="flex gap-2">
            <button
              onClick={() => setEarningsFilter(earningsFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                earningsFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setEarningsFilter(earningsFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                earningsFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>

        {/* Referral Earnings Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">My Distributors Earnings</h3>
            <div className={`px-2 py-1 rounded text-xs font-semibold ${parseFloat(filteredStats.referralGrowth) >= 0 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
              {filteredStats.referralGrowth >= 0 ? '+' : ''}{filteredStats.referralGrowth}%
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">₹{filteredStats.lastReferralEarnings.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-500 mb-3">From Distributors</p>
          <div className="flex gap-2">
            <button
              onClick={() => setReferralFilter(referralFilter === 'mtd' ? 'all' : 'mtd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                referralFilter === 'mtd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              MTD
            </button>
            <button
              onClick={() => setReferralFilter(referralFilter === 'ytd' ? 'all' : 'ytd')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                referralFilter === 'ytd' 
                  ? 'bg-[#0A4DAD] text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              YTD
            </button>
          </div>
        </div>

        {/* Commission Cut Card */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">My Commission</h3>
            <div className="px-2 py-1 rounded text-xs font-semibold bg-blue-900/30 text-blue-400">
              Active
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{commissionCutPercentage}%</p>
          <p className="text-xs text-gray-500">To Self</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Units Sold Chart */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">ServeAmigo Units Sold</h3>
          <div className="h-64">
            <Line data={unitsSoldData} options={lineChartOptions} />
          </div>
        </div>

        {/* Total Sales Chart */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Total Sales (From Units Sold)</h3>
          <div className="h-64">
            <Bar data={totalSalesData} options={chartOptions} />
          </div>
        </div>

        {/* Total Earnings Chart */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">My Total Earnings from Customers</h3>
          <div className="h-64">
            <Bar data={totalEarningsData} options={chartOptions} />
          </div>
        </div>

        {/* Referral Earnings Chart */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Earnings from Distributors</h3>
          <div className="h-64">
            <Bar data={referralEarningsData} options={chartOptions} />
          </div>
        </div>

        {/* Commission Cut Chart */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Commission cut Percentage</h3>
          <div className="h-64 flex items-center justify-center">
            <div className="relative w-48 h-48">
              <Doughnut data={commissionCutData} options={doughnutOptions} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-4xl font-bold text-gray-900">{commissionCutPercentage}%</p>
                  <p className="text-sm text-gray-600 mt-1">To Self</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-[#0A4DAD]"></div>
              <span className="text-sm text-gray-600">To Self ({commissionCutPercentage}%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-gray-300"></div>
              <span className="text-sm text-gray-600">To Company ({100 - commissionCutPercentage}%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home

