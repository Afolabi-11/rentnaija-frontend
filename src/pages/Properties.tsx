import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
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
  images?: { url?: string; image_url?: string }[]
}

interface Pagination {
  page: number
  limit: number
  total: number
  total_pages: number
}

const budgetRanges: Record<string, { min_rent?: number; max_rent?: number }> = {
  'below-500000': { max_rent: 499999 },
  '500000-1000000': { min_rent: 500000, max_rent: 1000000 },
  '1000000-2000000': { min_rent: 1000001, max_rent: 2000000 },
  'above-2000000': { min_rent: 2000001 },
}

function Properties() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [properties, setProperties] = useState<BackendProperty[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [keyword, setKeyword] = useState(() => searchParams.get('search') || '')
  const [state, setState] = useState(() => searchParams.get('state') || '')
  const [lga, setLga] = useState(() => searchParams.get('lga') || '')
  const [area, setArea] = useState(() => searchParams.get('area') || '')
  const [propertyType, setPropertyType] = useState(() => searchParams.get('property_type') || searchParams.get('type') || 'All')
  const [budget, setBudget] = useState(() => searchParams.get('budget') || '')
  const [rentPeriod, setRentPeriod] = useState(() => searchParams.get('rent_period') || 'yearly')
  const [bedrooms, setBedrooms] = useState(() => searchParams.get('bedrooms') || '')
  const [bathrooms, setBathrooms] = useState(() => searchParams.get('bathrooms') || '')
  const [sort, setSort] = useState(() => searchParams.get('sort') || 'newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function fetchProperties() {
      try {
        setLoading(true)
        setError('')
        const params = new URLSearchParams({ page: '1', limit: '50', sort })
        if (keyword.trim()) params.set('keyword', keyword.trim())
        if (state.trim()) params.set('state', state.trim())
        if (lga.trim()) params.set('lga', lga.trim())
        if (area.trim()) params.set('area', area.trim())
        if (propertyType !== 'All') params.set('property_type', propertyType)
        if (bedrooms) params.set('bedrooms', bedrooms)
        if (bathrooms) params.set('bathrooms', bathrooms)
        const range = budgetRanges[budget]
        if (range?.min_rent !== undefined) params.set('min_rent', String(range.min_rent))
        if (range?.max_rent !== undefined) params.set('max_rent', String(range.max_rent))
        params.set('rent_period', rentPeriod)

        const firstResponse = await apiRequest(`/properties?${params.toString()}`)
        if (cancelled) return
        const firstData = firstResponse.data?.properties ?? firstResponse.data
        let allProperties: BackendProperty[] = Array.isArray(firstData) ? firstData : []
        const pageInfo: Pagination | null = firstResponse.data?.pagination ?? null
        const totalPages = Math.max(1, Number(pageInfo?.total_pages || 1))

        if (totalPages > 1) {
          const responses = await Promise.all(Array.from({ length: totalPages - 1 }, (_, index) => {
            const pageParams = new URLSearchParams(params)
            pageParams.set('page', String(index + 2))
            return apiRequest(`/properties?${pageParams.toString()}`)
          }))
          if (cancelled) return
          for (const response of responses) {
            const data = response.data?.properties ?? response.data
            if (Array.isArray(data)) allProperties = allProperties.concat(data)
          }
        }
        if (!cancelled) {
          setProperties(allProperties)
          setPagination(pageInfo)
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load properties.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void fetchProperties()
    return () => { cancelled = true }
  }, [keyword, state, lga, area, propertyType, budget, rentPeriod, bedrooms, bathrooms, sort, retryKey])

  useEffect(() => {
    const params = new URLSearchParams()
    if (keyword.trim()) params.set('search', keyword.trim())
    if (state.trim()) params.set('state', state.trim())
    if (lga.trim()) params.set('lga', lga.trim())
    if (area.trim()) params.set('area', area.trim())
    if (propertyType !== 'All') params.set('property_type', propertyType)
    if (budget) params.set('budget', budget)
    params.set('rent_period', rentPeriod)
    if (bedrooms) params.set('bedrooms', bedrooms)
    if (bathrooms) params.set('bathrooms', bathrooms)
    if (sort !== 'newest') params.set('sort', sort)
    setSearchParams(params, { replace: true })
  }, [keyword, state, lga, area, propertyType, budget, rentPeriod, bedrooms, bathrooms, sort, setSearchParams])

  const clearFilters = () => {
    setKeyword(''); setState(''); setLga(''); setArea(''); setPropertyType('All')
    setBudget(''); setRentPeriod('yearly'); setBedrooms(''); setBathrooms(''); setSort('newest')
    setSearchParams({}, { replace: true })
  }
  const formatPrice = (amount: string | number) => `₦${Number(amount).toLocaleString('en-NG')}`
  const formatPeriod = (period: string) => ({ yearly: '/year', monthly: '/month', weekly: '/week', daily: '/day' }[period?.toLowerCase()] || '')
  const inputClass = 'w-full min-w-0 border rounded-lg px-3 py-3 text-sm text-gray-700 bg-white'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      <div className="mb-8 md:mb-10">
        <p className="text-green-800 font-semibold text-sm">FIND YOUR NEXT HOME</p>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">Explore Properties</h1>
        <p className="text-gray-500 mt-3">Search by state, LGA, neighbourhood, budget and property features.</p>
      </div>

      <form onSubmit={(event) => event.preventDefault()} className="bg-white rounded-xl shadow-sm border p-4 md:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="text-xs font-semibold text-gray-600">Keyword
          <input className={inputClass + ' mt-1'} value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Title or description" />
        </label>
        <label className="text-xs font-semibold text-gray-600">State
          <input className={inputClass + ' mt-1'} value={state} onChange={e => setState(e.target.value)} placeholder="e.g. Lagos" />
        </label>
        <label className="text-xs font-semibold text-gray-600">LGA
          <input className={inputClass + ' mt-1'} value={lga} onChange={e => setLga(e.target.value)} placeholder="e.g. Ikeja" />
        </label>
        <label className="text-xs font-semibold text-gray-600">Neighbourhood / Area
          <input className={inputClass + ' mt-1'} value={area} onChange={e => setArea(e.target.value)} placeholder="e.g. Lekki Phase 1" />
        </label>
        <label className="text-xs font-semibold text-gray-600">Property type
          <select className={inputClass + ' mt-1'} value={propertyType} onChange={e => setPropertyType(e.target.value)}>
            <option value="All">All property types</option><option value="Apartment">Apartment</option><option value="Flat">Flat</option><option value="Self Contain">Self Contain</option><option value="Detached Duplex">Detached Duplex</option><option value="Bungalow">Bungalow</option><option value="Terraced Duplex">Terraced Duplex</option><option value="Semi-Detached Duplex">Semi-Detached Duplex</option><option value="Land">Land</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-gray-600">Budget range
          <select className={inputClass + ' mt-1'} value={budget} onChange={e => setBudget(e.target.value)}><option value="">Any budget</option><option value="below-500000">Below ₦500k</option><option value="500000-1000000">₦500k – ₦1m</option><option value="1000000-2000000">₦1m – ₦2m</option><option value="above-2000000">Above ₦2m</option></select>
        </label>
        <label className="text-xs font-semibold text-gray-600">Rent period
          <select className={inputClass + ' mt-1'} value={rentPeriod} onChange={e => setRentPeriod(e.target.value)}><option value="yearly">Per year</option><option value="monthly">Per month</option><option value="weekly">Per week</option><option value="daily">Per day</option></select>
        </label>
        <label className="text-xs font-semibold text-gray-600">Minimum bedrooms
          <select className={inputClass + ' mt-1'} value={bedrooms} onChange={e => setBedrooms(e.target.value)}><option value="">Any</option>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n}{n===6?'+':''}</option>)}</select>
        </label>
        <label className="text-xs font-semibold text-gray-600">Minimum bathrooms
          <select className={inputClass + ' mt-1'} value={bathrooms} onChange={e => setBathrooms(e.target.value)}><option value="">Any</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}{n===5?'+':''}</option>)}</select>
        </label>
        <label className="text-xs font-semibold text-gray-600">Sort by
          <select className={inputClass + ' mt-1'} value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select>
        </label>
        <div className="flex items-end sm:col-span-2 lg:col-span-2 gap-2"><button type="button" onClick={clearFilters} className="w-full border px-4 py-3 rounded-lg flex items-center justify-center gap-2 text-gray-700 hover:bg-gray-50"><SlidersHorizontal size={17}/> Clear filters</button></div>
      </form>

      <div className="mt-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2"><div><h2 className="text-2xl font-bold text-gray-900">Available Properties</h2><p className="text-gray-500 mt-2">{loading ? 'Loading properties...' : `${properties.length} matching properties${pagination ? ` · ${pagination.total} total` : ''}`}</p></div></div>
        {loading && <p className="text-center py-12 text-gray-500" role="status">Loading properties...</p>}
        {error && <div className="text-center py-10" role="alert"><p className="text-red-600">{error}</p><button onClick={() => setRetryKey(value => value + 1)} className="mt-3 text-green-900 underline">Retry search</button></div>}
        {!loading && !error && properties.length === 0 && <p className="text-center py-12 text-gray-500">No properties match these filters. Try a wider location or budget.</p>}
        {!loading && !error && properties.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-7">{properties.map(property => <PropertyCard key={property.id} id={property.id} image={property.images?.[0]?.url || property.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900'} title={property.title} location={`${property.area}, ${property.lga}, ${property.state}`} price={`${formatPrice(property.rent_amount)} ${formatPeriod(property.rent_period)}`} bedrooms={property.bedrooms} bathrooms={property.bathrooms} type={property.property_type} status={property.status} updatedAt={property.updated_at}/>)}</div>}
      </div>
    </div>
  )
}

export default Properties
