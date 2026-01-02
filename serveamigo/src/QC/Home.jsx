// function Home() {
//   return (
//     <div className="p-8 bg-gray-50 min-h-full">
//       <div className="mb-8">
//         <h1 className="text-4xl font-bold text-black-900 mb-2">Home</h1>
//         <p className="text-gray-600">Welcome to the Quality Check Dashboard</p>
//       </div>
      
//       <div className="bg-white rounded-lg shadow-sm p-6">
//         <p className="text-gray-700">Home content will be added here.</p>
//       </div>
//     </div>
//   );
// }

// export default Home;


import { useState, useMemo } from 'react'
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

function Home() {
  // Date filter state for cards only
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  
  // Filter dropdown for Agent/Customer (independent for each card)
  const [uploadedDocumentTypeFilter, setUploadedDocumentTypeFilter] = useState('all') // 'all', 'agent', 'customer'
  const [pendingDocumentTypeFilter, setPendingDocumentTypeFilter] = useState('all') // 'all', 'agent', 'customer'
  const [verifiedDocumentTypeFilter, setVerifiedDocumentTypeFilter] = useState('all') // 'all', 'agent', 'customer'
  const [rejectedDocumentTypeFilter, setRejectedDocumentTypeFilter] = useState('all') // 'all', 'agent', 'customer'
  
  // Filter states for cards (MTD/YTD)
  const [uploadedPeriodFilter, setUploadedPeriodFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [pendingPeriodFilter, setPendingPeriodFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [verifiedPeriodFilter, setVerifiedPeriodFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [rejectedPeriodFilter, setRejectedPeriodFilter] = useState('mtd') // 'mtd' or 'ytd'
  
  // Filter states for charts (keep MTD/YTD)
  const [documentsUploadedFilter, setDocumentsUploadedFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [documentsPendingFilter, setDocumentsPendingFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [documentsVerifiedFilter, setDocumentsVerifiedFilter] = useState('mtd') // 'mtd' or 'ytd'
  const [documentsRejectedFilter, setDocumentsRejectedFilter] = useState('mtd') // 'mtd' or 'ytd'

  // Helper function to get date string for X days from today
  const getDateString = (daysFromToday) => {
    const date = new Date()
    date.setDate(date.getDate() + daysFromToday)
    return date.toISOString().split('T')[0]
  }

  // Mock data - in production, this would come from an API
  const documentsData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const currentMonth = new Date().getMonth()
    
    // Document records with dates and types (agent/customer)
    const documentRecords = [
      { type: 'agent', status: 'uploaded', date: getDateString(-2) },
      { type: 'customer', status: 'uploaded', date: getDateString(-3) },
      { type: 'agent', status: 'pending', date: getDateString(-5) },
      { type: 'customer', status: 'verified', date: getDateString(-8) },
      { type: 'agent', status: 'rejected', date: getDateString(-10) },
      { type: 'customer', status: 'uploaded', date: getDateString(-12) },
      { type: 'agent', status: 'verified', date: getDateString(-15) },
      { type: 'customer', status: 'pending', date: getDateString(-18) },
      { type: 'agent', status: 'uploaded', date: getDateString(-20) },
      { type: 'customer', status: 'verified', date: getDateString(-22) },
      { type: 'agent', status: 'pending', date: getDateString(-25) },
      { type: 'customer', status: 'rejected', date: getDateString(-28) },
      { type: 'agent', status: 'uploaded', date: getDateString(-30) },
      { type: 'customer', status: 'verified', date: getDateString(-35) },
      { type: 'agent', status: 'pending', date: getDateString(-40) },
      { type: 'customer', status: 'uploaded', date: getDateString(-45) },
      { type: 'agent', status: 'verified', date: getDateString(-50) },
      { type: 'customer', status: 'pending', date: getDateString(-55) },
      { type: 'agent', status: 'rejected', date: getDateString(-60) },
      { type: 'customer', status: 'uploaded', date: getDateString(-65) },
      { type: 'agent', status: 'verified', date: getDateString(-70) },
      { type: 'customer', status: 'verified', date: getDateString(-75) },
      { type: 'agent', status: 'uploaded', date: getDateString(-80) },
      { type: 'customer', status: 'pending', date: getDateString(-85) },
      { type: 'agent', status: 'verified', date: getDateString(-90) },
      { type: 'customer', status: 'rejected', date: getDateString(-95) },
      { type: 'agent', status: 'uploaded', date: getDateString(-100) },
      { type: 'customer', status: 'verified', date: getDateString(-105) },
      { type: 'agent', status: 'pending', date: getDateString(-110) },
      { type: 'customer', status: 'uploaded', date: getDateString(-115) }
    ]

    // Monthly document counts (MTD and YTD)
    const documentsUploadedMTD = [12, 18, 25, 30, 35, 42, 48, 55, 62, 68, 75, 82]
    const documentsPendingMTD = [5, 8, 12, 15, 18, 22, 25, 28, 32, 35, 38, 42]
    const documentsVerifiedMTD = [8, 15, 22, 28, 35, 42, 48, 55, 62, 70, 78, 85]
    const documentsRejectedMTD = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 25]

    // Calculate cumulative for YTD
    const documentsUploadedYTD = documentsUploadedMTD.reduce((acc, val, idx) => {
      acc.push((acc[idx - 1] || 0) + val)
      return acc
    }, [])
    
    const documentsPendingYTD = documentsPendingMTD.reduce((acc, val, idx) => {
      acc.push((acc[idx - 1] || 0) + val)
      return acc
    }, [])
    
    const documentsVerifiedYTD = documentsVerifiedMTD.reduce((acc, val, idx) => {
      acc.push((acc[idx - 1] || 0) + val)
      return acc
    }, [])
    
    const documentsRejectedYTD = documentsRejectedMTD.reduce((acc, val, idx) => {
      acc.push((acc[idx - 1] || 0) + val)
      return acc
    }, [])

    return {
      months,
      documentRecords,
      documentsUploadedMTD,
      documentsPendingMTD,
      documentsVerifiedMTD,
      documentsRejectedMTD,
      documentsUploadedYTD,
      documentsPendingYTD,
      documentsVerifiedYTD,
      documentsRejectedYTD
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

  // Helper function to check if a date is within MTD or YTD
  const isDateInPeriod = (dateString, period) => {
    const date = new Date(dateString)
    const now = new Date()
    
    if (period === 'mtd') {
      // Month-to-date: from start of current month to today
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      return date >= startOfMonth && date <= now
    } else if (period === 'ytd') {
      // Year-to-date: from start of current year to today
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      return date >= startOfYear && date <= now
    }
    return true
  }

  // Calculate filtered values for cards based on date range, document type filter, and period filter
  const filteredValues = useMemo(() => {
    // Helper function to filter documents for a specific card
    const getCardValue = (status, typeFilter, periodFilter) => {
      let filtered = documentsData.documentRecords.filter(d => d.status === status)
      
      // If date range is provided, use it; otherwise use MTD/YTD period
      if (dateFrom || dateTo) {
        // Use date range filter
        filtered = filtered.filter(d => isDateInRange(d.date))
      } else {
        // Use MTD/YTD period filter
        filtered = filtered.filter(d => isDateInPeriod(d.date, periodFilter))
      }
      
      // Filter by document type (agent/customer) if selected
      if (typeFilter === 'agent') {
        filtered = filtered.filter(d => d.type === 'agent')
      } else if (typeFilter === 'customer') {
        filtered = filtered.filter(d => d.type === 'customer')
      }
      
      return filtered.length
    }

    return {
      documentsUploaded: getCardValue('uploaded', uploadedDocumentTypeFilter, uploadedPeriodFilter),
      documentsPending: getCardValue('pending', pendingDocumentTypeFilter, pendingPeriodFilter),
      documentsVerified: getCardValue('verified', verifiedDocumentTypeFilter, verifiedPeriodFilter),
      documentsRejected: getCardValue('rejected', rejectedDocumentTypeFilter, rejectedPeriodFilter)
    }
  }, [dateFrom, dateTo, uploadedDocumentTypeFilter, pendingDocumentTypeFilter, verifiedDocumentTypeFilter, rejectedDocumentTypeFilter, uploadedPeriodFilter, pendingPeriodFilter, verifiedPeriodFilter, rejectedPeriodFilter, documentsData])

  // Line chart for documents uploaded (filtered by MTD/YTD)
  const documentsUploadedChartData = useMemo(() => {
    const monthsToShow = documentsUploadedFilter === 'mtd' 
      ? documentsData.months.slice(0, new Date().getMonth() + 1)
      : documentsData.months
    
    const dataToShow = documentsUploadedFilter === 'mtd'
      ? documentsData.documentsUploadedMTD.slice(0, new Date().getMonth() + 1)
      : documentsData.documentsUploadedYTD

    return {
      labels: monthsToShow,
      datasets: [
        {
          label: documentsUploadedFilter === 'mtd' ? 'Documents Uploaded (MTD)' : 'Documents Uploaded (YTD)',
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
  }, [documentsUploadedFilter, documentsData])

  // Bar chart for documents pending (filtered by MTD/YTD)
  const documentsPendingChartData = useMemo(() => {
    const monthsToShow = documentsPendingFilter === 'mtd'
      ? documentsData.months.slice(0, new Date().getMonth() + 1)
      : documentsData.months
    
    const dataToShow = documentsPendingFilter === 'mtd'
      ? documentsData.documentsPendingMTD.slice(0, new Date().getMonth() + 1)
      : documentsData.documentsPendingYTD

    return {
      labels: monthsToShow,
      datasets: [
        {
          label: documentsPendingFilter === 'mtd' ? 'Documents Pending (MTD)' : 'Documents Pending (YTD)',
          data: dataToShow,
          backgroundColor: '#F6C336',
          borderColor: '#F6C336',
          borderWidth: 2,
          borderRadius: 8
        }
      ]
    }
  }, [documentsPendingFilter, documentsData])

  // Bar chart for documents verified (filtered by MTD/YTD)
  const documentsVerifiedChartData = useMemo(() => {
    const monthsToShow = documentsVerifiedFilter === 'mtd'
      ? documentsData.months.slice(0, new Date().getMonth() + 1)
      : documentsData.months
    
    const dataToShow = documentsVerifiedFilter === 'mtd'
      ? documentsData.documentsVerifiedMTD.slice(0, new Date().getMonth() + 1)
      : documentsData.documentsVerifiedYTD

    return {
      labels: monthsToShow,
      datasets: [
        {
          label: documentsVerifiedFilter === 'mtd' ? 'Documents Verified (MTD)' : 'Documents Verified (YTD)',
          data: dataToShow,
          backgroundColor: '#10B981',
          borderColor: '#10B981',
          borderWidth: 2,
          borderRadius: 8
        }
      ]
    }
  }, [documentsVerifiedFilter, documentsData])

  // Bar chart for documents rejected (filtered by MTD/YTD)
  const documentsRejectedChartData = useMemo(() => {
    const monthsToShow = documentsRejectedFilter === 'mtd'
      ? documentsData.months.slice(0, new Date().getMonth() + 1)
      : documentsData.months
    
    const dataToShow = documentsRejectedFilter === 'mtd'
      ? documentsData.documentsRejectedMTD.slice(0, new Date().getMonth() + 1)
      : documentsData.documentsRejectedYTD

    return {
      labels: monthsToShow,
      datasets: [
        {
          label: documentsRejectedFilter === 'mtd' ? 'Documents Rejected (MTD)' : 'Documents Rejected (YTD)',
          data: dataToShow,
          backgroundColor: '#EF4444',
          borderColor: '#EF4444',
          borderWidth: 2,
          borderRadius: 8
        }
      ]
    }
  }, [documentsRejectedFilter, documentsData])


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


  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Home</h2>
        <p className="text-gray-600 mt-1">Track and manage document verification metrics</p>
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
        {/* Number of Documents Uploaded */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Number of Documents Uploaded</h3>
          </div>
          <div className="flex items-center justify-between mb-4 gap-2">
            <select
              value={uploadedDocumentTypeFilter}
              onChange={(e) => setUploadedDocumentTypeFilter(e.target.value)}
              className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
            >
              <option value="all">All</option>
              <option value="agent">Agent</option>
              <option value="customer">Customer</option>
            </select>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setUploadedPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  uploadedPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setUploadedPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  uploadedPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{filteredValues.documentsUploaded}</p>
          <p className="text-xs text-gray-500 mt-1">Documents uploaded in selected date range</p>
        </div>

        {/* Number of Documents Pending */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Number of Documents Pending</h3>
          </div>
          <div className="flex items-center justify-between mb-4 gap-2">
            <select
              value={pendingDocumentTypeFilter}
              onChange={(e) => setPendingDocumentTypeFilter(e.target.value)}
              className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
            >
              <option value="all">All</option>
              <option value="agent">Agent</option>
              <option value="customer">Customer</option>
            </select>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setPendingPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  pendingPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setPendingPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  pendingPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{filteredValues.documentsPending}</p>
          <p className="text-xs text-gray-500 mt-1">Documents pending verification in selected date range</p>
        </div>

        {/* Number of Documents Verified */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Number of Documents Verified</h3>
          </div>
          <div className="flex items-center justify-between mb-4 gap-2">
            <select
              value={verifiedDocumentTypeFilter}
              onChange={(e) => setVerifiedDocumentTypeFilter(e.target.value)}
              className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
            >
              <option value="all">All</option>
              <option value="agent">Agent</option>
              <option value="customer">Customer</option>
            </select>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setVerifiedPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  verifiedPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setVerifiedPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  verifiedPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{filteredValues.documentsVerified}</p>
          <p className="text-xs text-gray-500 mt-1">Documents verified in selected date range</p>
        </div>

        {/* Number of Documents Rejected */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Number of Documents Rejected</h3>
          </div>
          <div className="flex items-center justify-between mb-4 gap-2">
            <select
              value={rejectedDocumentTypeFilter}
              onChange={(e) => setRejectedDocumentTypeFilter(e.target.value)}
              className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0A4DAD]"
            >
              <option value="all">All</option>
              <option value="agent">Agent</option>
              <option value="customer">Customer</option>
            </select>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setRejectedPeriodFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  rejectedPeriodFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setRejectedPeriodFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  rejectedPeriodFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{filteredValues.documentsRejected}</p>
          <p className="text-xs text-gray-500 mt-1">Documents rejected in selected date range</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Documents Uploaded Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Documents Uploaded</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setDocumentsUploadedFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsUploadedFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setDocumentsUploadedFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsUploadedFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <div className="h-64">
            <Line data={documentsUploadedChartData} options={chartOptions} />
          </div>
        </div>

        {/* Documents Pending Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Documents Pending</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setDocumentsPendingFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsPendingFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setDocumentsPendingFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsPendingFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <div className="h-64">
            <Bar data={documentsPendingChartData} options={chartOptions} />
          </div>
        </div>

        {/* Documents Verified Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Documents Verified</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setDocumentsVerifiedFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsVerifiedFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setDocumentsVerifiedFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsVerifiedFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <div className="h-64">
            <Bar data={documentsVerifiedChartData} options={chartOptions} />
          </div>
        </div>

        {/* Documents Rejected Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6C336]">Documents Rejected</h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setDocumentsRejectedFilter('mtd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsRejectedFilter === 'mtd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                MTD
              </button>
              <button
                onClick={() => setDocumentsRejectedFilter('ytd')}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  documentsRejectedFilter === 'ytd'
                    ? 'bg-[#0A4DAD] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                YTD
              </button>
            </div>
          </div>
          <div className="h-64">
            <Bar data={documentsRejectedChartData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home

