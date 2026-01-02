import { useState, useEffect } from 'react'
import { HiPaperClip, HiCheckCircle, HiClock, HiXCircle, HiEye, HiMail, HiPhone } from 'react-icons/hi'

function GetSupport() {
  const [formData, setFormData] = useState({
    subject: '',
    problem: '',
    document: null,
    documentPreview: null
  })
  const [queries, setQueries] = useState([])
  const [selectedQuery, setSelectedQuery] = useState(null)
  const [showForm, setShowForm] = useState(true)

  // Load queries from localStorage
  useEffect(() => {
    const savedQueries = localStorage.getItem('supportQueries')
    if (savedQueries) {
      setQueries(JSON.parse(savedQueries))
    }
  }, [])

  const handleChange = (e) => {
    if (e.target.type === 'file') {
      const file = e.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setFormData({
            ...formData,
            document: file,
            documentPreview: reader.result
          })
        }
        reader.readAsDataURL(file)
      }
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const newQuery = {
      id: `SUP-${Date.now()}`,
      subject: formData.subject,
      problem: formData.problem,
      document: formData.documentPreview,
      documentName: formData.document?.name || null,
      status: 'Pending',
      submittedAt: new Date().toISOString(),
      response: null,
      respondedAt: null
    }

    const updatedQueries = [newQuery, ...queries]
    setQueries(updatedQueries)
    localStorage.setItem('supportQueries', JSON.stringify(updatedQueries))

    // Reset form
    setFormData({
      subject: '',
      problem: '',
      document: null,
      documentPreview: null
    })

    // Show success message
    alert('Your support query has been submitted successfully! Query ID: ' + newQuery.id)
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Resolved':
        return <HiCheckCircle className="w-5 h-5 text-green-600" />
      case 'In Progress':
        return <HiClock className="w-5 h-5 text-yellow-600" />
      case 'Pending':
        return <HiClock className="w-5 h-5 text-gray-600" />
      case 'Closed':
        return <HiXCircle className="w-5 h-5 text-red-600" />
      default:
        return <HiClock className="w-5 h-5 text-gray-600" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-50 text-green-700 border-green-300'
      case 'In Progress':
        return 'bg-yellow-50 text-yellow-700 border-yellow-300'
      case 'Pending':
        return 'bg-gray-100 text-gray-600 border-gray-300'
      case 'Closed':
        return 'bg-red-50 text-red-700 border-red-300'
      default:
        return 'bg-gray-100 text-gray-600 border-gray-300'
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Get Support</h2>
          <p className="text-gray-600 mt-1">Submit your queries and track their status</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold rounded-lg transition-colors"
        >
          {showForm ? 'View All Queries' : 'Submit New Query'}
        </button>
      </div>

      {showForm ? (
        /* Submit Query Form */
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Submit a Support Query</h3>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
                placeholder="Brief description of your issue"
              />
            </div>

            <div>
              <label htmlFor="problem" className="block text-sm font-medium text-gray-700 mb-2">
                Describe Your Problem <span className="text-red-500">*</span>
              </label>
              <textarea
                id="problem"
                name="problem"
                value={formData.problem}
                onChange={handleChange}
                required
                rows="6"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent resize-none"
                placeholder="Please provide detailed information about your problem..."
              />
            </div>

            <div>
              <label htmlFor="document" className="block text-sm font-medium text-gray-700 mb-2">
                Upload Document (Optional)
              </label>
              {formData.documentPreview && (
                <div className="mb-3 p-3 bg-gray-100 rounded-lg border border-gray-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <HiPaperClip className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="text-gray-900 text-sm font-medium">{formData.document?.name}</p>
                        <p className="text-gray-600 text-xs">
                          {(formData.document?.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, document: null, documentPreview: null })}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  {formData.documentPreview.startsWith('data:image') && (
                    <div className="mt-3">
                      <img
                        src={formData.documentPreview}
                        alt="Preview"
                        className="max-w-xs h-32 object-contain rounded border border-gray-300"
                      />
                    </div>
                  )}
                </div>
              )}
              <input
                type="file"
                id="document"
                name="document"
                onChange={handleChange}
                accept="image/*,.pdf,.doc,.docx"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#0A4DAD] file:text-white hover:file:bg-[#0a5dd4] focus:outline-none focus:ring-2 focus:ring-[#0A4DAD] focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Supported formats: Images, PDF, DOC, DOCX (Max 5MB)
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold py-3 px-6 rounded-lg transition-colors shadow-lg hover:shadow-xl"
              >
                Submit Query
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormData({
                    subject: '',
                    problem: '',
                    document: null,
                    documentPreview: null
                  })
                }}
                className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-lg transition-colors"
              >
                Clear
              </button>
            </div>
          </form>

          {/* Contact Information */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Contact Us Directly</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a
                href="https://wa.me/9090989854"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                  <HiPhone className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">WhatsApp</p>
                  <p className="text-base font-semibold text-gray-900">+91 9090989854</p>
                </div>
              </a>
              <a
                href="mailto:help@serveamigo.com"
                className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[#0A4DAD] flex items-center justify-center">
                  <HiMail className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Email</p>
                  <p className="text-base font-semibold text-gray-900">help@serveamigo.com</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      ) : (
        /* Query List */
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Your Support Queries</h3>
          
          {queries.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No queries submitted yet</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 px-6 py-2 bg-[#0A4DAD] hover:bg-[#0a5dd4] text-white font-semibold rounded-lg transition-colors"
              >
                Submit Your First Query
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {queries.map((query) => (
                <div
                  key={query.id}
                  className="bg-gray-100 rounded-lg p-6 border border-gray-300 hover:border-gray-500 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">{query.subject}</h4>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(query.status)}`}>
                          {query.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">Query ID: {query.id}</p>
                      <p className="text-sm text-gray-600">
                        Submitted: {formatDate(query.submittedAt)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(query.status)}
                      <button
                        onClick={() => setSelectedQuery(selectedQuery?.id === query.id ? null : query)}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <HiEye className="w-5 h-5 text-gray-600 hover:text-gray-900" />
                      </button>
                    </div>
                  </div>

                  {selectedQuery?.id === query.id && (
                    <div className="mt-4 pt-4 border-t border-gray-300 space-y-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Problem Description:</h5>
                        <p className="text-gray-900 bg-gray-50 p-4 rounded-lg border border-gray-200">{query.problem}</p>
                      </div>

                      {query.document && (
                        <div>
                          <h5 className="text-sm font-medium text-gray-700 mb-2">Attached Document:</h5>
                          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            {query.document.startsWith('data:image') ? (
                              <img
                                src={query.document}
                                alt="Support Document"
                                className="max-w-full h-64 object-contain rounded border border-gray-300"
                              />
                            ) : (
                              <div className="flex items-center space-x-3">
                                <HiPaperClip className="w-6 h-6 text-gray-600" />
                                <div>
                                  <p className="text-gray-900 text-sm font-medium">{query.documentName || 'Document'}</p>
                                  <a
                                    href={query.document}
                                    download
                                    className="text-[#0A4DAD] hover:text-[#0a5dd4] text-sm"
                                  >
                                    Download Document
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {query.response ? (
                        <div>
                          <h5 className="text-sm font-medium text-gray-700 mb-2">Response:</h5>
                          <div className="bg-[#0A4DAD]/10 border border-[#0A4DAD]/30 p-4 rounded-lg">
                            <p className="text-gray-900 mb-2">{query.response}</p>
                            <p className="text-xs text-gray-600">
                              Responded: {formatDate(query.respondedAt)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-gray-100/50 border border-gray-300 p-4 rounded-lg">
                          <p className="text-gray-600 text-sm">
                            Your query is being reviewed. We'll respond soon.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default GetSupport

