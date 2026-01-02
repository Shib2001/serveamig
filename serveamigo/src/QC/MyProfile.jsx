// function MyProfile() {
//   return (
//     <div className="p-8 bg-gray-50 min-h-full">
//       <div className="flex justify-between items-start mb-8">
//         <div>
//           <h1 className="text-4xl font-bold text-black-900 mb-2">My Profile</h1>
//           <p className="text-gray-600">Manage your Employee profile information</p>
//         </div>
//         <button className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-6 py-2 rounded-lg transition duration-200">
//           Edit Profile
//         </button>
//       </div>

//       <div className="bg-white rounded-lg shadow-sm p-6">
//         <p className="text-gray-700">Profile content will be added here.</p>
//       </div>
//     </div>
//   );
// }

// export default MyProfile;



import { useState, useEffect } from 'react'
import { HiSave, HiX } from 'react-icons/hi'

function MyProfile() {
  // Load QC profile data from localStorage or use defaults
  const loadProfileData = () => {
    const saved = localStorage.getItem('qcProfile')
    if (saved) {
      const data = JSON.parse(saved)
      return data
    }
    return {
      employeeId: 'EMP-00000000',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      city: '',
      department: 'Quality Check',
      joiningDate: new Date().toISOString().split('T')[0]
    }
  }

  const [formData, setFormData] = useState(loadProfileData())
  const [isEditing, setIsEditing] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  // Check for changes
  useEffect(() => {
    const original = loadProfileData()
    const hasChanged = JSON.stringify(formData) !== JSON.stringify(original)
    setHasChanges(hasChanged)
  }, [formData])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSave = () => {
    localStorage.setItem('qcProfile', JSON.stringify(formData))
    window.dispatchEvent(new Event('qcProfileUpdated'))
    setIsEditing(false)
    setSaveMessage('Profile saved successfully!')
    setTimeout(() => setSaveMessage(''), 3000)
  }

  const handleCancel = () => {
    setFormData(loadProfileData())
    setIsEditing(false)
    setSaveMessage('')
  }

  const handleEdit = () => {
    setIsEditing(true)
    setSaveMessage('')
  }

  return (
    <div className="space-y-6">
      {/* Header with Save/Cancel buttons */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">My Profile</h2>
          <p className="text-gray-600 mt-1">Manage your Employee profile information</p>
        </div>
        <div className="flex items-center space-x-3">
          {saveMessage && (
            <span className="text-green-600 text-sm">{saveMessage}</span>
          )}
          {isEditing ? (
            <>
              <button
                onClick={handleCancel}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg transition-colors"
              >
                <HiX className="w-5 h-5" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleSave}
                disabled={!hasChanges}
                className="flex items-center space-x-2 px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <HiSave className="w-5 h-5" />
                <span>Save Changes</span>
              </button>
            </>
          ) : (
            <button
              onClick={handleEdit}
              className="px-4 py-2 bg-[#F6C336] hover:bg-[#f8d04a] text-gray-900 font-semibold rounded-lg transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200 space-y-8">
        {/* Employee ID - Read Only */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-xl font-semibold text-[#F6C336] mb-4">Employee Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Employee ID
              </label>
              <input
                type="text"
                value={formData.employeeId}
                disabled
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 opacity-75 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>
              <input
                type="text"
                value={formData.department}
                disabled
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 opacity-75 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-xl font-semibold text-[#F6C336] mb-6">Basic Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter your first name"
              />
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter your last name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email ID <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter your email address"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter your city"
              />
            </div>

            <div>
              <label htmlFor="joiningDate" className="block text-sm font-medium text-gray-700 mb-2">
                Joining Date
              </label>
              <input
                type="date"
                id="joiningDate"
                name="joiningDate"
                value={formData.joiningDate}
                disabled
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 opacity-75 cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyProfile

