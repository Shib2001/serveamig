import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { generateAgentId } from '../utils/idGenerator'

function Register() {
  const navigate = useNavigate()
  const location = useLocation()
  // Get onboardedBy from location state (passed when sales/agent onboards someone)
  const onboardedBy = location.state?.onboardedBy || null
  
  const [formData, setFormData] = useState({
    // Agent Basic Info
    firstName: '',
    lastName: '',
    city: '',
    email: '',
    password: '',
    aadharNumber: '',
    aadharPhoto: null,
    panNumber: '',
    panPhoto: null,
    // Bank Details
    bankName: '',
    holderName: '',
    branchName: '',
    ifscCode: '',
    accountNumber: '',
    cancelledChequePhoto: null,
    // Other
    passportPhoto: null,
    referCode: '',
    onboardedBy: onboardedBy // Store who is onboarding this agent
  })

  const handleChange = (e) => {
    if (e.target.type === 'file') {
      setFormData({
        ...formData,
        [e.target.name]: e.target.files[0]
      })
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      })
    }
  }

  // This function is no longer needed - using generateAgentId from utils

  // List of valid refer codes - in production, this would come from an API
  const validReferCodes = [
    'REF001', 'REF002', 'REF003', 'REF004', 'REF005',
    'AMIGO2024', 'AGENT2024', 'PARTNER2024'
  ]

  const isValidReferCode = (code) => {
    if (!code || code.trim() === '') return false
    return validReferCodes.includes(code.trim().toUpperCase())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate refer code - check if empty or doesn't match
    // if (!formData.referCode || formData.referCode.trim() === '') {
    //   alert('The mandatory code is required. Please contact our Amigo Support Team to get your refer code.')
    //   return
    // }
    
    // if (!isValidReferCode(formData.referCode)) {
    //   alert('The refer code does not match. Please contact our Amigo Support Team to get your valid refer code.')
    //   return
    // }
    
    // Generate agent ID based on who is onboarding
    let agentId
    try {
      if (formData.onboardedBy) {
        // Hierarchical ID (S001-P004, S001-P004-C006, etc.)
        agentId = generateAgentId(formData.onboardedBy)
      } else {
        // Self-registration - for now, require a sales person
        // In production, this would be handled differently
        alert('Please contact a sales person to onboard you as an agent.')
        return
      }
    } catch (error) {
      alert(error.message)
      return
    }
    
    // Convert file objects to data URLs for storage
    const profileData = { ...formData, agentId }
    
    // Process file uploads and create previews
    const processFile = (file) => {
      return new Promise((resolve) => {
        if (!file) {
          resolve(null)
          return
        }
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.readAsDataURL(file)
      })
    }

    // Process all photo files
    const aadharPhotoPreview = await processFile(formData.aadharPhoto)
    const panPhotoPreview = await processFile(formData.panPhoto)
    const cancelledChequePhotoPreview = await processFile(formData.cancelledChequePhoto)
    const passportPhotoPreview = await processFile(formData.passportPhoto)

    // Save to localStorage with previews
    const dataToSave = {
      ...profileData,
      aadharPhotoPreview,
      panPhotoPreview,
      cancelledChequePhotoPreview,
      passportPhotoPreview
    }
    
    // Remove file objects (can't store File objects in localStorage)
    delete dataToSave.aadharPhoto
    delete dataToSave.panPhoto
    delete dataToSave.cancelledChequePhoto
    delete dataToSave.passportPhoto
    
    // Store agent profile with unique key
    const agentKey = `agent_${agentId}`
    localStorage.setItem(agentKey, JSON.stringify(dataToSave))
    
    // Also store in agentProfile for backward compatibility (if it's the current user)
    // In production, this would be handled by the backend
    if (!onboardedBy || onboardedBy.startsWith('S')) {
      // If self-registered or onboarded by sales, also save as agentProfile
      localStorage.setItem('agentProfile', JSON.stringify(dataToSave))
    }
    
    // In production, you would send this data to your backend
    console.log('Form submitted:', dataToSave)
    navigate('/registration-success')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-gray-200">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Partner Onboarding</h2>
            <p className="text-gray-600">Please fill in all the required information</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Agent Basic Info Section */}
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-xl font-semibold text-[#F6C336] mb-6">Agent Basic Information</h3>
              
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                    placeholder="Enter your last name"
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                    placeholder="Enter your email address"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Create Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                    placeholder="Create a password"
                  />
                </div>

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
                    required
                    maxLength="12"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                    placeholder="Enter 12-digit Aadhar number"
                  />
                </div>

                <div>
                  <label htmlFor="aadharPhoto" className="block text-sm font-medium text-gray-700 mb-2">
                    Aadhar Photo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    id="aadharPhoto"
                    name="aadharPhoto"
                    onChange={handleChange}
                    required
                    accept="image/*"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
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
                    required
                    maxLength="10"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent uppercase"
                    placeholder="Enter PAN number"
                  />
                </div>

                <div>
                  <label htmlFor="panPhoto" className="block text-sm font-medium text-gray-700 mb-2">
                    PAN Photo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    id="panPhoto"
                    name="panPhoto"
                    onChange={handleChange}
                    required
                    accept="image/*"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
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
                    required
                    maxLength="11"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent uppercase"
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
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                    placeholder="Enter account number"
                  />
                </div>

                <div>
                  <label htmlFor="cancelledChequePhoto" className="block text-sm font-medium text-gray-700 mb-2">
                    Cancelled Cheque / Passbook <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    id="cancelledChequePhoto"
                    name="cancelledChequePhoto"
                    onChange={handleChange}
                    required
                    accept="image/*"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Other Details Section */}
            <div className="pb-6">
              <h3 className="text-xl font-semibold text-[#F6C336] mb-6">Additional Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="passportPhoto" className="block text-sm font-medium text-gray-700 mb-2">
                    Passport Size Photo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    id="passportPhoto"
                    name="passportPhoto"
                    onChange={handleChange}
                    required
                    accept="image/*"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="referCode" className="block text-sm font-medium text-gray-700 mb-2">
                    Refer Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="referCode"
                    name="referCode"
                    value={formData.referCode}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                    placeholder="Enter your refer code"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Don't have a code? Contact our Amigo Support Team to get your refer code.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="flex-1 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Register

