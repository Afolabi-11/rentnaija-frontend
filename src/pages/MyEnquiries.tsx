
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  Building2,
  CalendarDays,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { apiRequest } from '../services/api'

interface Enquiry {
  id: string
  property_id: string
  lister_id?: string
  property_title?: string
  message: string
  status: 'pending' | 'responded' | 'closed' | string
  lister_response?: string | null
  responded_at?: string | null
  created_at: string
  updated_at?: string
}

interface ApiResponse {
  data?: Enquiry[]
  message?: string
}

function MyEnquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [blockingId, setBlockingId] = useState('')

  const fetchEnquiries = async () => {
    try {
      setLoading(true)
      setError('')

      const response: ApiResponse = await apiRequest('/enquiries/mine')

      setEnquiries(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your enquiries.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEnquiries()
  }, [])

  const blockLister = async (userId?: string) => { if (!userId || !window.confirm('Block this property lister? This will prevent further interaction where the backend enforces blocking.')) return; try { setBlockingId(userId); await apiRequest('/users/blocks',{method:'POST',body:JSON.stringify({blocked_user_id:userId})}); setError('Lister blocked successfully.')} catch(err) { setError(err instanceof Error?err.message:'Unable to block lister.')} finally {setBlockingId('')} }

  const withdraw = async (id: string) => {
    if (!window.confirm('Withdraw this pending enquiry?')) return
    try { setUpdatingId(id); setError(''); await apiRequest(`/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify({}) }); await fetchEnquiries() }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to withdraw enquiry.') }
    finally { setUpdatingId('') }
  }

  const pendingCount = enquiries.filter(
    (item) => item.status === 'pending'
  ).length

  const respondedCount = enquiries.filter(
    (item) => item.status === 'responded'
  ).length

  const closedCount = enquiries.filter(
    (item) => item.status === 'closed'
  ).length

  const formatDate = (date: string) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'responded':
        return 'bg-green-100 text-green-700'

      case 'closed':
        return 'bg-gray-100 text-gray-600'

      default:
        return 'bg-yellow-100 text-yellow-700'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'responded':
        return <CheckCircle size={15} />

      case 'closed':
        return <XCircle size={15} />

      default:
        return <Clock size={15} />
    }
  }

  return (
    <div className="space-y-8">
      {}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#07584F]">
            Seeker Dashboard
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            My Enquiries
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Track your property enquiries and view responses from landlords
            and agents.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchEnquiries}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Enquiries</p>
            <div className="rounded-lg bg-[#07584F]/10 p-2 text-[#07584F]">
              <MessageSquare size={19} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-gray-900">
            {enquiries.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Pending</p>
            <div className="rounded-lg bg-yellow-100 p-2 text-yellow-700">
              <Clock size={19} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-gray-900">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Responded</p>
            <div className="rounded-lg bg-green-100 p-2 text-green-700">
              <CheckCircle size={19} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-gray-900">
            {respondedCount}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Closed</p>
            <div className="rounded-lg bg-gray-100 p-2 text-gray-600">
              <XCircle size={19} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-gray-900">
            {closedCount}
          </p>
        </div>
      </div>

      {}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={fetchEnquiries}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            Enquiry History
          </h2>

          <Link
            to="/properties"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#07584F] hover:underline"
          >
            Browse properties
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-100 bg-white py-16 text-center shadow-sm">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-[#07584F]"
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading your enquiries...
            </p>
          </div>
        ) : enquiries.length === 0 ? (
          <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#07584F]/10 text-[#07584F]">
              <MessageSquare size={26} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              No enquiries yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              When you contact a landlord or agent about a property, your
              enquiry and their response will appear here.
            </p>

            <Link
              to="/properties"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#07584F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064940]"
            >
              Explore properties
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {enquiries.map((enquiry) => (
              <div
                key={enquiry.id}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="p-5 sm:p-6">
                  {}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-[#07584F]/10 p-3 text-[#07584F]">
                        <Building2 size={21} />
                      </div>

                      <div>
                        <h3 className="font-bold text-gray-900">
                          {enquiry.property_title ||
                            'Property enquiry'}
                        </h3>

                        <p className="mt-1 text-xs text-gray-400">
                          Property reference: {enquiry.property_id}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                        enquiry.status
                      )}`}
                    >
                      {getStatusIcon(enquiry.status)}
                      {enquiry.status}
                    </span>
                  </div>

                  {}
                  <div className="mt-5 flex items-center gap-2 text-xs text-gray-500">
                    <CalendarDays size={15} />
                    Submitted {formatDate(enquiry.created_at)}
                  </div>

                  {}
                  <div className="mt-5 rounded-lg bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                      Your message
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                      {enquiry.message}
                    </p>
                  </div>

                  {}
                  {enquiry.lister_response ? (
                    <div className="mt-4 rounded-lg border border-green-100 bg-green-50 p-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle
                          size={16}
                          className="text-green-700"
                        />

                        <p className="text-xs font-bold uppercase tracking-wide text-green-800">
                          Landlord / Agent Response
                        </p>
                      </div>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-green-900">
                        {enquiry.lister_response}
                      </p>

                      {enquiry.responded_at && (
                        <p className="mt-3 text-xs text-green-700">
                          Responded on {formatDate(enquiry.responded_at)}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-lg border border-yellow-100 bg-yellow-50 p-4">
                      <div className="flex items-center gap-2 text-yellow-800">
                        <Clock size={16} />
                        <p className="text-sm font-semibold">
                          Awaiting response
                        </p>
                      </div>

                      <p className="mt-1 text-xs leading-5 text-yellow-700">
                        The landlord or agent has not responded to this
                        enquiry yet.
                      </p>
                    </div>
                  )}

                  {}
                  <div className="mt-5 border-t border-gray-100 pt-4 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={`/properties/${enquiry.property_id}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#07584F] hover:underline"
                    >
                      View property
                      <ArrowRight size={16} />
                    </Link>
                    {enquiry.status === 'pending' && <button type="button" onClick={()=>void withdraw(enquiry.id)} disabled={updatingId===enquiry.id} className="text-sm font-semibold text-red-700 disabled:opacity-50">{updatingId===enquiry.id?'Withdrawing...':'Withdraw enquiry'}</button>}
                    {enquiry.lister_id && <button type="button" disabled={blockingId===enquiry.lister_id} onClick={()=>void blockLister(enquiry.lister_id)} className="text-sm text-red-700">{blockingId===enquiry.lister_id?'Blocking...':'Block lister'}</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyEnquiries