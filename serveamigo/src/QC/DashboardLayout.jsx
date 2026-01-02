// import { useState } from 'react';
// import { Outlet, useNavigate, useLocation } from 'react-router-dom';
// import { 
//   HiHome, 
//   HiUser, 
//   HiChartBar, 
//   HiUsers,
//   HiX,
//   HiLogout,
//   HiArrowRight,
//   HiMenu
// } from 'react-icons/hi';
// import logo from '/Slogo.png';

// function DashboardLayout() {
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const navigate = useNavigate();
//   const location = useLocation();

//   const menuItems = [
//     { path: '/dashboard', label: 'Home', icon: HiHome },
//     { path: '/dashboard/profile', label: 'My Profile', icon: HiUser },
//     { path: '/dashboard/distributors', label: 'Distributor Portfolio', icon: HiChartBar },
//     { path: '/dashboard/customers', label: 'Customers Portfolio', icon: HiUsers },
//   ];

//   const isActive = (path) => {
//     if (path === '/dashboard') {
//       return location.pathname === '/dashboard';
//     }
//     return location.pathname.startsWith(path);
//   };

//   const handleLogout = () => {
//     navigate('/');
//   };

//   return (
//     <div className="flex h-screen bg-gray-100">
//       {/* Sidebar */}
//       <div className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-white border-r border-gray-200 transition-all duration-300 overflow-hidden flex flex-col`}>
//         {/* Logo Section */}
//         <div className="p-4 flex items-center justify-between border-b border-gray-200">
//           <div className="flex items-center space-x-2">
//             <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
//               <img src={logo} alt="Logo" className="w-6 h-6 object-contain" />
//             </div>
//             <span className="text-base font-bold text-blue-900 whitespace-nowrap">SERVEAMIGO</span>
//           </div>
//           {sidebarOpen && (
//             <button
//               onClick={() => setSidebarOpen(false)}
//               className="text-gray-500 hover:text-gray-700 ml-2"
//             >
//               <HiX className="w-5 h-5" />
//             </button>
//           )}
//         </div>

//         {/* User Profile Section */}
//         <div className="p-4 border-b border-gray-200">
//           <div className="flex flex-col items-center text-center">
//             <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center mb-2">
//               <img src={logo} alt="Profile" className="w-12 h-12 object-contain" />
//             </div>
//             <p className="text-gray-700 font-medium text-sm mb-1">Employee</p>
//             <p className="text-gray-500 text-xs">ID: EMP-00000000</p>
//           </div>
//         </div>

//         {/* Navigation Menu */}
//         <nav className="flex-1 p-4 space-y-1">
//           {menuItems.map((item) => {
//             const Icon = item.icon;
//             const active = isActive(item.path);
//             return (
//               <button
//                 key={item.path}
//                 onClick={() => navigate(item.path)}
//                 className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-md transition-colors text-left ${
//                   active
//                     ? 'bg-blue-600 text-white'
//                     : 'text-gray-700 hover:bg-gray-100'
//                 }`}
//               >
//                 <Icon className="w-5 h-5 flex-shrink-0" />
//                 <span className="text-sm font-medium">{item.label}</span>
//               </button>
//             );
//           })}
//         </nav>

//         {/* Logout */}
//         <div className="p-4 border-t border-gray-200 mt-auto">
//           <button
//             onClick={handleLogout}
//             className="w-full flex items-center justify-end space-x-2 text-red-600 hover:text-red-700 font-medium text-sm"
//           >
//             <span>Logout</span>
//             <HiArrowRight className="w-4 h-4" />
//           </button>
//         </div>
//       </div>

//       {/* Sidebar Toggle Button (when closed) */}
//       {!sidebarOpen && (
//         <button
//           onClick={() => setSidebarOpen(true)}
//           className="fixed left-4 top-4 bg-blue-600 text-white p-2 rounded-lg shadow-lg z-50"
//         >
//           <HiMenu className="w-6 h-6" />
//         </button>
//       )}

//       {/* Main Content */}
//       <div className="flex-1 overflow-auto bg-gray-50">
//         <Outlet />
//       </div>
//     </div>
//   );
// }

// export default DashboardLayout;


import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  HiMenuAlt3, 
  HiX, 
  HiHome, 
  HiUser, 
  HiChartBar, 
  HiLogout,
  HiUsers
} from 'react-icons/hi'

import logo from '/Slogo.png';
import MyProfile from './MyProfile';
import DistributorPortfolio from './DistributorPortfolio';
import CustomersPortfolio from './CustomersPortfolio';
import Home from './Home';


function DashboardLayout() {
    const navigate = useNavigate()
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [activeMenu, setActiveMenu] = useState('Home')
    const [employeeData, setEmployeeData] = useState({
      name: 'QC Admin',
      id: 'QC001',
      photo: '/Slogo.png'
    })
  
    // Load employee data from localStorage
    useEffect(() => {
      const loadEmployeeData = () => {
        const saved = localStorage.getItem('qcProfile')
        if (saved) {
          const profile = JSON.parse(saved)
          setEmployeeData({
            name: `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'QC Admin',
            id: profile.employeeId || 'QC001',
            photo: '/Slogo.png'
          })
        }
      }
      loadEmployeeData()
      
      // Listen for profile update events
      const handleProfileUpdate = () => {
        loadEmployeeData()
      }
      window.addEventListener('qcProfileUpdated', handleProfileUpdate)
      
      // Also listen for storage changes (for cross-tab updates)
      window.addEventListener('storage', handleProfileUpdate)
      
      return () => {
        window.removeEventListener('qcProfileUpdated', handleProfileUpdate)
        window.removeEventListener('storage', handleProfileUpdate)
      }
    }, [])
  
    const menuItems = [
      { id: 'Home', label: 'Home', icon: HiHome },
      { id: 'My Profile', label: 'My Profile', icon: HiUser },
      { id: 'Distributor Portfolio', label: 'Distributor Portfolio', icon: HiChartBar },
      { id: 'Customers Portfolio', label: 'Customers Portfolio', icon: HiUsers },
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
  
          {/* Employee Info */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-col items-center space-y-3">
              <div className="relative">
                <img
                  src={employeeData.photo}
                  alt={employeeData.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-[#0A4DAD]"
                />
              </div>
              {sidebarOpen && (
                <div className="text-center w-full">
                  <h3 className="text-gray-900 font-semibold text-sm truncate">
                    {employeeData.name}
                  </h3>
                  <p className="text-gray-600 text-xs mt-1">
                    ID: {employeeData.id}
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
              <Home />
            ) : activeMenu === 'My Profile' ? (
              <MyProfile />
            ) : activeMenu === 'Distributor Portfolio' ? (
              <DistributorPortfolio />
            ) : activeMenu === 'Customers Portfolio' ? (
              <CustomersPortfolio />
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
  
  export default DashboardLayout

