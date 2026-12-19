
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { House, ArrowLeft } from 'lucide-react'
import { apiRequest } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    try {
      setLoading(true)

      await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
        }),
      })

      setSuccess(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to process your request. Please try again.'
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

        {success ? (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-800 flex items-center justify-center mx-auto mb-5 text-2xl">
              ✓
            </div>

            <h1 className="text-2xl font-bold text-gray-900">
              Check Your Inbox
            </h1>

            <p className="text-gray-600 mt-4 leading-relaxed">
              If an account exists for this email, you will receive a
              password reset link shortly. Please check your inbox.
            </p>

            <Link
              to="/login"
              className="block w-full bg-green-900 text-white py-3 rounded-lg mt-7 hover:bg-green-800"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold text-center text-gray-900">
              Forgot Password?
            </h1>

            <p className="text-gray-500 text-center mt-3">
              Enter your registered email address and we'll send you
              instructions to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-800"
                />
              </div>

              {error && (
                <p className="text-red-600 text-sm" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-900 text-white py-3 rounded-lg hover:bg-green-800 disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-green-900 font-semibold mt-6"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  )
}