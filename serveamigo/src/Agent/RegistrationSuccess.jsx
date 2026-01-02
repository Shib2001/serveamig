import { useNavigate } from 'react-router-dom'

function RegistrationSuccess() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md w-full border border-gray-200">
        <div className="flex flex-col items-center text-center space-y-6">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
            <svg
              className="w-12 h-12 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          {/* Success Message */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Registration Successful!</h2>
            <p className="text-gray-700 leading-relaxed">
              Thank you for registering with us. We will verify your documents and your account would be activated shortly.
            </p>
          </div>

          {/* Back Button */}
          <button
            onClick={() => navigate('/')}
            className="w-full bg-[#F6C336] hover:bg-[#f8d04a] text-gray-900 font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            Back to Welcome Page
          </button>
        </div>
      </div>
    </div>
  )
}

export default RegistrationSuccess

