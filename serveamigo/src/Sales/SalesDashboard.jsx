import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  HiMenuAlt3, 
  HiX, 
  HiHome, 
  HiUser, 
  HiChartBar, 
  HiLogout,
  HiTrendingUp,
  HiDocumentText
} from 'react-icons/hi'
import SalesMyProfile from './SalesMyProfile'
import SalesHome from './SalesHome'
import OnboardedParentAnalysis from './OnboardedParentAnalysis'
import PerformanceAnalysis from './PerformanceAnalysis'
import CommissionHistory from './CommissionHistory'

function SalesDashboard() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeMenu, setActiveMenu] = useState('Home')
  const [salesData, setSalesData] = useState({
    name: 'Employee',
    id: 'S001',
    photo: '/Slogo.png'
  })

  // Load sales data from localStorage
  useEffect(() => {
    const loadSalesData = () => {
      const saved = localStorage.getItem('salesProfile')
      if (saved) {
        const profile = JSON.parse(saved)
        let displayName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'Employee'
        // Replace "Shiv Jha" with sales employee name
        if (displayName === 'Shiv Jha') {
          displayName = 'Sales Employee'
        }
        setSalesData({
          name: displayName,
          id: profile.employeeId || 'S001',
          photo: '/Slogo.png'
        })
      }
    }
    loadSalesData()
    
    // Listen for profile update events
    const handleProfileUpdate = () => {
      loadSalesData()
    }
    window.addEventListener('salesProfileUpdated', handleProfileUpdate)
    
    // Also listen for storage changes (for cross-tab updates)
    window.addEventListener('storage', handleProfileUpdate)
    
    return () => {
      window.removeEventListener('salesProfileUpdated', handleProfileUpdate)
      window.removeEventListener('storage', handleProfileUpdate)
    }
  }, [])

  const menuItems = [
    { id: 'Home', label: 'Home', icon: HiHome },
    { id: 'My Profile', label: 'My Profile', icon: HiUser },
    { id: 'Onboarded Parent Analysis', label: 'Distributors Analysis', icon: HiChartBar },
    { id: 'Performance Analysis', label: 'Performance Analysis', icon: HiTrendingUp },
    { id: 'Commission History', label: 'Commission History', icon: HiDocumentText },
    
  ]

  const handleLogout = () => {
    navigate('/employee')
  }

  const handleMenuClick = (menuId) => {
    setActiveMenu(menuId)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`bg-white border-r border-gray-200 transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'w-64' : 'w-20'
        } fixed h-screen z-30 flex flex-col`}
      >
        {/* Hamburger Button */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {sidebarOpen && (
            <div className="flex items-center space-x-2">
              <img 
                src="/Slogo.png" 
                alt="ServeAmigo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-gray-900 font-bold text-lg">
                <span className="text-[#0A4DAD]">SERVE</span>
                <span className="text-[#F6C336]">AMIGO</span>
              </span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-gray-900 transition-colors"
          >
            {sidebarOpen ? (
              <HiX className="w-6 h-6" />
            ) : (
              <HiMenuAlt3 className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Sales Person Info */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-col items-center space-y-3">
            <div className="relative">
              <img
                src={salesData.photo}
                alt={salesData.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#0A4DAD]"
              />
            </div>
            {sidebarOpen && (
              <div className="text-center w-full">
                <h3 className="text-gray-900 font-semibold text-sm truncate">
                  {salesData.name}
                </h3>
                <p className="text-gray-600 text-xs mt-1">
                  ID: {salesData.id}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto py-4 min-h-0">
          <ul className="space-y-1 px-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = activeMenu === item.id
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleMenuClick(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[#0A4DAD] text-gray-900'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                    title={!sidebarOpen ? item.label : ''}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    {sidebarOpen && (
                      <span className="text-sm font-medium">{item.label}</span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors"
            title={!sidebarOpen ? 'Logout' : ''}
          >
            <HiLogout className="w-5 h-5 shrink-0" />
            {sidebarOpen && (
              <span className="text-sm font-medium">Logout</span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <div className="p-6">
          {activeMenu === 'Home' ? (
            <SalesHome />
          ) : activeMenu === 'My Profile' ? (
            <SalesMyProfile />
          ) : activeMenu === 'Onboarded Parent Analysis' ? (
            <OnboardedParentAnalysis />
          ) : activeMenu === 'Performance Analysis' ? (
            <PerformanceAnalysis />
          ) : activeMenu === 'Commission History' ? (
            <CommissionHistory />
          ) : (
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {activeMenu}
              </h1>
              <p className="text-gray-600">
                {activeMenu} content will be added here...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SalesDashboard

