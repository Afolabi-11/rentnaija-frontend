
import { useEffect, useState } from 'react'
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { apiRequest } from '../services/api'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('rentnaija_token'))
  )
  const [loggingOut, setLoggingOut] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setIsLoggedIn(
      Boolean(localStorage.getItem('rentnaija_token'))
    )
  }, [location.pathname])

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-medium transition ${
      isActive
        ? 'text-green-900 font-bold'
        : 'text-gray-700 hover:text-green-900'
    }`

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = async () => {
    if (loggingOut) return

    setLoggingOut(true)

    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
      })
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      localStorage.removeItem('rentnaija_token')
      localStorage.removeItem('rentnaija_user')

      setIsLoggedIn(false)
      setMenuOpen(false)
      setLoggingOut(false)

      navigate('/')
    }
  }

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">

        {}
<Link
  to="/"
  onClick={closeMenu}
  className="flex items-center gap-2"
>
  <img
    src="/rentnaija-icon.jpeg"
    alt="RentNaija Logo"
    className="h-12 w-12 object-contain"
  />

  <span className="text-2xl font-bold text-green-900">
    RentNaija
  </span>
</Link>

        {}
        <div className="hidden md:flex items-center gap-8">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/properties" className={navLinkClass}>
            Find Properties
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
        </div>

        {}
        <div className="hidden md:flex items-center gap-4">
          {isLoggedIn ? (
            <>
            <Link to={JSON.parse(localStorage.getItem('rentnaija_user') || '{}').role === 'admin' ? '/dashboard/admin' : '/dashboard'} className="text-green-900 font-semibold hover:text-green-700">Dashboard</Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="bg-green-900 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-800 transition disabled:opacity-50"
            >
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-green-900 font-semibold hover:text-green-700 transition"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="bg-green-900 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-800 transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-green-900 p-2"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-6 py-5">
          <div className="flex flex-col gap-5">
            <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/properties" onClick={closeMenu} className={navLinkClass}>
              Find Properties
            </NavLink>

            <NavLink to="/about" onClick={closeMenu} className={navLinkClass}>
              About Us
            </NavLink>

            <div className="border-t border-gray-100 pt-5 flex flex-col gap-4">
              {isLoggedIn ? (
                <>
                <Link to={JSON.parse(localStorage.getItem('rentnaija_user') || '{}').role === 'admin' ? '/dashboard/admin' : '/dashboard'} onClick={closeMenu} className="text-green-900 font-semibold">Dashboard</Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="bg-green-900 text-white text-center px-5 py-3 rounded-lg font-semibold hover:bg-green-800 transition disabled:opacity-50"
                >
                  {loggingOut ? 'Logging out...' : 'Logout'}
                </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="text-green-900 font-semibold"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="bg-green-900 text-white text-center px-5 py-3 rounded-lg font-semibold hover:bg-green-800 transition"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
