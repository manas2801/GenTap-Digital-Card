
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

const AUTH_TOKEN_KEY = 'gentap-auth-token'
const DEFAULT_TIMEOUT = 30000

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token)
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY)
    }
  } catch {
    throw new ApiError('Could not access browser storage.')
  }
}

export function getErrorMessage(error, fallback = 'Something went wrong.') {
  if (!error) return fallback
  if (typeof error === 'string') return error

  const data = error.data || error

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string') return data.message
    if (typeof data.detail === 'string') return data.detail

    const messages = Object.entries(data)
      .flatMap(([field, value]) => {
        const items = Array.isArray(value) ? value : [value]

        return items
          .filter((item) => typeof item === 'string')
          .map((item) => field === 'non_field_errors'
            ? item
            : `${field}: ${item}`)
      })

    if (messages.length) return messages.join(' ')
  }

  return error.message || fallback
}

async function readResponse(response) {
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''

  try {
    if (contentType.includes('application/json')) {
      return await response.json()
    }

    const text = await response.text()
    return text || null
  } catch {
    return null
  }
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

  if (
    options.body &&
    !isFormData &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  const controller = new AbortController()
  const externalSignal = options.signal
  const timeout = options.timeout ?? DEFAULT_TIMEOUT

  let timeoutId

  const abortFromExternal = () => controller.abort()

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort()
    } else {
      externalSignal.addEventListener('abort', abortFromExternal, {
        once: true,
      })
    }
  }

  if (timeout > 0) {
    timeoutId = window.setTimeout(() => {
      controller.abort()
    }, timeout)
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    })

    const data = await readResponse(response)

    if (!response.ok) {
      if (response.status === 401) {
        setAuthToken('')
        window.dispatchEvent(new Event('gentap:unauthorized'))
      }

      throw new ApiError(
        getErrorMessage(
          data,
          `Request failed with status ${response.status}.`
        ),
        response.status,
        data
      )
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }

    if (error.name === 'AbortError') {
      throw new ApiError(
        'The request timed out or was cancelled. Please try again.',
        0
      )
    }

    throw new ApiError(
      'Unable to connect to the GenTap server. Please check your connection.',
      0,
      error
    )
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId)
    }

    if (externalSignal) {
      externalSignal.removeEventListener('abort', abortFromExternal)
    }
  }
}

export { API_BASE_URL }
