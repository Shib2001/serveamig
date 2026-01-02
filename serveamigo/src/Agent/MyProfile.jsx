import { useState, useEffect } from 'react'
import { HiSave, HiX } from 'react-icons/hi'

// MyProfile component

function MyProfile() {
  // Generate random agent ID if not exists
  const generateAgentId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let result = 'AG-'
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  // Load profile data from localStorage or use defaults
  const loadProfileData = () => {
    const saved = localStorage.getItem('agentProfile')
    if (saved) {
      const data = JSON.parse(saved)
      // Ensure agentId exists
      if (!data.agentId) {
        data.agentId = generateAgentId()
      }
      return data
    }
    return {
      agentId: generateAgentId(),
      fullName: '',
      phoneNumber: '',
      city: '',
      email: '',
      password: '',
      aadharNumber: '',
      aadharPhoto: null,
      aadharPhotoFileName: '',
      panNumber: '',
      panPhoto: null,
      panPhotoFileName: '',
      bankName: '',
      holderName: '',
      branchName: '',
      ifscCode: '',
      accountNumber: '',
      cancelledChequePassbookPhoto: null,
      cancelledChequePassbookPhotoFileName: '',
      passportPhoto: null,
      passportPhotoFileName: '',
      referCode: ''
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
    if (e.target.type === 'file') {
      const file = e.target.files[0]
      if (file) {
        setFormData({
          ...formData,
          [e.target.name]: file,
          [`${e.target.name}FileName`]: file.name
        })
      }
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      })
    }
  }

  const handleSave = () => {
    // Save to localStorage (in production, this would be an API call)
    const dataToSave = { ...formData }
    // Remove file objects and keep only file names for localStorage
    Object.keys(dataToSave).forEach(key => {
      if (key.includes('Photo') && !key.includes('FileName') && dataToSave[key] instanceof File) {
        // Keep the file name, remove the file object
        delete dataToSave[key]
      }
    })
    localStorage.setItem('agentProfile', JSON.stringify(dataToSave))
    
    // Dispatch custom event to notify dashboard of profile update
    window.dispatchEvent(new Event('profileUpdated'))
    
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
          <p className="text-gray-600 mt-1">Manage your personal information</p>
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
        {/* Agent ID - Read Only */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-xl font-semibold text-[#F6C336] mb-4">Agent Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agent ID
              </label>
              <input
                type="text"
                value={formData.agentId}
                disabled
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 opacity-75 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Agent Basic Info Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-xl font-semibold text-[#F6C336] mb-6">Basic Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                disabled={!isEditing}
                required
                maxLength="10"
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
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              {isEditing ? (
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                  placeholder="Enter your password"
                />
              ) : (
                <div className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-600">
                  ••••••••
                </div>
              )}
            </div>

            <div>
              <label htmlFor="passportPhoto" className="block text-sm font-medium text-gray-700 mb-2">
                Passport Size Photo <span className="text-red-500">*</span>
              </label>
              {formData.passportPhotoFileName && (
                <div className="mb-3 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900">
                  <span className="text-sm">{formData.passportPhotoFileName}</span>
                </div>
              )}
              <input
                type="file"
                id="passportPhoto"
                name="passportPhoto"
                onChange={handleChange}
                disabled={!isEditing}
                accept="image/*"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Document Details Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-xl font-semibold text-[#F6C336] mb-6">Document Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="aadharNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Aadhar Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="aadharNumber"
                name="aadharNumber"
                value={formData.aadharNumber}
                onChange={handleChange}
                disabled={!isEditing}
                required
                maxLength="12"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter 12-digit Aadhar number"
              />
            </div>

            <div>
              <label htmlFor="aadharPhoto" className="block text-sm font-medium text-gray-700 mb-2">
                Aadhar Photo <span className="text-red-500">*</span>
              </label>
              {formData.aadharPhotoFileName && (
                <div className="mb-3 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900">
                  <span className="text-sm">{formData.aadharPhotoFileName}</span>
                </div>
              )}
              <input
                type="file"
                id="aadharPhoto"
                name="aadharPhoto"
                onChange={handleChange}
                disabled={!isEditing}
                accept="image/*"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="panNumber" className="block text-sm font-medium text-gray-700 mb-2">
                PAN Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="panNumber"
                name="panNumber"
                value={formData.panNumber}
                onChange={handleChange}
                disabled={!isEditing}
                required
                maxLength="10"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter PAN number"
              />
            </div>

            <div>
              <label htmlFor="panPhoto" className="block text-sm font-medium text-gray-700 mb-2">
                PAN Photo <span className="text-red-500">*</span>
              </label>
              {formData.panPhotoFileName && (
                <div className="mb-3 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900">
                  <span className="text-sm">{formData.panPhotoFileName}</span>
                </div>
              )}
              <input
                type="file"
                id="panPhoto"
                name="panPhoto"
                onChange={handleChange}
                disabled={!isEditing}
                accept="image/*"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Bank Details Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-xl font-semibold text-[#F6C336] mb-6">Bank Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="bankName" className="block text-sm font-medium text-gray-700 mb-2">
                Bank Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="bankName"
                name="bankName"
                value={formData.bankName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter bank name"
              />
            </div>

            <div>
              <label htmlFor="holderName" className="block text-sm font-medium text-gray-700 mb-2">
                Account Holder Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="holderName"
                name="holderName"
                value={formData.holderName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter account holder name"
              />
            </div>

            <div>
              <label htmlFor="branchName" className="block text-sm font-medium text-gray-700 mb-2">
                Branch Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="branchName"
                name="branchName"
                value={formData.branchName}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter branch name"
              />
            </div>

            <div>
              <label htmlFor="ifscCode" className="block text-sm font-medium text-gray-700 mb-2">
                IFSC Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="ifscCode"
                name="ifscCode"
                value={formData.ifscCode}
                onChange={handleChange}
                disabled={!isEditing}
                required
                maxLength="11"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter IFSC code"
              />
            </div>

            <div>
              <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Account Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="accountNumber"
                name="accountNumber"
                value={formData.accountNumber}
                onChange={handleChange}
                disabled={!isEditing}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter account number"
              />
            </div>

            <div>
              <label htmlFor="cancelledChequePassbookPhoto" className="block text-sm font-medium text-gray-700 mb-2">
                Cancelled Cheque/Passbook Photo <span className="text-red-500">*</span>
              </label>
              {formData.cancelledChequePassbookPhotoFileName && (
                <div className="mb-3 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900">
                  <span className="text-sm">{formData.cancelledChequePassbookPhotoFileName}</span>
                </div>
              )}
              <input
                type="file"
                id="cancelledChequePassbookPhoto"
                name="cancelledChequePassbookPhoto"
                onChange={handleChange}
                disabled={!isEditing}
                accept="image/*"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div>
          <h3 className="text-xl font-semibold text-[#F6C336] mb-6">Additional Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="referCode" className="block text-sm font-medium text-gray-700 mb-2">
                Refer Code <span className="text-gray-500 text-xs">(Optional)</span>
              </label>
              <input
                type="text"
                id="referCode"
                name="referCode"
                value={formData.referCode}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter refer code if any"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyProfile

