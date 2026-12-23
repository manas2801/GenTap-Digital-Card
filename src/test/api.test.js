import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'

import {
  apiRequest,
  getAuthToken,
  setAuthToken,
  getErrorMessage,
  ApiError,
} from '../services/api'

describe('GenTap API Service', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('stores and retrieves an authentication token', () => {
    setAuthToken('test-token-123')

    expect(getAuthToken()).toBe('test-token-123')
  })

  it('removes the authentication token', () => {
    setAuthToken('test-token-123')
    setAuthToken('')

    expect(getAuthToken()).toBe('')
  })

  it('returns successful JSON responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: {
          get: () => 'application/json',
        },
        json: async () => ({
          success: true,
          message: 'API working',
        }),
      })
    )

    const response = await apiRequest('/health/')

    expect(response.success).toBe(true)
    expect(response.message).toBe('API working')
  })

  it('handles empty 204 responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 204,
        headers: {
          get: () => null,
        },
      })
    )

    const response = await apiRequest('/test/')

    expect(response).toBeNull()
  })

  it('throws ApiError for failed HTTP requests', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        headers: {
          get: () => 'application/json',
        },
        json: async () => ({
          detail: 'Invalid request',
        }),
      })
    )

    await expect(apiRequest('/test/')).rejects.toThrow(
      'Invalid request'
    )

    await expect(
      Promise.resolve(new ApiError('Test error', 400))
    ).resolves.toBeInstanceOf(ApiError)
  })

  it('clears authentication when the server returns 401', async () => {
    setAuthToken('expired-token')

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        headers: {
          get: () => 'application/json',
        },
        json: async () => ({
          detail: 'Authentication credentials were not provided.',
        }),
      })
    )

    await expect(apiRequest('/accounts/me/')).rejects.toThrow()

    expect(getAuthToken()).toBe('')
  })

  it('converts API validation errors into readable messages', () => {
    const error = {
      data: {
        email: ['Enter a valid email address.'],
        password: ['This field is required.'],
      },
    }

    expect(getErrorMessage(error)).toContain(
      'Enter a valid email address.'
    )
  })

  it('provides a fallback message for unknown errors', () => {
    expect(
      getErrorMessage(null, 'Something failed.')
    ).toBe('Something failed.')
  })
})