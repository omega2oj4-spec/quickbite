import Navbar from './Navbar'
import HeartButton from './HeartButton'
import { lagosRestaurants } from '../data/restaurantsData'
import { useSessionState } from '../utils/useSessionState'
import './Favorites.css'

export default function Favorites({
  user,
  cartItems = [],
  onOpenCart,
  onEditProfile,
  onLogout,
  favRestaurantIds = [],
  onToggleRestaurantFav,
  onOpenRestaurant,
  onOpenOrders,
  onBrowse,
  onNavigateHome,
  onNavigateRestaurants,
  favMeals = [],
  onToggleMealFav,
}) {
  const [activeTab, setActiveTab] = useSessionState(
    'quickbite_view_favorites_tab',
    'restaurants'
  )

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)
  const favRestaurants = lagosRestaurants.filter((r) => favRestaurantIds.includes(r.id))
  const favCount = favRestaurants.length + favMeals.length

  return (
    <div className="favorites-page">
      <Navbar
        cartCount={cartCount}
        favCount={favCount}
        onCartClick={onOpenCart}
        user={user}
        onEditProfile={onEditProfile}
        onLogout={onLogout}
        onTrackOrder={onOpenOrders}
        onFavoritesClick={onBrowse}
        onNavigateHome={onNavigateHome}
        onRestaurantsClick={onNavigateRestaurants}
      />

      <main className="favorites-main">
        <h1 className="favorites-title">
          Favorites
          {favCount > 0 && <span className="favorites-total-count">{favCount}</span>}
        </h1>

        {/* Tabs */}
        <div className="favorites-tabs">
          <button
            type="button"
            className={`fav-tab ${activeTab === 'restaurants' ? 'active' : ''}`}
            onClick={() => setActiveTab('restaurants')}
          >
            <span>Restaurants</span>
            {favRestaurants.length > 0 && (
              <span className="fav-tab-count">{favRestaurants.length}</span>
            )}
          </button>
          <button
            type="button"
            className={`fav-tab ${activeTab === 'meals' ? 'active' : ''}`}
            onClick={() => setActiveTab('meals')}
          >
            <span>Meals</span>
            {favMeals.length > 0 && (
              <span className="fav-tab-count">{favMeals.length}</span>
            )}
          </button>
        </div>

        {/* Restaurants Grid */}
        {activeTab === 'restaurants' && (
          <>
            {favRestaurants.length === 0 ? (
              <div className="favorites-empty">
                <div className="empty-heart-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <p className="empty-title">No favourite restaurants yet</p>
                <p className="empty-sub">Tap the ❤️ on any restaurant to save it here.</p>
                {onBrowse && (
                  <button type="button" className="favorites-browse-btn" onClick={onBrowse}>
                    Explore restaurants
                  </button>
                )}
              </div>
            ) : (
              <div className="favorites-grid">
                {favRestaurants.map((restaurant) => (
                  <div
                    key={restaurant.id}
                    className="fav-card"
                    role="button"
                    tabIndex={0}
                    aria-label={`View menu for ${restaurant.name}`}
                    onClick={() => onOpenRestaurant && onOpenRestaurant(restaurant)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        if (onOpenRestaurant) onOpenRestaurant(restaurant)
                      }
                    }}
                  >
                    <div className="fav-card-image-wrap">
                      <img
                        src={restaurant.image}
                        alt={restaurant.name}
                        className="fav-card-img"
                        loading="lazy"
                      />
                      {restaurant.discount && (
                        <span className="fav-discount-badge">{restaurant.discount}</span>
                      )}
                      <HeartButton
                        className="fav-heart-btn"
                        isFavorite
                        onClick={(e) => {
                          e.stopPropagation()
                          if (onToggleRestaurantFav) onToggleRestaurantFav(restaurant.id)
                        }}
                        label={`Remove ${restaurant.name} from favourites`}
                      />
                    </div>
                    <div className="fav-card-info">
                      <h3 className="fav-card-name">{restaurant.name}</h3>
                      <p className="fav-card-cuisine">{restaurant.cuisine}</p>
                      <div className="fav-card-meta">
                        <span className="fav-star">⭐</span>
                        <span className="fav-rating">{restaurant.rating}</span>
                        <span className="fav-dot"> · </span>
                        <span className="fav-time">{restaurant.deliveryTime}</span>
                      </div>
                      <p className="fav-delivery-fee">{restaurant.deliveryFee}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Meals Grid */}
        {activeTab === 'meals' && (
          <>
            {favMeals.length === 0 ? (
              <div className="favorites-empty">
                <div className="empty-heart-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <p className="empty-title">No favourite meals yet</p>
                <p className="empty-sub">Tap the ❤️ on any meal to save it here.</p>
                {onBrowse && (
                  <button type="button" className="favorites-browse-btn" onClick={onBrowse}>
                    Browse the menu
                  </button>
                )}
              </div>
            ) : (
              <div className="favorites-grid">
                {favMeals.map((meal) => (
                  <div key={meal.id} className="fav-card">
                    <div className="fav-card-image-wrap">
                      <img
                        src={meal.image}
                        alt={meal.name}
                        className="fav-card-img"
                        loading="lazy"
                      />
                      {meal.discount && (
                        <span className="fav-discount-badge">{meal.discount}</span>
                      )}
                      <HeartButton
                        className="fav-heart-btn"
                        isFavorite
                        onClick={() => onToggleMealFav && onToggleMealFav(meal)}
                        label={`Remove ${meal.name} from favourites`}
                      />
                    </div>
                    <div className="fav-card-info">
                      <h3 className="fav-card-name">{meal.name}</h3>
                      <p className="fav-card-cuisine">{meal.category}</p>
                      <p className="fav-delivery-fee">{meal.price}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
