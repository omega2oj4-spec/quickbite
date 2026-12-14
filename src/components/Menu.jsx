import { useState, useMemo } from 'react'
import HeartButton from './HeartButton'
import { lagosRestaurants } from '../data/restaurantsData'
import { useSessionState } from '../utils/useSessionState'
import fineDiningImg from '../assets/fine-dining.jpg'
import './Menu.css'

export default function Menu({
  onAddToCart,
  onOpenRestaurant,
  favRestaurantIds = [],
  onToggleRestaurantFav,
}) {
  const [activeCategory, setActiveCategory] = useSessionState(
    'quickbite_view_menu_category',
    'All'
  )
  const [searchQuery, setSearchQuery] = useSessionState(
    'quickbite_view_menu_search',
    ''
  )
  const [sortBy, setSortBy] = useSessionState(
    'quickbite_view_menu_sort',
    'rating'
  )
  const [visibleCount, setVisibleCount] = useSessionState(
    'quickbite_view_menu_visible',
    12
  )
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false)

  const categories = [
    'All',
    'Trending',
    'Nigerian',
    'Grills',
    'Fast Food',
    'Fine Dining',
    'Asian',
    'Seafood',
    'Café & Bakery',
    'Intercontinental',
  ]

  const sortOptions = [
    { label: 'Highest Rating', value: 'rating' },
    { label: 'Fastest Delivery', value: 'time' },
    { label: 'Lowest Delivery Fee', value: 'fee' },
  ]

  const handleCategorySelect = (cat) => {
    setActiveCategory(cat)
    setVisibleCount(12)
  }

  const filteredSpots = useMemo(() => {
    return lagosRestaurants
      .filter((spot) => {
        // Category filter
        const matchesCategory =
          activeCategory === 'All' ||
          (spot.categories && spot.categories.includes(activeCategory))

        // Search query filter (matches name, cuisine, or signatureDish)
        const q = searchQuery.toLowerCase().trim()
        const matchesSearch =
          !q ||
          spot.name.toLowerCase().includes(q) ||
          spot.cuisine.toLowerCase().includes(q) ||
          spot.signatureDish.toLowerCase().includes(q) ||
          (spot.keywords && spot.keywords.toLowerCase().includes(q))

        return matchesCategory && matchesSearch
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating
        if (sortBy === 'time') return a.deliveryMinutes - b.deliveryMinutes
        if (sortBy === 'fee') return a.deliveryFeeNum - b.deliveryFeeNum
        return 0
      })
  }, [activeCategory, searchQuery, sortBy])

  const displayedSpots = useMemo(() => {
    return filteredSpots.slice(0, visibleCount)
  }, [filteredSpots, visibleCount])

  const hasMore = visibleCount < filteredSpots.length

  const currentSortLabel =
    sortOptions.find((opt) => opt.value === sortBy)?.label || 'Highest Rating'

  const handleItemAdd = (spot) => {
    if (onAddToCart) {
      onAddToCart({
        id: spot.id,
        name: `${spot.signatureDish} (${spot.name})`,
        price: spot.price,
        priceNum: spot.priceNum,
        image: spot.image,
      })
    }
  }

  return (
    <section className="featured-menu-section" id="menu">
      <div className="section-container">
        {/* Section Header */}
        <div className="menu-section-header">
          <div className="menu-header-tagline">
            <span className="tagline-bullet"></span>
            <span>EXPLORE {lagosRestaurants.length} LAGOS RESTAURANTS</span>
          </div>
          <h2 className="menu-section-title">Lagos Food Spots & Menus</h2>
          <p className="menu-section-subtitle">
            Order delicious meals from top restaurants across Victoria Island, Lekki, Ikoyi, Ikeja and beyond.
            <br />
            <span className="menu-new-user-hint">Tap a restaurant to browse its full menu, or add its signature dish below.</span>
          </p>
        </div>

        {/* Unified Search, Sort & Category Toolbar */}
        <div className="menu-controls-card">
          <div className="menu-search-bar-wrap">
            <div className="menu-search-input-box">
              <svg
                className="menu-search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                placeholder={`Search ${lagosRestaurants.length} restaurants by name, cuisine, or dish...`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setVisibleCount(12)
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="menu-search-clear"
                  onClick={() => {
                    setSearchQuery('')
                    setVisibleCount(12)
                  }}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="menu-toolbar-meta">
              <div className="menu-results-count">
                <strong>{filteredSpots.length}</strong> {filteredSpots.length === 1 ? 'spot' : 'spots'}
              </div>

              {/* Sort Dropdown */}
              <div className="sort-dropdown-container">
                <button
                  type="button"
                  className="sort-dropdown-btn"
                  onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                  aria-expanded={isSortDropdownOpen}
                >
                  <svg className="sort-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="4" y1="6" x2="20" y2="6"></line>
                    <line x1="7" y1="12" x2="17" y2="12"></line>
                    <line x1="10" y1="18" x2="14" y2="18"></line>
                  </svg>
                  <span>Sort: {currentSortLabel}</span>
                  <svg className={`chevron-icon ${isSortDropdownOpen ? 'rotated' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                {isSortDropdownOpen && (
                  <div className="sort-menu-popover">
                    {sortOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`sort-option-item ${sortBy === opt.value ? 'selected' : ''}`}
                        onClick={() => {
                          setSortBy(opt.value)
                          setIsSortDropdownOpen(false)
                        }}
                      >
                        {opt.label}
                        {sortBy === opt.value && <span className="sort-check">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Category Pills */}
          <div className="menu-filter-bar">
            <div className="category-pills-group" role="tablist" aria-label="Restaurant categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`category-pill-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategorySelect(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Spots Grid */}
        {displayedSpots.length === 0 ? (
          <div className="no-spots-found">
            <div className="no-spots-icon">🔍</div>
            <h3>No restaurants found</h3>
            <p>Try searching for a different name, cuisine, or clear your filters.</p>
            <button
              type="button"
              className="reset-filters-btn"
              onClick={() => {
                setActiveCategory('All')
                setSearchQuery('')
                setVisibleCount(12)
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="spots-grid">
            {displayedSpots.map((spot) => {
              const isFav = favRestaurantIds.includes(spot.id)
              return (
                <div
                  key={spot.id}
                  className="spot-card"
                  role="button"
                  tabIndex={0}
                  aria-label={`View menu for ${spot.name}`}
                  onClick={() => onOpenRestaurant && onOpenRestaurant(spot)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      if (onOpenRestaurant) onOpenRestaurant(spot)
                    }
                  }}
                >
                  <div className="spot-img-wrapper">
                    <img
                      src={spot.image}
                      alt={spot.name}
                      className="spot-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = fineDiningImg
                      }}
                    />

                    {/* Top Badges Overlay */}
                    <div className="spot-badges-container">
                      <div className="spot-badges-left">
                        {spot.discount && (
                          <span className="spot-discount-badge">{spot.discount}</span>
                        )}
                        {spot.isNew && (
                          <span className="spot-new-badge">New</span>
                        )}
                      </div>
                      <div className="spot-badges-right">
                        <HeartButton
                          className={`spot-fav-btn ${isFav ? 'favorited' : ''}`}
                          isFavorite={isFav}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (onToggleRestaurantFav) onToggleRestaurantFav(spot.id)
                          }}
                          label={`Save ${spot.name} to favourites`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="spot-card-body">
                    <h3 className="spot-name">{spot.name}</h3>

                    <p className="spot-cuisine">{spot.cuisine}</p>

                    <div className="spot-signature-row">
                      <span className="signature-dot">•</span>
                      <span className="signature-text">{spot.signatureDish}</span>
                    </div>

                    <div className="spot-meta-row">
                      <span className="spot-rating">
                        <span className="star-icon">★</span> {spot.rating}
                      </span>
                      <span className="meta-separator">&middot;</span>
                      <span className="spot-time">{spot.deliveryTime}</span>
                    </div>

                    <div className="spot-fee-row">
                      <span className="spot-fee">{spot.deliveryFee}</span>
                    </div>

                    <button
                      type="button"
                      className="spot-order-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleItemAdd(spot)
                      }}
                    >
                      <span>Add signature dish</span>
                      <span className="spot-order-price">{spot.price}</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Load More Row */}
        {hasMore && (
          <div className="menu-load-more-row">
            <button
              type="button"
              className="menu-load-more-btn"
              onClick={() => setVisibleCount((prev) => Math.min(prev + 12, filteredSpots.length))}
            >
              <span>Show More Restaurants</span>
              <span className="load-more-count">
                (Showing {displayedSpots.length} of {filteredSpots.length})
              </span>
            </button>
            <button
              type="button"
              className="menu-show-all-btn"
              onClick={() => setVisibleCount(filteredSpots.length)}
            >
              Show All ({filteredSpots.length})
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
