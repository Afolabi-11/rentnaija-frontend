
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { House, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { apiRequest } from '../services/api'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!token) {
      setError('This password reset link is invalid. Please request a new one.')
      return
    }

    if (password.length < 8 || password.length > 128) {
      setError('Password must be between 8 and 128 characters.')
      return
    }

    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must contain at least one letter and one number.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    try {
      setLoading(true)

      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token,
          new_password: password,
        }),
      })

      localStorage.removeItem('rentnaija_token')
      localStorage.removeItem('rentnaija_user')

      navigate('/login', {
        replace: true,
        state: {
          passwordResetSuccess: true,
        },
      })
    } catch (err) {
      const message =
        err instanceof Error ? err.message : ''

      setError(
        message.toLowerCase().includes('429') ||
        message.toLowerCase().includes('too many')
          ? 'Too many attempts. Please wait before trying again.'
          : message.toLowerCase().includes('token') ||
            message.toLowerCase().includes('expired')
          ? 'This reset link is invalid or has expired. Please request a new one.'
          : message || 'Unable to reset your password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7F2] flex items-center justify-center px-6 py-12">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <div className="flex justify-center items-center gap-2 text-green-900 mb-6">
          <House size={28} />
          <span className="text-2xl font-bold">RentNaija</span>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-900">
          Reset Password
        </h1>

        <p className="text-gray-500 text-center mt-3">
          Create a new password for your RentNaija account.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">
              New Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={8}
                maxLength={128}
                className="w-full border rounded-lg px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-green-800"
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

          <div>
            <label className="block text-sm font-medium mb-2">
              Confirm New Password
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                maxLength={128}
                className="w-full border rounded-lg px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-green-800"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showConfirmPassword}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-green-900"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <p className="text-xs text-gray-500">
            Password must be 8–128 characters and contain at least one letter and one number.
          </p>

          {error && (
            <p className="text-red-600 text-sm" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full bg-green-900 text-white py-3 rounded-lg hover:bg-green-800 disabled:opacity-60"
          >
            {loading ? 'Updating Password...' : 'Reset Password'}
          </button>
        </form>

        <Link
          to="/forgot-password"
          className="flex items-center justify-center gap-2 text-green-900 font-semibold mt-6"
        >
          <ArrowLeft size={16} />
          Request a New Reset Link
        </Link>
      </div>
    </div>
  )
}