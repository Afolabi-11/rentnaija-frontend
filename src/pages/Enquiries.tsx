
import { useEffect, useState } from 'react'
import {
  MessageSquare,
  Send,
  RefreshCw,
  Clock,
  Home,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import { apiRequest } from '../services/api'

interface Enquiry {
  id: string
  property_id: string
  property_title?: string
  seeker_id: string
  lister_id: string
  message: string
  phone?: string | null
  email?: string | null
  status: 'pending' | 'responded' | 'closed' | string
  lister_response: string | null
  responded_at: string | null
  created_at: string
  updated_at: string
}

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [responses, setResponses] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchEnquiries = async () => {
    try {
      setLoading(true)
      setError('')

      const result = await apiRequest('/enquiries/mine')

      setEnquiries(
        Array.isArray(result.data) ? result.data : []
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load enquiries.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEnquiries()
  }, [])

  const handleResponse = async (id: string) => {
    const message = responses[id]?.trim()

    if (!message || message.length < 2) {
      setError('Please enter a response before submitting.')
      return
    }

    if (message.length > 3000) {
      setError('Your response cannot exceed 3000 characters.')
      return
    }

    try {
      setSending(id)
      setError('')
      setSuccess('')

      const result = await apiRequest(`/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          lister_response: message,
        }),
      })

      const updatedEnquiry = result.data

      if (updatedEnquiry?.id) {
        setEnquiries(prev =>
          prev.map(enquiry =>
            enquiry.id === id
              ? {
                  ...enquiry,
                  ...updatedEnquiry,
                  lister_response:
                    updatedEnquiry.lister_response ?? message,
                  status: updatedEnquiry.status || 'responded',
                }
              : enquiry
          )
        )
      } else {
        await fetchEnquiries()
      }

      setResponses(prev => ({
        ...prev,
        [id]: '',
      }))

      setSuccess('Your response was submitted successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your response.'
      )
    } finally {
      setSending(null)
    }
  }

  const formatDate = (date: string | null) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available'
    }

    return parsedDate.toLocaleString('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'

      case 'responded':
        return 'bg-green-100 text-green-800'

      case 'closed':
        return 'bg-gray-100 text-gray-700'

      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  const pendingCount = enquiries.filter(
    enquiry => enquiry.status.toLowerCase() === 'pending'
  ).length

  const respondedCount = enquiries.filter(
    enquiry => enquiry.status.toLowerCase() === 'responded'
  ).length

  const closedCount = enquiries.filter(
    enquiry => enquiry.status.toLowerCase() === 'closed'
  ).length

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-950">
            Enquiries
          </h1>

          <p className="text-gray-500 mt-1">
            View and respond to enquiries about your properties.
          </p>
        </div>

        <button
          onClick={fetchEnquiries}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-200 p-4 text-green-700">
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          <p className="text-sm">{success}</p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-white rounded-xl border p-5">
          <p className="text-sm text-gray-500">
            Total enquiries
          </p>

          <p className="text-3xl font-bold text-green-950 mt-2">
            {enquiries.length}
          </p>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <p className="text-sm text-gray-500">
            Pending
          </p>

          <p className="text-3xl font-bold text-yellow-600 mt-2">
            {pendingCount}
          </p>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <p className="text-sm text-gray-500">
            Responded
          </p>

          <p className="text-3xl font-bold text-green-700 mt-2">
            {respondedCount}
          </p>

          <p className="text-xs text-gray-400 mt-1">
            Closed: {closedCount}
          </p>
        </div>

      </div>

      {/* Loading state */}
      {loading ? (
        <div className="bg-white rounded-xl border p-10 text-center text-gray-500">
          Loading enquiries...
        </div>

      ) : enquiries.length === 0 ? (

        /* Empty state */
        <div className="bg-white rounded-xl border p-10 text-center">
          <MessageSquare
            size={42}
            className="mx-auto text-gray-300 mb-4"
          />

          <h2 className="text-lg font-semibold text-gray-800">
            No enquiries yet
          </h2>

          <p className="text-gray-500 mt-2">
            Enquiries from people interested in your properties will appear here.
          </p>
        </div>

      ) : (

        /* Enquiry cards */
        <div className="space-y-5">

          {enquiries.map(enquiry => (

            <div
              key={enquiry.id}
              className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-5"
            >

              {/* Property and status */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                <div>
                  <div className="flex items-center gap-2 text-green-900">
                    <Home size={18} />

                    <h2 className="font-semibold">
                      {enquiry.property_title ||
                        `Property reference: ${enquiry.property_id}`}
                    </h2>
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    Enquiry ID: {enquiry.id}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize w-fit ${getStatusStyle(enquiry.status)}`}
                >
                  {enquiry.status}
                </span>

              </div>

              {/* Seeker message */}
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  Seeker's message
                </p>

                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {enquiry.message}
                </p>
              </div>

              {/* Contact information */}
              {(enquiry.phone || enquiry.email) && (
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500">
                  {enquiry.phone && (
                    <p>
                      Phone: {enquiry.phone}
                    </p>
                  )}

                  {enquiry.email && (
                    <p>
                      Email: {enquiry.email}
                    </p>
                  )}
                </div>
              )}

              {/* Submission date */}
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Clock size={14} />

                Received: {formatDate(enquiry.created_at)}
              </div>

              {/* Existing response */}
              {enquiry.lister_response ? (

                <div className="bg-green-50 border border-green-100 rounded-lg p-4">

                  <p className="text-sm font-semibold text-green-900 mb-2">
                    Your response
                  </p>

                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {enquiry.lister_response}
                  </p>

                  {enquiry.responded_at && (
                    <p className="text-xs text-gray-500 mt-3">
                      Responded: {formatDate(enquiry.responded_at)}
                    </p>
                  )}

                </div>

              ) : enquiry.status.toLowerCase() === 'closed' ? (

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">
                    This enquiry is closed and cannot be responded to here.
                  </p>
                </div>

              ) : (

                /* Response form */
                <div className="space-y-3">

                  <label className="block text-sm font-semibold text-gray-700">
                    Respond to this enquiry
                  </label>

                  <textarea
                    value={responses[enquiry.id] || ''}
                    onChange={e =>
                      setResponses(prev => ({
                        ...prev,
                        [enquiry.id]: e.target.value,
                      }))
                    }
                    rows={3}
                    maxLength={3000}
                    placeholder="Write your response to the seeker..."
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-green-700 focus:border-green-700 outline-none"
                  />

                  <div className="flex justify-between items-center gap-3">

                    <span className="text-xs text-gray-400">
                      {(responses[enquiry.id] || '').length}/3000
                    </span>

                    <button
                      onClick={() => handleResponse(enquiry.id)}
                      disabled={
                        sending === enquiry.id ||
                        !(responses[enquiry.id] || '').trim()
                      }
                      className="flex items-center gap-2 bg-green-900 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-green-800 disabled:opacity-50"
                    >
                      <Send size={15} />

                      {sending === enquiry.id
                        ? 'Sending...'
                        : 'Send Response'}
                    </button>

                  </div>

                </div>
              )}

            </div>

          ))}

        </div>
      )}

    </div>
  )
}