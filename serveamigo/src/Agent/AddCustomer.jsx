import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HiArrowLeft, HiCheckCircle } from 'react-icons/hi'

function AddCustomer() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1) // 1: Basic details, 2: Plan selection, 3: Thank you
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    email: '',
    phoneNumber: '',
    town: '',
    planSelected: '',
    priceSelected: ''
  })

  const plans = [
    { id: 'uno', name: 'Uno', price: '499', image: '/Uno.png' },
    { id: 'smart', name: 'Smart', price: '2499', image: '/Smart.png' },
    { id: 'advantage', name: 'Advantage', price: '3499', image: '/Advantage.png' },
    { id: 'signature', name: 'Signature', price: '3999', image: '/Signature.png' }
  ]

  // Helper function to get plan features based on plan name
  const getPlanFeatures = (planName) => {
    const planFeatures = {
      'Uno': [
        'Complete claim support and renewal management assistance.',
        'Help with policy endorsements, corrections, and updates.',
        'Policy education & analysis to understand your coverage.',
        'Insurer coordination handled on your behalf.',
        'Secure digital locker for storing policy documents.',
        '24x7 emergency support for quick assistance.',
        'Manage 1 policy for self under single-owner coverage.'
      ],
      'Smart': [
        'All UNO features — claim, renewal, and endorsement management.',
        'Expert policy education, insurer coordination & guidance.',
        'Access to a digital locker for all family policies.',
        '24x7 emergency support and assistance during crises.',
        'Manage 2 to 5 policies conveniently from one account.',
        'Covers self, spouse, and parents.',
        'Eligible for Multi-Owner Family Coverage benefits.'
      ],
      'Advantage': [
        'Everything from SMART — claim, renewal, and endorsement support.',
        'Detailed policy analysis and guidance for smarter decisions.',
        'Insurer coordination & 24x7 emergency help at every step.',
        'Digital locker access for centralized policy storage.',
        'Manage 6 to 10 policies seamlessly.',
        'Covers self, spouse, parents, and grandparents.',
        'Comes with Multi-Owner Family Coverage for extended families.'
      ],
      'Signature': [
        'All ADVANTAGE benefits — claim, renewal & endorsement support.',
        'Full policy education, analysis, and insurer coordination.',
        'Secure digital locker and 24x7 emergency support.',
        'Manage 11 to 15 policies under one account.',
        'Covers self, spouse, kids (if not minor), parents, and in-laws.',
        'Designed for Multi-Owner Family Coverage with top-tier service.',
        'Offers dedicated premium assistance for faster resolutions.'
      ]
    }
    return planFeatures[planName] || []
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmitDetails = (e) => {
    e.preventDefault()
    setStep(2)
  }

  const handleBuyNow = (planId, price) => {
    setFormData({
      ...formData,
      planSelected: planId,
      priceSelected: price
    })
    setStep(3)
  }

  const handleBack = () => {
    if (step === 2) {
      setStep(1)
    } else {
      navigate(-1)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-gray-200">
          {/* Back Button */}
          <button
            onClick={handleBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
          >
            <HiArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>

          {step === 1 && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Add a Customer</h2>
                <p className="text-gray-600">Fill in the details</p>
              </div>

              <form onSubmit={handleSubmitDetails} className="space-y-6">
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
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                      placeholder="Enter full name"
                    />
                  </div>

                  <div>
                    <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      id="dateOfBirth"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Mail <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                      placeholder="Enter email address"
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
                      required
                      maxLength="10"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="town" className="block text-sm font-medium text-gray-700 mb-2">
                      Town <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="town"
                      name="town"
                      value={formData.town}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                      placeholder="Enter town"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold rounded-lg transition-colors"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Plan & Price</h2>
                <p className="text-gray-600">Select a plan and price for the customer</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="bg-white border-2 border-gray-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    {/* Product Image */}
                    <div className="w-full h-48 bg-gray-100 flex items-center justify-center p-4">
                      <img
                        src={plan.image}
                        alt={plan.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    
                    {/* Product Details */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                      <p className="text-2xl font-semibold text-[#0A4DAD] mb-4">₹{plan.price}</p>
                      
                      {/* Plan Features */}
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3">
                          Amigo {plan.name} Includes:
                        </h4>
                        <ul className="space-y-2">
                          {getPlanFeatures(plan.name).map((feature, index) => (
                            <li key={index} className="flex items-start space-x-2">
                              <HiCheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                              <span className="text-xs text-gray-600 leading-relaxed">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Buy Now Button */}
                      <button
                        onClick={() => handleBuyNow(plan.id, plan.price)}
                        className="w-full bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <div className="text-center py-12">
              <div className="mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Thank you for buying the plan</h2>
                <p className="text-gray-600 text-lg">Please add your policy for further process</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AddCustomer

