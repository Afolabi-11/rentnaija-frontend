import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin } from 'lucide-react'

function Hero() {
  const navigate = useNavigate()

  const [location, setLocation] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [budget, setBudget] = useState('')
  const [rentPeriod, setRentPeriod] = useState('yearly')

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const params = new URLSearchParams()

    if (location.trim()) {
      const parts = location.split(',').map(part => part.trim()).filter(Boolean)
      if (parts.length >= 2) {
        params.set('area', parts[0])
        params.set('state', parts.slice(1).join(', '))
      } else {
        params.set('area', location.trim())
      }
    }

    if (propertyType) {
      params.set('type', propertyType)
    }

    params.set('rent_period', rentPeriod)
    if (budget) params.set('budget', budget)

    navigate(`/properties?${params.toString()}`)
  }

  return (
    <section className="bg-[#F8F7F2]">
      <div className="max-w-7xl mx-auto px-6 py-20">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          {}
          <div>
            <span className="text-green-800 font-semibold text-sm">
              FIND YOUR NEXT HOME
            </span>

            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mt-4 leading-tight">
              Find a place
              <span className="text-green-800"> you'll love </span>
              to call home.
            </h1>

            <p className="text-gray-600 mt-6 text-lg leading-relaxed">
              Discover available property listings across Nigeria, with clearer
              rent details and lister verification information.
            </p>

            {}
            <form
              onSubmit={handleSearch}
              className="bg-white shadow-lg rounded-xl p-4 mt-8"
            >

              {}
              <div className="flex items-center gap-3 border-b pb-4">
                <MapPin className="text-green-800" />

                <input
                  type="text"
                  placeholder="Enter location e.g. Lekki, Lagos"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  className="w-full outline-none text-gray-700"
                />
              </div>

              {}
              <div className="grid grid-cols-2 gap-3 mt-4">

                <select
                  value={propertyType}
                  onChange={(event) => setPropertyType(event.target.value)}
                  className="border rounded-lg p-3 text-gray-600"
                >
                  <option value="">Property Type</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Flat">Flat</option>
                  <option value="Self Contain">Self Contain</option>
                  <option value="Detached Duplex">Detached Duplex</option>
                </select>

                <select
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                  className="border rounded-lg p-3 text-gray-600"
                >
                  <option value="">Budget</option>
                  <option value="below-500000">Below ₦500k</option>
                  <option value="500000-1000000">₦500k - ₦1m</option>
                  <option value="1000000-2000000">₦1m - ₦2m</option>
                  <option value="above-2000000">Above ₦2m</option>
                </select>

                <select
                  value={rentPeriod}
                  onChange={(event) => setRentPeriod(event.target.value)}
                  className="border rounded-lg p-3 text-gray-600 col-span-2 sm:col-span-1"
                  aria-label="Rent period"
                >
                  <option value="yearly">Per Year</option>
                  <option value="monthly">Per Month</option>
                  <option value="weekly">Per Week</option>
                  <option value="daily">Per Day</option>
                </select>

              </div>

              {}
              <button
                type="submit"
                className="w-full bg-green-900 text-white py-3 rounded-lg mt-4 flex items-center justify-center gap-2 hover:bg-green-800 transition"
              >
                <Search size={20} />
                Search Properties
              </button>

            </form>
          </div>

          {}
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000"
              alt="Beautiful modern house"
              className="w-full h-[450px] object-cover rounded-2xl shadow-xl"
            />

            <div className="absolute bottom-6 left-6 bg-white p-4 rounded-xl shadow-lg">
              <p className="text-sm text-gray-500">
                Your next home awaits
              </p>

              <p className="font-bold text-green-900">
                Find it on RentNaija
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Hero
