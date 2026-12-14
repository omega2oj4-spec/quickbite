import { useState, useRef, useEffect } from 'react'
import HeartButton from './HeartButton'
import './Navbar.css'

export default function Navbar({
  cartCount = 0,
  favCount = 0,
  onCartClick,
  onTrackOrder,
  onFavoritesClick,
  onNavigateHome,
  onRestaurantsClick,
  user,
  onEditProfile,
  onLogout,
  defaultActiveNav = 'Home',
}) {
  const [activeNav, setActiveNav] = useState(defaultActiveNav)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileRef = useRef(null)

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Restaurants', href: '#menu' },
    { name: 'Track Order', href: '#orders' },
  ]

  const handleNavClick = (linkName) => {
    setActiveNav(linkName)
    if (linkName === 'Home') {
      if (onNavigateHome) {
        onNavigateHome()
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } else if (linkName === 'Restaurants') {
      if (onRestaurantsClick) {
        onRestaurantsClick()
        return
      }

      const menuEl = document.getElementById('menu') || document.getElementById('popular')
      if (menuEl) {
        menuEl.scrollIntoView({ behavior: 'smooth' })
      } else if (onNavigateHome) {
        onNavigateHome()
      }
    } else if (linkName === 'Track Order' && onTrackOrder) {
      onTrackOrder()
    }
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsProfileOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <header className="quickbite-navbar">
      <div className="navbar-inner">
        {/* Brand / Logo */}
        <a href="#home" className="brand-group" aria-label="QuickBite home" onClick={(e) => {
          e.preventDefault()
          handleNavClick('Home')
        }}>
          <div className="brand-chef-hat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"></path>
              <line x1="6" y1="17" x2="18" y2="17"></line>
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">
              Quick<span className="brand-accent">Bite</span>
            </span>
            <span className="brand-tagline">GOOD FOOD • HAPPY MOOD</span>
          </div>
        </a>

        {/* Navigation Links */}
        <nav className="nav-links-menu" aria-label="Main Navigation">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className={`nav-item ${activeNav === link.name ? 'active' : ''}`}
              aria-current={activeNav === link.name ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault()
                handleNavClick(link.name)
              }}
            >
              {link.name}
              {activeNav === link.name && <span className="active-indicator"></span>}
            </a>
          ))}

          {/* Heart / Favourites Icon beside nav links */}
          <div className="nav-search-module">
            <HeartButton
              className={`nav-heart-btn ${favCount > 0 ? 'has-favorites' : ''}`}
              isFavorite={false}
              onClick={onFavoritesClick}
              label={favCount > 0 ? `View favourites (${favCount})` : 'View favourites'}
              compact
            />
            {favCount > 0 && (
              <span className="nav-fav-bubble" aria-hidden="true">
                {favCount}
              </span>
            )}
          </div>
        </nav>

        {/* Right Action Controls */}
        <div className="nav-controls">
          {/* Cart Icon with badge */}
          <button
            type="button"
            className="nav-icon-btn cart-trigger"
            onClick={onCartClick}
            aria-label={`Cart with ${cartCount} items`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <span className="cart-bubble">{cartCount}</span>
          </button>

          {/* User Initial Avatar Badge */}
          {user && (
            <div className="nav-user-wrapper" ref={profileRef}>
              <button
                type="button"
                className="user-avatar-badge-btn"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
                aria-label={`User profile: ${user.name}`}
                title={`Profile: ${user.name} (${user.initial || user.name.charAt(0).toUpperCase()})`}
              >
                <span>{user.initial || user.name.charAt(0).toUpperCase()}</span>
              </button>

              {isProfileOpen && (
                <div className="user-profile-popover">
                  <div className="popover-header">
                    <div className="popover-avatar">
                      <span>{user.initial || user.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="popover-details">
                      <strong className="popover-name">{user.name}</strong>
                      <span className="popover-email">{user.gmail || user.email}</span>
                      <span className="popover-phone">{user.phone}</span>
                      {user.location && (
                        <span className="popover-phone">📍 {user.location}</span>
                      )}
                    </div>
                  </div>
                  <div className="popover-actions">
                    <button
                      type="button"
                      className="popover-action-btn"
                      onClick={() => {
                        setIsProfileOpen(false)
                        if (onEditProfile) onEditProfile()
                      }}
                    >
                      Edit Details
                    </button>
                    {onLogout && (
                      <button
                        type="button"
                        className="popover-logout-btn"
                        onClick={() => {
                          setIsProfileOpen(false)
                          onLogout()
                        }}
                      >
                        Sign Out
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
