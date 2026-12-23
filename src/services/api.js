const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

const AUTH_TOKEN_KEY = 'gentap-auth-token'

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY) || ''
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY)
  }
}

export function getErrorMessage(error, fallback = 'Something went wrong.') {
  if (!error) return fallback

  if (typeof error === 'string') return error

  if (error.data && typeof error.data === 'object') {
    const messages = Object.values(error.data)
      .flat()
      .filter(Boolean)

    if (messages.length) return messages.join(' ')
  }

  return error.message || fallback
}

export async function apiRequest(endpoint, options = {}) {
  const cleanEndpoint = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`

  const url = `${API_BASE_URL}${cleanEndpoint}`

  const headers = new Headers(options.headers || {})
  const token = getAuthToken()

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Token ${token}`)
  }

  const isFormData = options.body instanceof FormData

  if (options.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response

  try {
    response = await fetch(url, {
      ...options,
      headers,
    })
  } catch (error) {
    throw new ApiError(
      'Unable to connect to the GenTap server. Please check your connection.',
      0,
      error
    )
  }

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  let data = null

  try {
    if (contentType.includes('application/json')) {
      data = await response.json()
    } else {
      const text = await response.text()
      data = text || null
    }
  } catch {
    data = null
  }

  if (!response.ok) {
    if (response.status === 401) {
      setAuthToken('')
      window.dispatchEvent(new Event('gentap:unauthorized'))
    }

    const message =
      data?.detail ||
      data?.message ||
      (typeof data === 'string' ? data : '') ||
      `Request failed with status ${response.status}.`

    throw new ApiError(message, response.status, data)
  }

  return data
}

export { API_BASE_URL }