
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Home,
  MessageSquare,
  User,
  Settings,
  Menu,
  X,
  LogOut,
  ClipboardList,
} from 'lucide-react'
import { apiRequest } from '../services/api'

interface UserData {
  first_name?: string
  last_name?: string
  role?: 'seeker' | 'landlord' | 'agent'
}

function DashboardLayout() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const user: UserData = JSON.parse(
    localStorage.getItem('rentnaija_user') || '{}'
  )

  const role = user.role || 'seeker'

  const navigation = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    ...(role === 'seeker'
      ? [
          { name: 'My Enquiries', path: '/dashboard/enquiries', icon: MessageSquare },
          { name: 'Accommodation Requests', path: '/dashboard/requests', icon: ClipboardList },
        ]
      : [
          { name: 'My Properties', path: '/dashboard/properties', icon: Home },
          { name: 'Enquiries', path: '/dashboard/enquiries', icon: MessageSquare },
        ]),
    { name: 'Profile', path: '/dashboard/profile', icon: User },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ]

  async function handleLogout() {
    setLoggingOut(true)

    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('rentnaija_token')
      localStorage.removeItem('rentnaija_user')
      navigate('/login')
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7F2] md:flex">
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-green-950 text-white transform transition-transform duration-300 md:translate-x-0 md:static md:flex md:flex-col ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <span className="text-2xl font-bold">RentNaija</span>

          <button
            onClick={() => setMenuOpen(false)}
            className="md:hidden"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 border-b border-white/10">
          <p className="text-white/60 text-sm">Welcome back,</p>
          <h2 className="font-semibold text-lg">
            {user.first_name || 'User'} {user.last_name || ''}
          </h2>
          <p className="text-sm text-green-300 capitalize">{role} account</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/dashboard'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? 'bg-[#C6AC58] text-green-950 font-semibold'
                      : 'text-white/80 hover:bg-white/10'
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-white/80 hover:bg-white/10 disabled:opacity-60"
          >
            <LogOut size={20} />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b px-4 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="md:hidden text-green-950"
              aria-label="Open menu"
            >
              <Menu size={25} />
            </button>

            <h1 className="font-bold text-green-950 text-lg md:text-xl">
              {role === 'seeker' ? 'Seeker Dashboard' :
               role === 'landlord' ? 'Landlord Dashboard' :
               'Agent Dashboard'}
            </h1>
          </div>

          <span className="text-sm text-gray-500 hidden sm:block">
            RentNaija Account
          </span>
        </header>

        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
