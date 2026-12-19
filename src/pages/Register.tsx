
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { apiRequest } from '../services/api'

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'seeker',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const nameParts = formData.full_name.trim().split(/\s+/)

    if (nameParts.length < 2) {
      setError('Please enter your first name and last name.')
      return
    }

    const first_name = nameParts[0]
    const last_name = nameParts.slice(1).join(' ')

    try {
      setLoading(true)

      const response = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          first_name,
          last_name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: formData.role,
        }),
      })

      const user = response.data?.user
      const token = response.data?.token

      if (!token || !user) {
        throw new Error('Your account was created, but the sign-in details were incomplete. Please log in.')
      }

      localStorage.removeItem('rentnaija_user')
      localStorage.setItem('rentnaija_token', token)

      const profileResponse = await apiRequest('/users/me')
      const profile = profileResponse.data?.user || profileResponse.data || user
      const role = profile?.role

      if (!['seeker', 'landlord', 'agent', 'admin'].includes(role)) {
        localStorage.removeItem('rentnaija_token')
        throw new Error('Your account was created, but its role could not be verified. Please log in or contact support.')
      }

      localStorage.setItem('rentnaija_user', JSON.stringify(profile))
      setSuccess('Your account has been created successfully!')
      navigate(role === 'admin' ? '/dashboard/admin' : `/dashboard/${role}`, { replace: true })

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12 bg-[#F8F7F2]">
      <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-green-900">
          Create your account
        </h1>

        <p className="text-gray-600 mt-2 mb-6">
          Join RentNaija and find your next home.
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 text-green-800 p-3 rounded-lg mb-4 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Full Name
            </label>
            <input
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="Enter your phone number"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              I want to register as
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-800"
            >
              <option value="seeker">Accommodation Seeker</option>
              <option value="landlord">Landlord</option>
              <option value="agent">Property Agent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,128}"
                title="Use at least 8 characters, including at least one letter and one number."
                maxLength={128}
                placeholder="Create a password"
                className="w-full border rounded-lg p-3 pr-12 outline-none focus:ring-2 focus:ring-green-800"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-green-900"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-900 text-white py-3 rounded-lg font-semibold hover:bg-green-800 disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-green-900 font-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
