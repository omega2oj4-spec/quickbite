import { useState, useMemo } from 'react'
import Navbar from './Navbar'
import HeartButton from './HeartButton'
import { getRestaurantMenu } from '../data/menuGenerator'
import { useSessionState } from '../utils/useSessionState'
import fineDiningImg from '../assets/fine-dining.jpg'
import './RestaurantDetail.css'

function hashStr(str) {
  let h = 5381
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i)
  }
  return Math.abs(h >>> 0)
}

function getRestaurantExtras(restaurant) {
  const h = hashStr(restaurant.id)
  const reviewCount = 50 + (h % 950)
  const isOpen = (h % 10) !== 0
  const descriptions = [
    `${restaurant.name} is a beloved Lagos dining destination known for exceptional ${restaurant.cuisine.toLowerCase()} cuisine. Our chefs craft every dish using the freshest local and imported ingredients.`,
    `Experience the finest ${restaurant.cuisine.toLowerCase()} at ${restaurant.name}. We pride ourselves on authentic flavours, warm hospitality and an atmosphere that keeps customers coming back.`,
    `At ${restaurant.name}, we bring you an authentic taste of ${restaurant.cuisine.toLowerCase()} right here in Lagos. From our carefully curated menu to our welcoming ambiance, every visit is a culinary journey.`,
    `${restaurant.name} has been serving Lagos with top-quality ${restaurant.cuisine.toLowerCase()} cuisine. Our commitment to taste, freshness and service makes us a city favourite.`,
    `Discover a world of flavour at ${restaurant.name}. Our ${restaurant.cuisine.toLowerCase()} menu is crafted by experienced chefs passionate about delivering the perfect meal every time.`,
  ]
  return { reviewCount, isOpen, description: descriptions[h % descriptions.length] }
}

export default function RestaurantDetail({
  restaurant,
  user,
  cartItems = [],
  onAddToCart,
  onOpenCart,
  onEditProfile,
  onLogout,
  onBack,
  onNavigateHome,
  onOpenFavorites,
  onOpenOrders,
  favMeals = [],
  favCount = favMeals.length,
  onToggleMealFav,
}) {
  const [activeCategory, setActiveCategory] = useSessionState(
    `quickbite_view_restaurant_${restaurant.id}_category`,
    'Popular'
  )
  const [searchQuery, setSearchQuery] = useSessionState(
    `quickbite_view_restaurant_${restaurant.id}_search`,
    ''
  )
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)

  const menuItems = useMemo(() => getRestaurantMenu(restaurant), [restaurant])
  const extras = useMemo(() => getRestaurantExtras(restaurant), [restaurant])

  // Build category list: Popular first, then unique categories from menu items
  const categories = useMemo(() => {
    const cats = new Set(menuItems.map((i) => i.category))
    return ['Popular', ...cats]
  }, [menuItems])

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat =
        activeCategory === 'Popular' ? item.isPopular : item.category === activeCategory
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      return matchesCat && matchesSearch
    })
  }, [menuItems, activeCategory, searchQuery])

  const handleAdd = (item) => {
    if (onAddToCart) {
      onAddToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        priceNum: item.priceNum,
        image: item.image,
      })
    }
  }

  return (
    <div className="rd-page">
      <Navbar
        user={user}
        defaultActiveNav="Restaurants"
        cartCount={cartCount}
        favCount={favCount}
        onCartClick={onOpenCart}
        onEditProfile={onEditProfile}
        onLogout={onLogout}
        onFavoritesClick={onOpenFavorites}
        onTrackOrder={onOpenOrders}
        onNavigateHome={onNavigateHome}
      />

      {/* Hero Banner */}
      <div className="rd-hero">
        <img
          className="rd-hero-img"
          src={restaurant.image}
          alt={restaurant.name}
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = fineDiningImg
          }}
        />
        <div className="rd-hero-overlay" />
        <div className="rd-hero-content">
          <button className="rd-back-btn" onClick={onBack} type="button">
            ← Back
          </button>
          <div className="rd-hero-badges">
            {restaurant.discount && (
              <span className="rd-discount-chip">{restaurant.discount}</span>
            )}
            <span className={`rd-status-chip ${extras.isOpen ? 'open' : 'closed'}`}>
              {extras.isOpen ? '● Open Now' : '● Closed'}
            </span>
          </div>
          <h1 className="rd-restaurant-name">{restaurant.name}</h1>
          <p className="rd-cuisine-label">{restaurant.cuisine}</p>
          <div className="rd-meta-row">
            <span className="rd-chip rd-chip--rating">⭐ {restaurant.rating}</span>
            <span className="rd-chip">({extras.reviewCount.toLocaleString()} reviews)</span>
            <span className="rd-chip">🕐 {restaurant.deliveryTime}</span>
            <span className="rd-chip">🛵 {restaurant.deliveryFee}</span>
          </div>
        </div>
      </div>

      {/* Description Bar */}
      <div className="rd-description-bar">
        <p className="rd-description">{extras.description}</p>
      </div>

      {/* Menu Section */}
      <section className="rd-menu-section">
        {/* Search */}
        <div className="rd-search-wrap">
          <div className="rd-search-box">
            <svg
              className="rd-search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="rd-search-input"
              placeholder={`Search ${restaurant.name}'s menu…`}
              aria-label={`Search ${restaurant.name}'s menu`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="rd-search-clear"
                onClick={() => setSearchQuery('')}
                type="button"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="rd-category-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`rd-cat-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
            >
              {cat}
            </button>
          ))}
        </div>

        <h2 className="rd-menu-heading">
          {activeCategory === 'Popular' ? '🔥 Popular Dishes' : activeCategory}
          <span className="rd-menu-count"> ({filteredItems.length} items)</span>
        </h2>

        {filteredItems.length === 0 ? (
          <div className="rd-empty-state">
            <div className="rd-empty-icon">🍽️</div>
            <p>No items found{searchQuery ? ` for "${searchQuery}"` : ''}.</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="rd-reset-btn"
                type="button"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="rd-food-grid">
            {filteredItems.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                onAddToCart={handleAdd}
                isFavorite={favMeals.some((meal) => meal.id === item.id)}
                onToggleFavorite={onToggleMealFav}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function FoodCard({ item, onAddToCart, isFavorite = false, onToggleFavorite }) {
  const [imgSrc, setImgSrc] = useState(item.image)

  return (
    <div className="rd-food-card">
      <div className="rd-food-img-wrap">
        <img
          className="rd-food-img"
          src={imgSrc}
          alt={item.name}
          loading="lazy"
          onError={() =>
            setImgSrc(
              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'
            )
          }
        />
        <div className="rd-food-badges">
          <div className="rd-food-badges-left">
            {item.isPopular && <span className="rd-popular-badge">Popular</span>}
          </div>
          <HeartButton
            className="rd-food-fav-btn"
            isFavorite={isFavorite}
            onClick={() => onToggleFavorite && onToggleFavorite(item)}
            label={`Save ${item.name} to favourites`}
            compact
          />
        </div>
      </div>
      <div className="rd-food-info">
        <h3 className="rd-food-name">{item.name}</h3>
        <span className="rd-food-cat">{item.category}</span>
        <p className="rd-food-desc">{item.description}</p>
        <div className="rd-food-meta">
          <span className="rd-food-rating">⭐ {item.rating}</span>
          <span className="rd-food-preptime">🕐 {item.prepTime}</span>
        </div>
        <div className="rd-food-footer">
          <span className="rd-food-price">{item.price}</span>
          <button
            className="rd-add-btn"
            onClick={() => onAddToCart(item)}
            type="button"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  )
}
