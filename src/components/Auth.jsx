import { useState } from 'react'
import { apiRequest, setAuthToken } from '../services/api'
import './Auth.css'

const initialForm = {
  email: '',
  password: '',
  confirmPassword: '',
  first_name: '',
  last_name: '',
}

function Auth({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const isLogin = mode === 'login'

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (error) setError('')
  }

  const switchMode = () => {
    setMode((previous) =>
      previous === 'login' ? 'register' : 'login',
    )
    setForm(initialForm)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const email = form.email.trim().toLowerCase()

    if (!email || !form.password) {
      setError('Please enter your email and password.')
      return
    }

    if (!isLogin) {
      if (!form.first_name.trim()) {
        setError('Please enter your first name.')
        return
      }

      if (form.password !== form.confirmPassword) {
        setError('Your passwords do not match.')
        return
      }

      if (form.password.length < 8) {
        setError('Password must contain at least 8 characters.')
        return
      }
    }

    setLoading(true)

    try {
      const endpoint = isLogin
        ? '/accounts/login/'
        : '/accounts/register/'

      const payload = isLogin
        ? {
            email,
            password: form.password,
          }
        : {
            email,
            password: form.password,
            password2: form.confirmPassword,
            first_name: form.first_name.trim(),
            last_name: form.last_name.trim(),
          }

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (!data?.token || !data?.user) {
        throw new Error(
          'The server returned an invalid authentication response.',
        )
      }

      setAuthToken(data.token)

      try {
        await onLogin(data.user)
      } catch (loginError) {
        console.error(
          'Could not load the user profile:',
          loginError,
        )

        setError(
          'You are signed in, but your profile could not be loaded. Please try again.',
        )
      }
    } catch (err) {
      const responseMessage =
        err?.data?.detail ||
        err?.data?.email?.[0] ||
        err?.data?.password?.[0] ||
        err?.data?.non_field_errors?.[0]

      setError(
        responseMessage ||
          err.message ||
          'Authentication failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-background">
        <span className="auth-glow auth-glow-one"></span>
        <span className="auth-glow auth-glow-two"></span>
      </div>

      <section className="auth-card">
        <a className="auth-brand" href="/">
          <img
            className="auth-logo"
            src="/gentap-logo.webp"
            alt="GenTap logo"
          />
          <span>GenTap</span>
        </a>

        <div className="auth-heading">
          <span className="auth-eyebrow">
            YOUR DIGITAL IDENTITY
          </span>

          <h1>
            {isLogin
              ? 'Welcome back.'
              : 'Create your account.'}
          </h1>

          <p className="auth-description">
            {isLogin
              ? 'Sign in to manage your digital business card.'
              : 'Start building your professional digital identity.'}
          </p>
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          {!isLogin && (
            <div className="auth-name-fields">
              <label className="auth-field">
                <span>First name</span>

                <input
                  type="text"
                  name="first_name"
                  placeholder="Your first name"
                  value={form.first_name}
                  onChange={handleChange}
                  autoComplete="given-name"
                  required
                  disabled={loading}
                />
              </label>

              <label className="auth-field">
                <span>Last name</span>

                <input
                  type="text"
                  name="last_name"
                  placeholder="Your last name"
                  value={form.last_name}
                  onChange={handleChange}
                  autoComplete="family-name"
                  disabled={loading}
                />
              </label>
            </div>
          )}

          <label className="auth-field">
            <span>Email address</span>

            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
              disabled={loading}
            />
          </label>

          <label className="auth-field">
            <span>Password</span>

            <div className="auth-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete={
                  isLogin
                    ? 'current-password'
                    : 'new-password'
                }
                required
                disabled={loading}
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          {!isLogin && (
            <label className="auth-field">
              <span>Confirm password</span>

              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Enter your password again"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
                disabled={loading}
              />
            </label>
          )}

          {error && (
            <div
              className="auth-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Sign in to GenTap'
                : 'Create my account'}

            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <div className="auth-switch">
          <span>
            {isLogin
              ? "Don't have an account?"
              : 'Already have an account?'}
          </span>

          <button
            type="button"
            onClick={switchMode}
            disabled={loading}
          >
            {isLogin ? 'Create account' : 'Sign in'}
          </button>
        </div>

        <p className="auth-footer">
          Your identity. Connected.
        </p>
      </section>
    </main>
  )
}

export default Auth