
import { Link } from 'react-router-dom'
import {
  MessageSquare,
  ClipboardList,
  Search,
  ArrowRight,
  Home,
} from 'lucide-react'

function SeekerDashboard() {
  const cards = [
    {
      title: 'My Enquiries',
      description: 'Track enquiries you have sent to property owners.',
      icon: MessageSquare,
      link: '/dashboard/enquiries',
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Accommodation Requests',
      description: 'Manage your accommodation requests and responses.',
      icon: ClipboardList,
      link: '/dashboard/requests',
      color: 'bg-amber-50 text-amber-700',
    },
    {
      title: 'Find Properties',
      description: 'Explore available rental properties on RentNaija.',
      icon: Search,
      link: '/properties',
      color: 'bg-green-50 text-green-800',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-green-950">
          Welcome to your dashboard
        </h2>
        <p className="text-gray-500 mt-2">
          Manage your property search and accommodation activities.
        </p>
      </div>

      <div className="bg-green-950 text-white rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <p className="text-green-200 mb-2">Looking for a new home?</p>
            <h3 className="text-2xl font-bold">
              Find a place you'll love.
            </h3>
            <p className="text-green-100/80 mt-2">
              Browse available properties across Nigeria.
            </p>
          </div>

          <Link
            to="/properties"
            className="inline-flex items-center justify-center gap-2 bg-[#C6AC58] text-green-950 font-semibold px-5 py-3 rounded-lg hover:bg-yellow-500"
          >
            Explore Properties
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold text-green-950 mb-4">
          Quick Access
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <Link
                to={card.link}
                key={card.title}
                className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                  <Icon size={24} />
                </div>

                <h4 className="font-bold text-green-950 mt-5">
                  {card.title}
                </h4>

                <p className="text-sm text-gray-500 mt-2">
                  {card.description}
                </p>

                <div className="flex items-center gap-2 text-green-800 font-semibold text-sm mt-5">
                  Open section
                  <ArrowRight size={16} />
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-3">
          <Home className="text-green-800" size={24} />
          <div>
            <h3 className="font-bold text-green-950">
              Your RentNaija journey
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Use your dashboard to keep track of your rental activities.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SeekerDashboard
