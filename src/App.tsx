
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'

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

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}

function ProtectedDashboard() {
  const token = localStorage.getItem('rentnaija_token')
  const user = JSON.parse(
    localStorage.getItem('rentnaija_user') || '{}'
  )

  if (!token) {
    return <Navigate to="/login" replace />
  }

  const role = user.role

  if (!['seeker', 'landlord', 'agent'].includes(role)) {
    return <Navigate to="/login" replace />
  }

  const dashboardPath = `/dashboard/${role}`

  if (window.location.pathname === '/dashboard') {
    return <Navigate to={dashboardPath} replace />
  }

  return <Outlet />
}

function RoleDashboard() {
  const user = JSON.parse(
    localStorage.getItem('rentnaija_user') || '{}'
  )

  if (user.role === 'seeker') return <SeekerDashboard />
  if (user.role === 'landlord') return <LandlordDashboard />
  if (user.role === 'agent') return <AgentDashboard />

  return <Navigate to="/login" replace />
}

function DashboardEnquiries() {
  const user = JSON.parse(
    localStorage.getItem('rentnaija_user') || '{}'
  )

  if (user.role === 'seeker') {
    return <MyEnquiries />
  }

  if (user.role === 'landlord' || user.role === 'agent') {
    return <Enquiries />
  }

  return <Navigate to="/login" replace />
}

function App() {
  return (
    <Routes>
      {/* Public pages */}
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
        <Route path="/properties/:id" element={<PropertyDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      {/* Protected dashboard pages */}
      <Route element={<ProtectedDashboard />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<RoleDashboard />} />

          <Route path="/dashboard/seeker" element={<SeekerDashboard />} />

          <Route path="/dashboard/landlord" element={<LandlordDashboard />} />

          <Route path="/dashboard/agent" element={<AgentDashboard />} />

          <Route
            path="/dashboard/properties"
            element={<MyProperties />}
          />

          <Route
            path="/dashboard/properties/new"
            element={<AddProperty />}
          />

          <Route
            path="/dashboard/properties/:id/edit"
            element={<EditProperty />}
          />

          <Route
            path="/dashboard/enquiries"
            element={<DashboardEnquiries />}
          />
        </Route>
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App