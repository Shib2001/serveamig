import { useNavigate } from "react-router-dom";
import { FiUser, FiTrendingUp, FiShield, FiBriefcase } from "react-icons/fi";

export default function EmployeeWelcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Section - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-white items-center justify-center p-12">
        <div className="max-w-lg">
          {/* Logo */}
          <div className="mb-8">
            <img
              src="/Slogo.png"
              alt="ServeAmigo Logo"
              className="w-20 h-20 rounded-full shadow-lg border-4 mb-4"
              style={{ borderColor: '#0A4DAD' }}
            />
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-black leading-tight">
            Employee Portal - Manage your work efficiently
          </h1>

          {/* Key Highlights */}
          <div className="mt-12">
            <h2 className="text-xl font-semibold mb-6 text-[#F6C336]">
              KEY HIGHLIGHTS
            </h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <FiBriefcase className="w-6 h-6 text-[#0A4DAD]" />
                </div>
                <div>
                  <p className="text-black text-lg">
                    Access Sales and QC dashboards from one place
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <FiTrendingUp className="w-6 h-6 text-[#0A4DAD]" />
                </div>
                <div>
                  <p className="text-black text-lg">
                    Track performance and analytics
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  <FiShield className="w-6 h-6 text-[#0A4DAD]" />
                </div>
                <div>
                  <p className="text-black text-lg">
                    Secure employee portal access
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section - Action Buttons */}
      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-2xl">
            <div className="mb-8">
              <p className="text-gray-500 text-sm mb-2 uppercase tracking-wide">Welcome</p>
              <h2 className="text-3xl font-bold text-black mb-3">
                Employee Portal
              </h2>
              <p className="text-gray-600 text-sm">
                Choose an option to access your employee dashboard.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <button
                onClick={() => navigate("/employee/login")}
                className="w-full py-3 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white rounded-lg font-semibold text-lg shadow-md transition-all duration-200 flex items-center justify-center gap-2"
              >
                <span>Login to Dashboard</span>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
              <button
                onClick={() => navigate("/employee/register")}
                className="w-full py-3 bg-[#F6C336] hover:bg-[#f8d04a] text-black rounded-lg font-semibold text-lg shadow-md transition-all duration-200"
              >
                Register as Employee
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-gray-500 text-sm">
            <p>
              © {new Date().getFullYear()} ServeAmigo. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

