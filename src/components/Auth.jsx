
import { useState } from 'react'
import { apiRequest, setAuthToken, getErrorMessage } from '../services/api'
import './Auth.css'

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
  })

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading) return

    const email = form.email.trim().toLowerCase()
    const password = form.password

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (isRegister) {
      if (!form.first_name.trim()) {
        setError('Please enter your first name.')
        return
      }

      if (password.length < 8) {
        setError('Your password must contain at least 8 characters.')
        return
      }

      if (password !== form.password_confirm) {
        setError('Your passwords do not match.')
        return
      }
    }

    setLoading(true)
    setError('')

    try {
      const payload = isRegister
        ? {
            email,
            password,
            password_confirm: form.password_confirm,
            first_name: form.first_name.trim(),
            last_name: form.last_name.trim(),
          }
        : {
            email,
            password,
          }

      const response = await apiRequest(
        isRegister
          ? '/accounts/register/'
          : '/accounts/login/',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      )

      if (!response?.success || !response.token || !response.user) {
        throw new Error(
          response?.message || 'Authentication failed. Please try again.'
        )
      }

      setAuthToken(response.token)

      try {
        await onLogin(response.user)
      } catch (loginError) {
        setAuthToken('')
        throw loginError
      }
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, 'Unable to authenticate. Please try again.')
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <a href="/" className="auth-brand">
          <img
            src="/gentap-logo.webp"
            alt="GenTap logo"
            className="auth-logo"
          />
          <span>GenTap</span>
        </a>

        <div className="auth-heading">
          <p className="auth-eyebrow">
            YOUR DIGITAL IDENTITY
          </p>

          <h1>
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h1>

          <p className="auth-description">
            {isRegister
              ? 'Build your professional identity and share it with the world.'
              : 'Sign in to manage your digital business card.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="auth-name-fields">
              <label className="auth-field">
                First name
                <input
                  type="text"
                  value={form.first_name}
                  onChange={(event) =>
                    updateField('first_name', event.target.value)
                  }
                  placeholder="First name"
                  autoComplete="given-name"
                  required
                />
              </label>

              <label className="auth-field">
                Last name
                <input
                  type="text"
                  value={form.last_name}
                  onChange={(event) =>
                    updateField('last_name', event.target.value)
                  }
                  placeholder="Last name"
                  autoComplete="family-name"
                />
              </label>
            </div>
          )}

          <label className="auth-field">
            Email address
            <input
              type="email"
              value={form.email}
              onChange={(event) =>
                updateField('email', event.target.value)
              }
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="auth-field">
            Password
            <div className="auth-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(event) =>
                  updateField('password', event.target.value)
                }
                placeholder="Enter your password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          {isRegister && (
            <label className="auth-field">
              Confirm password
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password_confirm}
                onChange={(event) =>
                  updateField('password_confirm', event.target.value)
                }
                placeholder="Confirm your password"
                autoComplete="new-password"
                required
              />
            </label>
          )}

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <div className="auth-footer">
          {isRegister
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            type="button"
            className="auth-switch"
            onClick={() => {
              setIsRegister((previous) => !previous)
              setError('')
              setShowPassword(false)
            }}
          >
            {isRegister ? 'Sign in' : 'Create account'}
          </button>
        </div>

        <p className="auth-legal">
          By continuing, you agree to use GenTap responsibly.
        </p>
      </div>
    </main>
  )
}

export default Auth
