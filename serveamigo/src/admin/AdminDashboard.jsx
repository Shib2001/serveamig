import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  HiMenuAlt3, 
  HiX, 
  HiHome, 
  HiUser, 
  HiUsers, 
  HiUserGroup,
  HiChartBar,
  HiDocumentText,
  HiLogout,
  HiTrendingUp,
  HiShieldCheck
} from 'react-icons/hi'
import AdminHome from './AdminHome'
import EmployeesView from './EmployeesView'
import DistributorsView from './DistributorsView'
import CustomersView from './CustomersView'
import SalesAnalytics from './SalesAnalytics'
import QCAnalytics from './QCAnalytics'

function AdminDashboard() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeMenu, setActiveMenu] = useState('Home')
  const [adminData, setAdminData] = useState({
    name: 'Admin',
    id: 'ADMIN001',
    photo: '/Slogo.png'
  })

  // Load admin data from localStorage
  useEffect(() => {
    const loadAdminData = () => {
      const saved = localStorage.getItem('adminProfile')
      if (saved) {
        const profile = JSON.parse(saved)
        setAdminData({
          name: `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'Admin',
          id: profile.employeeId || 'ADMIN001',
          photo: '/Slogo.png'
        })
      }
    }
    loadAdminData()
    
    // Listen for profile update events
    const handleProfileUpdate = () => {
      loadAdminData()
    }
    window.addEventListener('adminProfileUpdated', handleProfileUpdate)
    window.addEventListener('storage', handleProfileUpdate)
    
    return () => {
      window.removeEventListener('adminProfileUpdated', handleProfileUpdate)
      window.removeEventListener('storage', handleProfileUpdate)
    }
  }, [])

  const menuItems = [
    { id: 'Home', label: 'Home', icon: HiHome },
    { id: 'Employees', label: 'Employees', icon: HiUsers },
    { id: 'Distributors', label: 'Distributors', icon: HiUserGroup },
    { id: 'Customers', label: 'Customers', icon: HiUsers },
    { id: 'Sales Analytics', label: 'Sales Analytics', icon: HiTrendingUp },
    { id: 'QC Analytics', label: 'QC Analytics', icon: HiShieldCheck },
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
        } fixed h-screen z-30 flex flex-col shadow-lg`}
      >
        {/* Header */}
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

        {/* Admin Info */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-col items-center space-y-3">
            <div className="relative">
              <img
                src={adminData.photo}
                alt={adminData.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#0A4DAD]"
              />
            </div>
            {sidebarOpen && (
              <div className="text-center w-full">
                <h3 className="text-gray-900 font-semibold text-sm truncate">
                  {adminData.name}
                </h3>
                <p className="text-gray-600 text-xs mt-1">
                  ID: {adminData.id}
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Admin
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
                        ? 'bg-[#0A4DAD] text-white'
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
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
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
            <AdminHome />
          ) : activeMenu === 'Employees' ? (
            <EmployeesView />
          ) : activeMenu === 'Distributors' ? (
            <DistributorsView />
          ) : activeMenu === 'Customers' ? (
            <CustomersView />
          ) : activeMenu === 'Sales Analytics' ? (
            <SalesAnalytics />
          ) : activeMenu === 'QC Analytics' ? (
            <QCAnalytics />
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

export default AdminDashboard

