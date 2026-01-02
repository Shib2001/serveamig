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
  HiSupport, 
  HiLogout,
  HiDocumentText
} from 'react-icons/hi'
import MyProfile from './MyProfile'
import Home from './Home'
import GetSupport from './GetSupport'
import Referrals from './Referrals'
import Leads from './Leads'
import CustomersOnboarded from './CustomersOnboarded'
import CommissionHistory from './CommissionHistory'
import { getAgentLevel } from '../utils/agentUtils'

function AgentDashboard() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeMenu, setActiveMenu] = useState('Home')
  const [agentData, setAgentData] = useState({
    name: 'Shiv Jha',
    id: 'S002-P009', // Parent Agent ID format
    role: 'Parent Distributor',
    photo: '/Slogo.png'
  })

  // Load agent data from localStorage
  useEffect(() => {
    const loadAgentData = () => {
      const saved = localStorage.getItem('agentProfile')
      if (saved) {
        const profile = JSON.parse(saved)
        const agentId = profile.agentId || 'S002-P009'
        const level = getAgentLevel(agentId)
        
        // Check if there's an updated commission in agent_{agentId} and merge it
        const agentKey = `agent_${agentId}`
        const agentData = localStorage.getItem(agentKey)
        if (agentData) {
          const agentProfile = JSON.parse(agentData)
          if (agentProfile.commissionCut !== undefined && agentProfile.commissionCut !== profile.commissionCut) {
            // Merge commission from agent_{agentId} into agentProfile
            profile.commissionCut = agentProfile.commissionCut
            localStorage.setItem('agentProfile', JSON.stringify(profile))
            // Dispatch event to notify components of commission change
            window.dispatchEvent(new Event('profileUpdated'))
          }
        }
        
        // Redirect based on agent level
        if (level === 'child') {
          navigate('/child/dashboard')
          return
        } else if (level === 'grandchild') {
          navigate('/grandchild/dashboard')
          return
        }
        
        // Only parent agents should use this dashboard
        // For parent agent S002-P009, ALWAYS show "Shiv Jha" regardless of profile
        const agentName = agentId === 'S002-P009' 
          ? 'Shiv Jha' 
          : (`${profile.firstName || ''} ${profile.lastName || ''}`.trim() || profile.name || 'Shiv Jha')
        
        setAgentData({
          name: agentName,
          id: agentId,
          role: agentId === 'S002-P009' ? 'Parent Distributor' : (profile.role || 'distributor'),
          photo: profile.passportPhotoPreview || '/Slogo.png'
        })
      } else {
        // If no profile is saved, use default values
        const agentId = 'S002-P009'
        setAgentData({
          name: 'Shiv Jha',
          id: agentId,
          role: 'Parent Distributor',
          photo: '/Slogo.png'
        })
      }
    }
    loadAgentData()
    
    // Listen for profile update events
    const handleProfileUpdate = () => {
      loadAgentData()
    }
    window.addEventListener('profileUpdated', handleProfileUpdate)
    
    // Also listen for storage changes (for cross-tab updates)
    window.addEventListener('storage', handleProfileUpdate)
    
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate)
      window.removeEventListener('storage', handleProfileUpdate)
    }
  }, [navigate])

  const menuItems = [
    { id: 'Home', label: 'Home', icon: HiHome },
    { id: 'My Profile', label: 'My Profile', icon: HiUser },
    { id: 'My Customers', label: 'My Customers', icon: HiUsers },
    { id: 'My distribution', label: 'My distribution', icon: HiUserGroup },
    { id: 'My Leads', label: 'My Leads', icon: HiChartBar },
    { id: 'Commission history', label: 'Commission history', icon: HiDocumentText },
    { id: 'Get Support', label: 'Get Support', icon: HiSupport },
  ]

  const handleLogout = () => {
    // In production, you would clear auth tokens and redirect
    navigate('/')
  }

  const handleMenuClick = (menuId) => {
    setActiveMenu(menuId)
    // Will implement navigation to each section later
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`bg-white border-r border-gray-200 transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'w-64' : 'w-20'
        } fixed h-screen z-30 flex flex-col shadow-lg`}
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

        {/* Agent Info */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-col items-center space-y-3">
            {sidebarOpen && (
              <div className="text-center w-full">
                <h3 className="text-gray-900 font-semibold text-sm truncate">
                  {agentData.name}
                </h3>
                <p className="text-gray-600 text-xs mt-1">
                  role - {agentData.role || 'Parent Distributor'}
                </p>
                <p className="text-gray-600 text-xs mt-1">
                  ID: {agentData.id}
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
            <Home />
          ) : activeMenu === 'My Profile' ? (
            <MyProfile />
          ) : activeMenu === 'My Customers' ? (
            <CustomersOnboarded />
          ) : activeMenu === 'My distribution' ? (
            <Referrals />
          ) : activeMenu === 'My Leads' ? (
            <Leads />
          ) : activeMenu === 'Commission history' ? (
            <CommissionHistory />
          ) : activeMenu === 'Get Support' ? (
            <GetSupport />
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

export default AgentDashboard
