import { useState } from 'react'
import './Details.css'

export default function Details({ onSave, existingUser, onCancel, onSignIn }) {
  const [name, setName] = useState(existingUser?.name || '')
  const [gmail, setGmail] = useState(
    existingUser?.gmail || existingUser?.email || ''
  )
  const [phone, setPhone] = useState(existingUser?.phone || '')
  const [location, setLocation] = useState(existingUser?.location || '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Calculate the first letter of the user's name
  const initial = name.trim()
    ? name.trim().charAt(0).toUpperCase()
    : 'T'

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name.trim()) {
      setError('Please enter your name')
      return
    }

    if (!gmail.trim()) {
      setError('Please enter your email address')
      return
    }

    if (!phone.trim()) {
      setError('Please enter your phone number')
      return
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(gmail.trim())) {
      setError('Please enter a valid email address')
      return
    }

    // Password is required only for new accounts
    if (!existingUser && !password) {
      setError('Please create a password')
      return
    }

    if (!existingUser && password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    // Prepare user details
    const userData = {
      name: name.trim(),
      gmail: gmail.trim(),
      phone: phone.trim(),
      location: location.trim() || 'Lagos, Nigeria',
      initial: name.trim().charAt(0).toUpperCase(),
    }

    // Include password only during signup
    if (!existingUser) {
      userData.password = password
    }

    setError('')
    setIsSaving(true)

    try {
      await onSave(userData)
    } catch (err) {
      setError(
        err.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="details-page-wrapper">
      <div className="details-card-container">

        {/* QuickBite Brand Logo */}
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

        {/* Profile Initial Preview */}
        <div className="details-avatar-preview-box">
          <div
            className="details-avatar-circle"
            title="Your Profile Badge"
          >
            <span>{initial}</span>
          </div>

          <p className="details-avatar-label">
            {name.trim()
              ? `Profile initial: '${initial}'`
              : 'Your profile initial will appear here'}
          </p>
        </div>

        {/* Heading */}
        <div className="details-heading">
          <h2>
            {existingUser
              ? 'Update Your Profile'
              : 'Sign Up for QuickBite'}
          </h2>

          <p>
            {existingUser
              ? 'Make changes to your contact details below'
              : 'Create your account to start ordering fresh, delicious meals.'}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="details-error-alert">
            {error}
          </div>
        )}

        {/* User Details Form */}
        <form
          className="details-form"
          onSubmit={handleSubmit}
        >

          {/* Name Field */}
          <div className="details-input-group">
            <label htmlFor="user-name">
              Full Name
            </label>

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
                id="user-name"
                name="name"
                type="text"
                placeholder="e.g. Timothy Adebayo"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="name"
                autoFocus
                required
              />
            </div>
          </div>

          {/* Gmail / Email Field */}
          <div className="details-input-group">
            <label htmlFor="user-gmail">
              Gmail / Email Address
            </label>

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
                <rect
                  width="20"
                  height="16"
                  x="2"
                  y="4"
                  rx="2"
                ></rect>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
              </svg>

              <input
                id="user-gmail"
                name="email"
                type="email"
                placeholder="e.g. timothy@gmail.com"
                value={gmail}
                onChange={(e) => {
                  setGmail(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Phone Number Field */}
          <div className="details-input-group">
            <label htmlFor="user-phone">
              Phone Number
            </label>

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
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>

              <input
                id="user-phone"
                name="phone"
                type="tel"
                placeholder="e.g. +234 801 234 5678"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="tel"
                required
              />
            </div>
          </div>

          {/* Password Field - Signup Only */}
          {!existingUser && (
            <div className="details-input-group">
              <label htmlFor="user-password">
                Create Password
              </label>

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
                  <rect
                    x="3"
                    y="11"
                    width="18"
                    height="11"
                    rx="2"
                  ></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>

                <input
                  id="user-password"
                  name="password"
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </div>

              <span className="details-field-hint">
                Password must be at least 6 characters.
              </span>
            </div>
          )}

          {/* Delivery Location */}
          <div className="details-input-group">
            <label htmlFor="user-location">
              Delivery Location{' '}
              <span className="details-optional-label">
                (optional)
              </span>
            </label>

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
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>

              <input
                id="user-location"
                name="location"
                type="text"
                placeholder="e.g. Lekki Phase 1, Lagos"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="address-level2"
              />
            </div>

            <span className="details-field-hint">
              We'll use this for your delivery updates.
              Defaults to Lagos, Nigeria.
            </span>
          </div>

          {/* Sign Up / Save Changes Button */}
          <button
            type="submit"
            className="details-signup-btn"
            disabled={isSaving}
          >
            <span>
              {isSaving
                ? 'Please wait...'
                : existingUser
                  ? 'Save Changes'
                  : 'Sign Up'}
            </span>

            <span className="signup-arrow">
              →
            </span>
          </button>

          {/* Cancel Button */}
          {onCancel && (
            <button
              type="button"
              className="details-cancel-btn"
              onClick={onCancel}
            >
              Back to Home
            </button>
          )}

          {!existingUser && onSignIn && (
            <p className="details-auth-switch">
              Already have an account?{' '}
              <button type="button" onClick={onSignIn}>
                Sign in
              </button>
            </p>
          )}

        </form>
      </div>
    </div>
  )
}