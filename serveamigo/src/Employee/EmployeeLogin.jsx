import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function EmployeeLogin() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    department: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validate department selection
    if (!formData.department) {
      alert('Please select a department')
      return
    }

    // In production, you would validate credentials here
    // For now, just navigate based on department
    if (formData.department === 'sales') {
      navigate('/employee/sales/dashboard')
    } else if (formData.department === 'qc') {
      navigate('/employee/qc/dashboard')
    } else if (formData.department === 'admin') {
      navigate('/admin/dashboard')
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md w-full border border-gray-200">
        <div className="mb-6">
          <div className="flex items-center justify-center mb-4">
            <img 
              src="/Slogo.png" 
              alt="ServeAmigo Logo" 
              className="w-16 h-16 object-contain"
            />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">
            <span className="text-[#0A4DAD]">SERVE</span>
            <span className="text-[#F6C336]">AMIGO</span>
          </h2>
          <p className="text-gray-600 text-center">Employee Login</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email ID
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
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
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-2">
              Choose Department <span className="text-red-500">*</span>
            </label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
            >
              <option value="">Select Department</option>
              <option value="sales">Sales</option>
              <option value="qc">QC (Quality Control)</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/employee')}
            className="text-[#F6C336] hover:text-[#f8d04a] text-sm transition-colors"
          >
            ← Back to Welcome
          </button>
        </div>
      </div>
    </div>
  )
}

export default EmployeeLogin

