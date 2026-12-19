
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom'
import { apiRequest } from './services/api'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import FeaturedProperties from './components/FeaturedProperties'
import Footer from './components/Footer'

import Properties from './pages/Properties'
import About from './pages/About'
import PropertyDetails from './pages/PropertyDetails'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

import DashboardLayout from './layouts/DashboardLayout'
import SeekerDashboard from './pages/SeekerDashboard'
import LandlordDashboard from './pages/LandlordDashboard'
import AgentDashboard from './pages/AgentDashboard'
import MyProperties from './pages/MyProperties'
import AddProperty from './pages/AddProperty'
import EditProperty from './pages/EditProperty'
import Enquiries from './pages/Enquiries'
import MyEnquiries from './pages/MyEnquiries'
import AccommodationRequests from './pages/AccommodationRequests'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import AdminDashboard from './pages/AdminDashboard'
import MyReports from './pages/MyReports'
import SavedProperties from './pages/SavedProperties'
import Legal from './pages/Legal'
import ListerProfile from './pages/ListerProfile'
import ChatWidget from './components/ChatWidget'

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}

type Role = 'seeker' | 'landlord' | 'agent' | 'admin'

interface UserData {
  id?: string
  first_name?: string
  last_name?: string
  email?: string
  role: Role
  verification_status?: string
}

function readStoredUser(): UserData | null {
  try {
    const value = localStorage.getItem('rentnaija_user')
    if (!value) return null
    const user = JSON.parse(value) as Partial<UserData>
    if (['seeker', 'landlord', 'agent', 'admin'].includes(user.role || '')) return user as UserData
  } catch {
    localStorage.removeItem('rentnaija_user')
  }
  return null
}

function ProtectedDashboard() {
  const location = useLocation()
  const [status, setStatus] = useState<'loading' | 'ready' | 'unauthorized' | 'error'>('loading')

  useEffect(() => {
    let active = true
    const token = localStorage.getItem('rentnaija_token')
    if (!token) {
      setStatus('unauthorized')
      return () => { active = false }
    }

    apiRequest('/users/me')
      .then((response) => {
        const user = (response.data?.user || response.data) as UserData | undefined
        if (!user || !['seeker', 'landlord', 'agent', 'admin'].includes(user.role)) {
          throw new Error('Your account role could not be verified. Please sign in again.')
        }
        if (active) {
          localStorage.setItem('rentnaija_user', JSON.stringify(user))
          setStatus('ready')
        }
      })
      .catch(() => {
        if (!localStorage.getItem('rentnaija_token')) {
          localStorage.removeItem('rentnaija_user')
          if (active) setStatus('unauthorized')
          return
        }
        if (active) setStatus('error')
      })

    return () => { active = false }
  }, [])

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center text-green-900">Loading your account...</div>
  if (status === 'unauthorized') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (status === 'error') return <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-green-900"><p>We could not verify your account right now.</p><button type="button" onClick={() => window.location.reload()} className="rounded-lg bg-green-900 px-5 py-3 text-white">Try again</button></div>
  return <Outlet />
}

function RequireRole({ roles }: { roles: Role[] }) {
  const user = readStoredUser()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={`/dashboard/${user.role}`} replace />
  return <Outlet />
}

function RoleDashboard() {
  const user = readStoredUser()
  if (user?.role === 'seeker') return <SeekerDashboard />
  if (user?.role === 'landlord') return <LandlordDashboard />
  if (user?.role === 'agent') return <AgentDashboard />
  if (user?.role === 'admin') return <AdminDashboard />
  return <Navigate to="/login" replace />
}

function DashboardEnquiries() {
  const user = readStoredUser()
  if (user?.role === 'seeker') return <MyEnquiries />
  if (user?.role === 'landlord' || user?.role === 'agent') return <Enquiries />
  return <Navigate to="/login" replace />
}

function App() {
  return (
    <>
    <Routes>

      <Route element={<PublicLayout />}>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <FeaturedProperties />
            </>
          }
        />

        <Route path="/properties" element={<Properties />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Legal page="privacy" />} />
        <Route path="/terms" element={<Legal page="terms" />} />
        <Route path="/properties/:id" element={<PropertyDetails />} />
        <Route path="/listers/:id" element={<ListerProfile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>


      <Route element={<ProtectedDashboard />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<RoleDashboard />} />

          <Route element={<RequireRole roles={['seeker']} />}>
            <Route path="/dashboard/seeker" element={<SeekerDashboard />} />
          </Route>
          <Route element={<RequireRole roles={['landlord']} />}>
            <Route path="/dashboard/landlord" element={<LandlordDashboard />} />
          </Route>
          <Route element={<RequireRole roles={['agent']} />}>
            <Route path="/dashboard/agent" element={<AgentDashboard />} />
          </Route>
          <Route element={<RequireRole roles={['admin']} />}>
            <Route path="/dashboard/admin" element={<AdminDashboard />} />
          </Route>
          <Route element={<RequireRole roles={['seeker', 'landlord', 'agent', 'admin']} />}>
            <Route path="/dashboard/requests" element={<AccommodationRequests />} />
            <Route path="/dashboard/profile" element={<Profile />} />
            <Route path="/dashboard/settings" element={<Settings />} />
            <Route path="/dashboard/reports" element={<MyReports />} />
            <Route path="/dashboard/enquiries" element={<DashboardEnquiries />} />
          </Route>
          <Route element={<RequireRole roles={['seeker']} />}><Route path="/dashboard/saved-properties" element={<SavedProperties />} /></Route>
          <Route element={<RequireRole roles={['landlord', 'agent']} />}>
            <Route path="/dashboard/properties" element={<MyProperties />} />
            <Route path="/dashboard/properties/new" element={<AddProperty />} />
            <Route path="/dashboard/properties/:id/edit" element={<EditProperty />} />
          </Route>
        </Route>
      </Route>


      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <ChatWidget />
    </>
  )
}

export default App