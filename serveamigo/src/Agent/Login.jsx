import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAgentLevel } from '../utils/agentUtils'

function Login() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [testMode, setTestMode] = useState(false)
  const [testAgentId, setTestAgentId] = useState('S002-P009')

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (testMode && testAgentId) {
      // Test mode: Create a profile with the specified agent ID
      const level = getAgentLevel(testAgentId)
      const profile = {
        agentId: testAgentId,
        firstName: level === 'parent' ? 'Parent' : level === 'child' ? 'Child' : 'Grandchild',
        lastName: 'Agent',
        email: formData.email || `${level}@example.com`,
        password: formData.password || 'test123'
      }
      localStorage.setItem('agentProfile', JSON.stringify(profile))
      
      // Navigate - dashboard will detect level and redirect if needed
      navigate('/dashboard')
      return
    }
    
    // Production mode: Validate credentials and load profile from backend
    // For now, check if agentProfile exists in localStorage
    const saved = localStorage.getItem('agentProfile')
    if (saved) {
      const profile = JSON.parse(saved)
      const level = getAgentLevel(profile.agentId)
      
      // Redirect based on agent level
      if (level === 'child') {
        navigate('/child/dashboard')
        return
      } else if (level === 'grandchild') {
        navigate('/grandchild/dashboard')
        return
      }
    }
    
    // Default to parent dashboard
    navigate('/dashboard')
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Login</h2>
          <p className="text-gray-600">Enter your credentials to access your dashboard</p>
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
              required={!testMode}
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
              required={!testMode}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
              placeholder="Enter your password"
            />
          </div>

          {/* Test Mode Toggle (for development/testing) */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={testMode}
                  onChange={(e) => setTestMode(e.target.checked)}
                  className="w-4 h-4 text-[#0A4DAD] border-gray-300 rounded focus:ring-[#0A4DAD]"
                />
                <span className="text-sm font-medium text-gray-700">Test Mode (Quick Login)</span>
              </label>
            </div>
            
            {testMode && (
              <div>
                <label htmlFor="testAgentId" className="block text-xs font-medium text-gray-700 mb-2">
                  Test Agent ID
                </label>
                <select
                  id="testAgentId"
                  value={testAgentId}
                  onChange={(e) => setTestAgentId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                >
                  <option value="S002-P009">Parent Agent (S002-P009)</option>
                  <option value="S002-P009-C001">Child Agent (S002-P009-C001)</option>
                  <option value="S002-P009-C001-GC001">Grandchild Agent (S002-P009-C001-GC001)</option>
                </select>
                <p className="mt-2 text-xs text-gray-600">
                  This will create a test profile with the selected Agent ID. Email and password are optional in test mode.
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            {testMode ? 'Quick Login (Test)' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/')}
            className="text-[#F6C336] hover:text-[#f8d04a] text-sm transition-colors"
          >
            ← Back to Welcome
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login

