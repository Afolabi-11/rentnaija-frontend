const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://capstone-rentnaija.onrender.com/api/v1').replace(/\/$/, '')

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = localStorage.getItem('rentnaija_token')
  const headers = new Headers(options.headers)

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))
  const isAuthenticationRequest =
    endpoint === '/auth/login' ||
    endpoint === '/auth/register' ||
    endpoint === '/auth/logout'

  if (
    response.status === 401 &&
    token &&
    !isAuthenticationRequest
  ) {
    localStorage.removeItem('rentnaija_token')
    localStorage.removeItem('rentnaija_user')

    if (window.location.pathname !== '/login') {
      window.location.assign('/login')
    }
  }

  if (!response.ok) {
  const isExpectedMissingListerProfile =
    endpoint === '/users/me/lister-profile' &&
    (options.method || 'GET').toUpperCase() === 'GET' &&
    response.status === 404

  if (!isExpectedMissingListerProfile) {
    console.error('Full backend response:', data)
  }

  throw new Error(
    typeof data.message === 'string'
      ? data.message
      : JSON.stringify(data)
  )
  }

export default API_BASE_URL
