import { useState } from 'react'
import './Details.css'
import './SignIn.css'

export default function SignIn({
  defaultName = '',
  notice = '',
  onSignIn,
  onCreateAccount,
}) {
  const [name, setName] = useState(defaultName)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSigningIn, setIsSigningIn] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name.trim()) {
      setError('Please enter your name')
      return
    }

    if (!password) {
      setError('Please enter your password')
      return
    }

    setError('')
    setIsSigningIn(true)

    try {
      await onSignIn({ name: name.trim(), password })
    } catch (err) {
      setError(err.message || 'Could not sign you in. Please try again.')
    } finally {
      setIsSigningIn(false)
    }
  }

  return (
    <div className="details-page-wrapper">
      <div className="details-card-container signin-card-container">
        <div className="details-brand-header">
          <div className="details-chef-hat">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"></path>
              <line x1="6" y1="17" x2="18" y2="17"></line>
            </svg>
          </div>

          <div className="details-brand-title">
            Quick<span className="brand-accent">Bite</span>
          </div>

          <p className="details-brand-tagline">
            GOOD FOOD • HAPPY MOOD
          </p>
        </div>

        <div className="details-heading">
          <h2>Welcome Back</h2>
          <p>Sign in with the name and password you used when you signed up.</p>
        </div>

        {notice && (
          <div className="signin-notice" role="status">
            <span aria-hidden="true">✓</span>
            {notice}
          </div>
        )}

        {error && (
          <div className="details-error-alert" role="alert">
            {error}
          </div>
        )}

        <form className="details-form" onSubmit={handleSubmit}>
          <div className="details-input-group">
            <label htmlFor="signin-name">Full Name</label>

            <div className="input-with-icon">
              <svg
                className="field-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>

              <input
                id="signin-name"
                name="name"
                type="text"
                placeholder="e.g. Timothy Adebayo"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="username"
                autoFocus
                required
              />
            </div>
          </div>

          <div className="details-input-group">
            <label htmlFor="signin-password">Password</label>

            <div className="input-with-icon signin-password-wrap">
              <svg
                className="field-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>

              <input
                id="signin-password"
                name="password"
                className="signin-password-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="signin-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="details-signup-btn"
            disabled={isSigningIn}
          >
            <span>{isSigningIn ? 'Signing in...' : 'Sign In'}</span>
            <span className="signup-arrow">→</span>
          </button>

          <p className="details-auth-switch">
            New to QuickBite?{' '}
            <button type="button" onClick={onCreateAccount}>
              Create an account
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
