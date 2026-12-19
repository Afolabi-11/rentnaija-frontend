import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PropertyCard from './PropertyCard'
import { apiRequest } from '../services/api'

interface BackendProperty {
  id: number | string
  title: string
  property_type: string
  state: string
  lga: string
  area: string
  rent_amount: number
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

function FeaturedProperties() {
  const [properties, setProperties] = useState<BackendProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchProperties() {
      try {
        const response = await apiRequest('/properties')
        const propertyData = response.data?.properties ?? response.data

        setProperties(
          Array.isArray(propertyData) ? propertyData.slice(0, 3) : []
        )
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load properties.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  const formatPrice = (amount: number) =>
    `₦${Number(amount).toLocaleString('en-NG')}`

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-green-800 font-semibold text-sm">
              EXPLORE HOMES
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
              Featured Properties
            </h2>

            <p className="text-gray-500 mt-3">
              Explore some of the properties available on RentNaija.
            </p>
          </div>

          <Link
            to="/properties"
            className="hidden md:block text-green-900 font-semibold"
          >
            View All Properties →
          </Link>
        </div>

        {loading && (
          <p className="text-center text-gray-500 py-10">
            Loading properties...
          </p>
        )}

        {error && (
          <p className="text-center text-red-600 py-10">
            {error}
          </p>
        )}

        {!loading && !error && properties.length === 0 && (
          <p className="text-center text-gray-500 py-10">
            No properties are currently available.
          </p>
        )}

        {!loading && !error && properties.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                price={`${formatPrice(property.rent_amount)} / ${property.rent_period || 'period not specified'}`}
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
    </section>
  )
}

export default FeaturedProperties