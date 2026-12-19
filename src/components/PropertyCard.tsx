import { Link } from 'react-router-dom'
import { MapPin, BedDouble, Bath, Maximize, CalendarDays } from 'lucide-react'

interface PropertyCardProps {
  id: string | number
  image: string
  title: string
  location: string
  price: string
  bedrooms: number
  bathrooms: number
  type: string
  status?: string
  updatedAt?: string
}

function PropertyCard({
  id,
  image,
  title,
  location,
  price,
  bedrooms,
  bathrooms,
  type,
  status,
  updatedAt,
}: PropertyCardProps) {
  const formattedStatus = status
    ? status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
    : ''

  const formattedDate = updatedAt && !Number.isNaN(Date.parse(updatedAt))
    ? new Intl.DateTimeFormat('en-NG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(updatedAt))
    : ''

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition">
      <div className="relative">
        <img
          src={image}
          alt={title}
          className="w-full h-56 object-cover"
        />

        <span className="absolute top-4 left-4 bg-green-900 text-white text-xs px-3 py-2 rounded-full">
          {type}
        </span>

        {formattedStatus && (
          <span className="absolute top-4 right-4 bg-white text-green-900 text-xs font-semibold px-3 py-2 rounded-full shadow-sm">
            Status: {formattedStatus}
          </span>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>

        <p className="text-gray-500 flex items-center gap-2 mt-2">
          <MapPin size={16} className="text-green-800" />
          {location}
        </p>

        <div className="flex items-center gap-4 mt-5 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <BedDouble size={17} /> {bedrooms} Beds
          </span>
          <span className="flex items-center gap-1">
            <Bath size={17} /> {bathrooms} Baths
          </span>
          <span className="flex items-center gap-1">
            <Maximize size={17} /> House
          </span>
        </div>

        {formattedDate && (
          <p className="flex items-center gap-2 mt-4 text-xs text-gray-500">
            <CalendarDays size={15} />
            Last updated: {formattedDate}
          </p>
        )}

        <div className="border-t mt-5 pt-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Listed rent</p>
            <p className="text-xl font-bold text-green-900">{price}</p>
          </div>

          <Link
            to={`/properties/${id}`}
            className="bg-green-900 text-white px-4 py-2 rounded-lg hover:bg-green-800"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  )
}

export default PropertyCard