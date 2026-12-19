
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'
import { apiRequest } from '../services/api'

interface BackendProperty {
  id: string
  title: string
  property_type: string
  state: string
  lga: string
  area: string
  rent_amount: string | number
  rent_period: string
  bedrooms: number
  bathrooms: number
  status?: string
  updated_at?: string
  images?: {
    url?: string
    image_url?: string
  }[]
}

interface Pagination {
  page: number
  limit: number
  total: number
  total_pages: number
}

function Properties() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [properties, setProperties] = useState<BackendProperty[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)

  const [search, setSearch] = useState(() => searchParams.get('search') || '')
  const [propertyType, setPropertyType] = useState(() => searchParams.get('type') || 'All')
  const [budget, setBudget] = useState(() => searchParams.get('budget') || '')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const getBudgetRange = () => {
    switch (budget) {
      case 'below-500000':
        return { max_rent: 499999 }
      case '500000-1000000':
        return { min_rent: 500000, max_rent: 1000000 }
      case '1000000-2000000':
        return { min_rent: 1000001, max_rent: 2000000 }
      case 'above-2000000':
        return { min_rent: 2000001 }
      default:
        return {}
    }
  }

  useEffect(() => {
    let cancelled = false

    async function fetchProperties() {
      try {
        setLoading(true)
        setError('')

        const params = new URLSearchParams()

        if (search.trim()) {
          params.set('area', search.trim())
        }

        if (propertyType !== 'All') {
          params.set('property_type', propertyType)
        }

        const budgetRange = getBudgetRange()

        Object.entries(budgetRange).forEach(([key, value]) => {
          params.set(key, String(value))
        })

        params.set('limit', '50')

        // Fetch the first page to discover how many pages exist.
        params.set('page', '1')

        const firstResponse = await apiRequest(
          `/properties?${params.toString()}`
        )

        if (cancelled) return

        const firstData =
          firstResponse.data?.properties ?? firstResponse.data

        const firstPageProperties = Array.isArray(firstData)
          ? firstData
          : []

        const paginationData: Pagination | null =
          firstResponse.data?.pagination ?? null

        let allProperties = [...firstPageProperties]

        // Fetch the remaining pages when available.
        const totalPages = paginationData?.total_pages ?? 1

        if (totalPages > 1) {
          const remainingRequests = []

          for (let page = 2; page <= totalPages; page++) {
            const pageParams = new URLSearchParams(params)
            pageParams.set('page', String(page))

            remainingRequests.push(
              apiRequest(`/properties?${pageParams.toString()}`)
            )
          }

          const remainingResponses = await Promise.all(remainingRequests)

          if (cancelled) return

          remainingResponses.forEach((response) => {
            const pageData =
              response.data?.properties ?? response.data

            if (Array.isArray(pageData)) {
              allProperties = [...allProperties, ...pageData]
            }
          })
        }

        if (cancelled) return

        setProperties(allProperties)
        setPagination(paginationData)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load properties.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchProperties()

    return () => {
      cancelled = true
    }
  }, [search, propertyType, budget])

  useEffect(() => {
    const params = new URLSearchParams()

    if (search.trim()) params.set('search', search.trim())
    if (propertyType !== 'All') params.set('type', propertyType)
    if (budget) params.set('budget', budget)

    setSearchParams(params, { replace: true })
  }, [search, propertyType, budget, setSearchParams])

  const formatPrice = (amount: string | number) =>
    `₦${Number(amount).toLocaleString('en-NG')}`

  const formatPeriod = (period: string) => {
    const periods: Record<string, string> = {
      yearly: '/year',
      monthly: '/month',
      weekly: '/week',
      daily: '/day',
    }

    return periods[period?.toLowerCase()] || ''
  }

  const clearFilters = () => {
    setSearch('')
    setPropertyType('All')
    setBudget('')
    setSearchParams({})
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-10">
        <p className="text-green-800 font-semibold text-sm">
          FIND YOUR NEXT HOME
        </p>

        <h1 className="text-4xl font-bold text-gray-900 mt-2">
          Explore Properties
        </h1>

        <p className="text-gray-500 mt-3">
          Discover available apartments and houses across Nigeria.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search by property area..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full border rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-green-800"
          />
        </div>

        <select
          value={propertyType}
          onChange={(event) => setPropertyType(event.target.value)}
          className="border rounded-lg px-4 py-3 text-gray-600"
        >
          <option value="All">All Property Types</option>
          <option value="Apartment">Apartment</option>
          <option value="Flat">Flat</option>
          <option value="Self Contain">Self Contain</option>
          <option value="Detached Duplex">Detached Duplex</option>
        </select>

        <select
          value={budget}
          onChange={(event) => setBudget(event.target.value)}
          className="border rounded-lg px-4 py-3 text-gray-600"
        >
          <option value="">All Budgets</option>
          <option value="below-500000">Below ₦500k</option>
          <option value="500000-1000000">₦500k - ₦1m</option>
          <option value="1000000-2000000">₦1m - ₦2m</option>
          <option value="above-2000000">Above ₦2m</option>
        </select>

        <button
          type="button"
          onClick={clearFilters}
          className="border px-5 py-3 rounded-lg flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-50 transition"
        >
          <SlidersHorizontal size={18} />
          Clear Filters
        </button>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900">
          Available Properties
        </h2>

        <p className="text-gray-500 mt-2">
          {loading
            ? 'Loading properties...'
            : `Showing ${properties.length} matching properties${
                pagination
                  ? ` out of ${pagination.total} available properties`
                  : ''
              }`}
        </p>

        {loading && (
          <p className="text-center py-12 text-gray-500">
            Loading properties...
          </p>
        )}

        {error && (
          <p className="text-center py-12 text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && properties.length === 0 && (
          <p className="text-center py-12 text-gray-500">
            No properties match your search. Try another area or filter.
          </p>
        )}

        {!loading && !error && properties.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                id={property.id}
                image={
                  property.images?.[0]?.url ||
                  property.images?.[0]?.image_url ||
                  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900'
                }
                title={property.title}
                location={`${property.area}, ${property.lga}, ${property.state}`}
                price={`${formatPrice(property.rent_amount)} ${formatPeriod(property.rent_period)}`}
                bedrooms={property.bedrooms}
                bathrooms={property.bathrooms}
                type={property.property_type}
                status={property.status}
                updatedAt={property.updated_at}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Properties
