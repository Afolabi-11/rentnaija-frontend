
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  MapPin,
  BedDouble,
  Bath,
  Eye,
  Pencil,
  Home,
  RefreshCw,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import { apiRequest } from '../services/api'

interface PropertyImage {
  id?: string
  url?: string
  image_url?: string
}

interface Property {
  id: string
  title: string
  description: string
  property_type: string
  state: string
  lga: string
  area: string
  rent_amount: string | number
  rent_period: string
  bedrooms: number
  bathrooms: number
  status: string
  images: PropertyImage[]
  views_count: number
  property_reference?: string | null
  availability_confirmed_at?: string | null
  owner_id?: string
}

interface PropertiesResponse {
  data?: Property[]
  message?: string
}

const allowedTransitions: Record<string, string[]> = {
  draft: ['available', 'unavailable', 'deactivated'],
  available: ['unavailable', 'rented', 'deactivated'],
  unavailable: ['available', 'rented', 'deactivated'],
  rented: ['available', 'unavailable', 'deactivated'],
  deactivated: [],
}

function formatRent(amount: string | number, period: string) {
  const formatted = Number(amount).toLocaleString('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  })

  return `${formatted} / ${period}`
}

function formatStatus(status: string) {
  return status.replace(/_/g, ' ').replace(/\b\w/g, letter =>
    letter.toUpperCase()
  )
}

function MyProperties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedStatuses, setSelectedStatuses] = useState<
    Record<string, string>
  >({})
  const [updatingId, setUpdatingId] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [statusError, setStatusError] = useState('')
  const [agentIds, setAgentIds] = useState<Record<string,string>>({})
  const [agentBusy, setAgentBusy] = useState('')
  const [agentMessage, setAgentMessage] = useState('')

  async function fetchProperties() {
    try {
      setLoading(true)
      setError('')

      const response = await apiRequest(
        '/properties/mine'
      ) as PropertiesResponse

      setProperties(
        Array.isArray(response.data) ? response.data : []
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your properties.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProperties()
  }, [])

  async function handleStatusChange(property: Property) {
    const nextStatus = selectedStatuses[property.id]

    if (!nextStatus) {
      setStatusError('Please select a new listing status.')
      return
    }

    const permittedStatuses =
      allowedTransitions[property.status] || []

    if (!permittedStatuses.includes(nextStatus)) {
      setStatusError('This status change is not permitted.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to change "${property.title}" from ${formatStatus(property.status)} to ${formatStatus(nextStatus)}?`
    )

    if (!confirmed) return

    try {
      setUpdatingId(property.id)
      setStatusError('')
      setStatusMessage('')

      await apiRequest(`/properties/${property.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
        }),
      })

      setProperties(current =>
        current.map(item =>
          item.id === property.id
            ? { ...item, status: nextStatus }
            : item
        )
      )

      setSelectedStatuses(current => ({
        ...current,
        [property.id]: '',
      }))

      setStatusMessage(
        `${property.title} status updated to ${formatStatus(nextStatus)} successfully.`
      )
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Unable to update listing status.'
      )
    } finally {
      setUpdatingId('')
    }
  }

  async function confirmAvailability(property: Property) {
    if (!window.confirm(`Confirm that \"${property.title}\" is still available?`)) return
    try { setUpdatingId(property.id); setStatusError(''); setAgentMessage(''); await apiRequest(`/properties/${property.id}/confirm-availability`, { method: 'POST' }); setAgentMessage('Availability confirmation recorded.'); await fetchProperties() } catch (err) { setStatusError(err instanceof Error ? err.message : 'Unable to confirm availability.') } finally { setUpdatingId('') }
  }

  async function authorizeAgent(property: Property, revoke = false) {
    const agentId = agentIds[property.id]?.trim()
    if (!agentId) { setStatusError('Enter the agent account UUID first.'); return }
    if (!window.confirm(`${revoke ? 'Revoke' : 'Grant'} this agent access to ${property.title}?`)) return
    try { setAgentBusy(property.id); setStatusError(''); setAgentMessage(''); await apiRequest(`/properties/${property.id}/agents/${agentId}/authorization`, { method: revoke ? 'DELETE' : 'POST' }); setAgentMessage(revoke ? 'Agent authorization revoked.' : 'Agent authorized for this property.'); setAgentIds(p=>({...p,[property.id]:''})) } catch (err) { setStatusError(err instanceof Error ? err.message : 'Unable to update agent authorization.') } finally { setAgentBusy('') }
  }

  const availableCount = properties.filter(
    property => property.status === 'available'
  ).length

  const draftCount = properties.filter(
    property => property.status === 'draft'
  ).length

  const deactivatedCount = properties.filter(
    property => property.status === 'deactivated'
  ).length

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Properties
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor your property listings.
          </p>
        </div>

        <Link
          to="/dashboard/properties/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          Add Property
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Properties', value: properties.length },
          { label: 'Available', value: availableCount },
          { label: 'Drafts', value: draftCount },
          { label: 'Deactivated', value: deactivatedCount },
        ].map(item => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-green-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {statusMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          {statusMessage}
        </div>
      )}

      {agentMessage && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">{agentMessage}</div>}

      {statusError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {statusError}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center rounded-xl border bg-white py-16">
          <RefreshCw className="animate-spin text-green-900" size={28} />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={fetchProperties}
            className="mt-4 rounded-lg bg-green-900 px-4 py-2 text-sm text-white"
          >
            Try Again
          </button>
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <Home className="mx-auto text-gray-400" size={40} />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No properties yet
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Start by adding your first property listing.
          </p>
          <Link
            to="/dashboard/properties/new"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white"
          >
            <Plus size={18} />
            Add Your First Property
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {properties.map(property => {
            const permittedStatuses =
              allowedTransitions[property.status] || []

            return (
              <article
                key={property.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="relative h-52 bg-gray-100">
                  {property.images?.[0]?.url ||
                  property.images?.[0]?.image_url ? (
                    <img
                      src={
                        property.images[0].url ||
                        property.images[0].image_url
                      }
                      alt={property.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <Home size={48} />
                    </div>
                  )}

                  <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow">
                    {formatStatus(property.status)}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-green-800">
                      {property.property_type}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-gray-900">
                      {property.title}
                    </h2>

                    <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                      <MapPin size={15} />
                      {[property.area, property.lga, property.state]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>

                  <p className="text-lg font-bold text-green-900">
                    {formatRent(
                      property.rent_amount,
                      property.rent_period
                    )}
                  </p>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <BedDouble size={17} />
                      {property.bedrooms} Bedrooms
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath size={17} />
                      {property.bathrooms} Bathrooms
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye size={17} />
                      {property.views_count} Views
                    </span>
                  </div>

                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <p className="text-xs text-gray-400">
                      {property.property_reference || 'No reference assigned'}
                    </p>

                    {permittedStatuses.length > 0 ? (
                      <div className="space-y-2">
                        <label
                          htmlFor={`status-${property.id}`}
                          className="block text-sm font-semibold text-gray-700"
                        >
                          Change Listing Status
                        </label>

                        <div className="flex flex-col gap-2 sm:flex-row">
                          <select
                            id={`status-${property.id}`}
                            value={selectedStatuses[property.id] || ''}
                            onChange={event => {
                              setSelectedStatuses(current => ({
                                ...current,
                                [property.id]: event.target.value,
                              }))
                              setStatusError('')
                              setStatusMessage('')
                            }}
                            disabled={updatingId === property.id}
                            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-800"
                          >
                            <option value="">Select new status</option>
                            {permittedStatuses.map(status => (
                              <option key={status} value={status}>
                                {formatStatus(status)}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => handleStatusChange(property)}
                            disabled={
                              !selectedStatuses[property.id] ||
                              updatingId === property.id
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {updatingId === property.id ? (
                              <>
                                <RefreshCw size={15} className="animate-spin" />
                                Updating...
                              </>
                            ) : (
                              'Update Status'
                            )}
                          </button>
                        </div>

                        {selectedStatuses[property.id] === 'available' && (
                          <p className="text-xs text-amber-700">
                            Publishing requires an approved lister profile.
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        This listing is deactivated and cannot change status.
                      </p>
                    )}

                    <div className="border-t border-gray-100 pt-3 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-gray-500">Availability last confirmed: {property.availability_confirmed_at ? new Date(property.availability_confirmed_at).toLocaleDateString() : 'Not confirmed'}</span>{property.status === 'available' && <button type="button" disabled={updatingId===property.id} onClick={()=>void confirmAvailability(property)} className="text-xs rounded-lg border px-3 py-2">Confirm availability</button>}</div>
                      {JSON.parse(localStorage.getItem('rentnaija_user')||'{}').role === 'landlord' && <div className="rounded-lg bg-gray-50 p-3 space-y-2"><p className="text-sm font-semibold">Agent authorization</p><input className="w-full border rounded-lg p-2 text-sm" placeholder="Verified agent user UUID" value={agentIds[property.id]||''} onChange={e=>setAgentIds(p=>({...p,[property.id]:e.target.value}))}/><div className="flex gap-2"><button type="button" disabled={agentBusy===property.id} onClick={()=>void authorizeAgent(property)} className="rounded-lg bg-green-900 text-white px-3 py-2 text-xs">Authorize agent</button><button type="button" disabled={agentBusy===property.id} onClick={()=>void authorizeAgent(property,true)} className="rounded-lg border px-3 py-2 text-xs">Revoke authorization</button></div><p className="text-xs text-gray-500">Authorization is property-specific. The agent must be verified and have an approved authorised-agent profile.</p></div>}
                    </div>

                    <div className="flex justify-end border-t border-gray-100 pt-3">
                      <Link
                        to={`/dashboard/properties/${property.id}/edit`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-green-900 px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-50"
                      >
                        <Pencil size={15} />
                        Edit Property
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyProperties