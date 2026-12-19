
import { Link } from 'react-router-dom'
import { Home, Plus, MessageSquare, ArrowRight, Building2, ClipboardList } from 'lucide-react'

function LandlordDashboard() {
  const actions = [
    { title: 'My Properties', description: 'View and manage your rental listings.', icon: Home, link: '/dashboard/properties' },
    { title: 'Add Property', description: 'Create a new property listing.', icon: Plus, link: '/dashboard/properties/new' },
    { title: 'Enquiries', description: 'View and respond to prospective tenants.', icon: MessageSquare, link: '/dashboard/enquiries' },
    { title: 'Accommodation Requests', description: 'Browse seekers looking for accommodation.', icon: ClipboardList, link: '/dashboard/requests' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-green-950">Landlord Overview</h2>
        <p className="text-gray-500 mt-2">Manage your properties and connect with prospective tenants.</p>
      </div>

      <div className="bg-green-950 text-white rounded-2xl p-6 md:p-8">
        <Building2 size={36} className="text-[#C6AC58] mb-4" />
        <h3 className="text-2xl font-bold">Manage your rental properties</h3>
        <p className="text-green-100/80 mt-2">Keep your listings updated and respond to interested seekers.</p>
        <Link to="/dashboard/properties/new" className="inline-flex items-center gap-2 bg-[#C6AC58] text-green-950 font-semibold px-5 py-3 rounded-lg mt-5">
          Add a Property <ArrowRight size={18} />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {actions.map(({ title, description, icon: Icon, link }) => (
          <Link key={title} to={link} className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition">
            <Icon size={28} className="text-green-800" />
            <h3 className="font-bold text-green-950 mt-5">{title}</h3>
            <p className="text-sm text-gray-500 mt-2">{description}</p>
            <span className="inline-flex items-center gap-2 text-green-800 font-semibold text-sm mt-5">Open section <ArrowRight size={16} /></span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default LandlordDashboard