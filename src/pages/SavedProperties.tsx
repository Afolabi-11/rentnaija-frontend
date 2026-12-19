import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, MapPin, Trash2 } from 'lucide-react'
import { apiRequest } from '../services/api'

interface SavedProperty {
  id: string
  property_id: string
  saved_at: string
  property: {
    title: string
    area: string
    lga: string
    state: string
    rent_amount: string | number
    rent_period: string
    bedrooms?: number
    bathrooms?: number
    property_type?: string
    images?: { url?: string; image_url?: string }[]
  }
}

function SavedProperties() {
  const [items, setItems] = useState<SavedProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removing, setRemoving] = useState<string | null>(null)

  const loadSaved = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await apiRequest('/saved-properties')
      const data = response.data?.saved_properties ?? response.data
      setItems(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load saved properties.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadSaved() }, [loadSaved])

  async function removeSaved(propertyId: string) {
    try {
      setRemoving(propertyId)
      await apiRequest(`/saved-properties/${propertyId}`, { method: 'DELETE' })
      setItems(current => current.filter(item => item.property_id !== propertyId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove this saved property.')
    } finally {
      setRemoving(null)
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-green-800">YOUR SHORTLIST</p>
        <h2 className="mt-2 text-2xl font-bold text-green-950">Saved Properties</h2>
        <p className="mt-2 text-gray-500">Keep track of properties you may want to inspect.</p>
      </div>
      {loading && <p role="status" className="py-10 text-center text-gray-500">Loading your saved properties...</p>}
      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}<button type="button" onClick={() => void loadSaved()} className="ml-3 font-semibold underline">Retry</button></div>}
      {!loading && !error && items.length === 0 && <div className="rounded-xl border bg-white p-10 text-center"><Bookmark className="mx-auto text-green-800" size={32}/><h3 className="mt-4 font-semibold text-gray-900">No saved properties yet</h3><p className="mt-2 text-sm text-gray-500">Browse listings and save properties to find them here.</p><Link to="/properties" className="mt-5 inline-flex rounded-lg bg-green-900 px-5 py-3 font-semibold text-white">Explore properties</Link></div>}
      {!loading && items.length > 0 && <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map(item => {
        const property = item.property
        const image = property.images?.[0]?.url || property.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900'
        return <article key={item.id} className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <img src={image} alt={property.title} className="h-48 w-full object-cover"/>
          <div className="space-y-3 p-5">
            <h3 className="text-lg font-bold text-gray-900">{property.title}</h3>
            <p className="flex items-center gap-2 text-sm text-gray-500"><MapPin size={16}/>{property.area}, {property.lga}, {property.state}</p>
            <p className="font-bold text-green-900">₦{Number(property.rent_amount).toLocaleString('en-NG')} / {property.rent_period?.replace(/ly$/, '') || 'period'}</p>
            <div className="flex items-center justify-between border-t pt-4">
              <Link to={`/properties/${item.property_id}`} className="font-semibold text-green-900 underline">View property</Link>
              <button type="button" disabled={removing === item.property_id} onClick={() => void removeSaved(item.property_id)} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 disabled:opacity-50"><Trash2 size={16}/>{removing === item.property_id ? 'Removing...' : 'Remove'}</button>
            </div>
          </div>
        </article>
      })}</div>}
    </section>
  )
}

export default SavedProperties
