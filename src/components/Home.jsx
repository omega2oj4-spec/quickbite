import Navbar from './Navbar'
import HeartButton from './HeartButton'
import PopularMenu from './PopularMenu'
import Menu from './Menu'
import { useSessionState } from '../utils/useSessionState'
import burgerImg from '../assets/home-bg.jpg'
import steakImg from '../assets/food-1.jpg'
import jollofImg from '../assets/food-2.jpg'
import loadedFriesImg from '../assets/food-3.jpg'
import efoRiroImg from '../assets/food-4.jpg'
import './Home.css'

export default function Home({
  user,
  cartItems = [],
  onAddToCart,
  onOpenCart,
  onEditProfile,
  onLogout,
  onOpenFavorites,
  onOpenOrders,
  onOpenRestaurant,
  onNavigateHome,
  favRestaurantIds = [],
  onToggleRestaurantFav,
  favMeals = [],
  onToggleMealFav,
  showWelcome = false,
  onDismissWelcome,
}) {
  const [selectedDishIndex, setSelectedDishIndex] = useSessionState(
    'quickbite_view_home_dish_index',
    0
  )
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)
  const favCount = favRestaurantIds.length + favMeals.length

  const featuredDishes = [
    {
      id: 'burger',
      name: 'Signature Pastrami Burger',
      subtitle: 'Crispy Fries + House Slaw + Iced Drink',
      category: 'Burgers',
      price: '₦6,500',
      priceNum: 6500,
      doodle: 'Best Burger in Town',
      image: burgerImg,
    },
    {
      id: 'steak',
      name: 'Sliced Ribeye Steak Plate',
      subtitle: 'Crispy Fries Basket + Garden Radish Salad',
      category: 'Steaks',
      price: '₦14,000',
      priceNum: 14000,
      doodle: 'Juicy & Tender Cut',
      image: steakImg,
    },
    {
      id: 'jollof',
      name: 'Smoky Jollof Rice Special',
      subtitle: 'Grilled Chicken + Fried Dodo Plantains + Salad',
      category: 'African Delights',
      price: '₦5,500',
      priceNum: 5500,
      doodle: 'Smoky & Authentic',
      image: jollofImg,
    },
    {
      id: 'loaded-fries',
      name: 'Cheesy Loaded Smash Fries',
      subtitle: 'Double Cheese Sauce + Crispy Bacon + Beef Smash',
      category: 'Street Bites',
      price: '₦5,000',
      priceNum: 5000,
      doodle: 'Melted Goodness',
      image: loadedFriesImg,
    },
    {
      id: 'efo-riro',
      name: 'Rich Efo Riro & Swallow',
      subtitle: 'Vegetable Stew + Assorted Meats + Pounded Yam',
      category: 'Soups & Swallow',
      price: '₦6,500',
      priceNum: 6500,
      doodle: 'Rich & Nourishing',
      image: efoRiroImg,
    },
  ]

  const activeDishIndex = featuredDishes[selectedDishIndex]
    ? selectedDishIndex
    : 0
  const activeDish = featuredDishes[activeDishIndex]

  const handleNext = () => {
    setSelectedDishIndex((activeDishIndex + 1) % featuredDishes.length)
  }

  const handlePrev = () => {
    setSelectedDishIndex(
      (activeDishIndex - 1 + featuredDishes.length) % featuredDishes.length
    )
  }

  const handleAddToCart = (dish) => {
    if (onAddToCart) {
      onAddToCart(dish)
    }
  }

  const handleOrderClick = () => {
    handleAddToCart(activeDish)
  }

  const handleExploreClick = () => {
    const menuEl = document.getElementById('menu')
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleCartClick = () => {
    if (onOpenCart) {
      onOpenCart()
    }
  }

  const isActiveDishFavorite = favMeals.some((meal) => meal.id === activeDish.id)

  return (
    <div className="quickbite-home-page">
      {/* Navbar with QuickBite branding */}
      <Navbar
        cartCount={cartCount}
        favCount={favCount}
        onCartClick={handleCartClick}
        onTrackOrder={onOpenOrders}
        user={user}
        onEditProfile={onEditProfile}
        onLogout={onLogout}
        onFavoritesClick={onOpenFavorites}
        onNavigateHome={onNavigateHome}
      />

      {/* First-visit guide — compact strip that adapts across all devices */}
      {showWelcome && (
        <section className="welcome-banner" aria-label="Welcome to QuickBite">
          <div className="welcome-banner-inner">
            <div className="welcome-intro">
              <p className="welcome-greeting">
                Hi {user?.name?.split(' ')[0] || 'there'} 👋 <span>Let&apos;s get you fed.</span>
              </p>
            </div>

            <ol className="welcome-steps">
              <li>
                <span className="welcome-step-number">1</span>
                <span>Pick a restaurant</span>
              </li>
              <li>
                <span className="welcome-step-number">2</span>
                <span>Add your meal</span>
              </li>
              <li>
                <span className="welcome-step-number">3</span>
                <span>Checkout &amp; relax</span>
              </li>
            </ol>

            {onDismissWelcome && (
              <div className="welcome-actions">
                <button
                  type="button"
                  className="welcome-dismiss-btn"
                  onClick={onDismissWelcome}
                  aria-label="Dismiss welcome guide"
                >
                  Got it
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Hero Viewport */}
      <main className="hero-viewport">
        <div className="hero-container">
          {/* Left Column: Hero Text */}
          <div className="hero-copy-column">
            <div className="hero-intro">
              <span className="hero-subtag">
                <span className="hero-subtag-dot" aria-hidden="true"></span>
                FRESH &bull; TASTY &bull; DELICIOUS
              </span>

              <h1 className="hero-main-title">
                Quick<span className="brand-accent">Bite</span>
              </h1>

              <p className="hero-tagline-sub">Delicious Food, Delivered Fast.</p>

              <p className="hero-lead-text">
                From cheesy pizzas to juicy burgers, smoky jollof rice, and tender grilled specialties, we serve fresh meals delivered hot to your doorstep.
              </p>
            </div>

            <div className="hero-actions">
              <div className="hero-cta-wrapper">
              <button
                type="button"
                className="hero-order-btn"
                onClick={handleOrderClick}
              >
                <span>Order Now · {activeDish.price}</span>
                <span className="btn-arrow-icon">&rarr;</span>
              </button>
              <button
                type="button"
                className="hero-explore-btn"
                onClick={handleExploreClick}
              >
                <span>Explore Restaurants</span>
              </button>
            </div>

            {/* Bottom 3 Trust Badges */}
            <div className="trust-features-bar">
              <div className="trust-item">
                <div className="trust-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
                  </svg>
                </div>
                <div className="trust-label">
                  <span>Fresh</span>
                  <strong>Ingredients</strong>
                </div>
              </div>

              <div className="trust-item">
                <div className="trust-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="3" width="15" height="13"></rect>
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                    <circle cx="5.5" cy="18.5" r="2.5"></circle>
                    <circle cx="18.5" cy="18.5" r="2.5"></circle>
                  </svg>
                </div>
                <div className="trust-label">
                  <span>20–30 min</span>
                  <strong>Delivery</strong>
                </div>
              </div>

              <div className="trust-item">
                <div className="trust-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <path d="m9 12 2 2 4-4"></path>
                  </svg>
                </div>
                <div className="trust-label">
                  <span>Hygienic</span>
                  <strong>&amp; Safe</strong>
                </div>
              </div>
            </div>
            </div>
          </div>

          {/* Right Column: Interactive Multi-Dish Showcase */}
          <div className="hero-visual-column">
            <div className="hero-showcase-frame">
              {/* Dynamic Doodle */}
              <div className="burger-doodle">
                <div className="doodle-rays">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className="doodle-text">{activeDish.doodle}</span>
                <svg className="doodle-arrow" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M5 28 C 15 25, 25 20, 32 10"></path>
                  <path d="M22 8 L 33 9 L 30 20"></path>
                </svg>
              </div>

              {/* Main Stage Card with Arrows */}
              <div className="burger-stage">
                <div className="burger-glow-circle"></div>

                <div className="photo-card-wrapper">
                  <img
                    src={activeDish.image}
                    alt={activeDish.name}
                    className="main-burger-photo"
                    key={activeDish.id}
                  />

                  <span className="hero-slide-pill" aria-live="polite">
                    Chef&apos;s Pick · {activeDishIndex + 1}/{featuredDishes.length}
                  </span>

                  <HeartButton
                    className="hero-fav-btn"
                    isFavorite={isActiveDishFavorite}
                    onClick={() => onToggleMealFav && onToggleMealFav(activeDish)}
                    label={`Save ${activeDish.name} to favourites`}
                  />

                  <button
                    type="button"
                    className="stage-arrow-btn prev-btn"
                    onClick={handlePrev}
                    aria-label="Previous dish"
                  >
                    &#8249;
                  </button>

                  <button
                    type="button"
                    className="stage-arrow-btn next-btn"
                    onClick={handleNext}
                    aria-label="Next dish"
                  >
                    &#8250;
                  </button>

                  {/* Floating Dish Info Overlay */}
                  <div className="stage-info-badge">
                    <div className="badge-text">
                      <span className="badge-tag">{activeDish.category}</span>
                      <strong className="badge-title">{activeDish.name}</strong>
                      <span className="badge-sub">{activeDish.subtitle}</span>
                    </div>
                    <div className="badge-action">
                      <span className="badge-price">{activeDish.price}</span>
                      <button
                        type="button"
                        className="badge-add-btn"
                        onClick={() => handleAddToCart(activeDish)}
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Thumbnail Gallery Strip */}
              <div className="dish-thumbnails-row">
                {featuredDishes.map((dish, index) => (
                  <button
                    key={dish.id}
                    type="button"
                    className={`dish-thumb-btn ${index === activeDishIndex ? 'active' : ''}`}
                    onClick={() => setSelectedDishIndex(index)}
                    title={dish.name}
                    aria-label={`Show ${dish.name}`}
                    aria-pressed={index === activeDishIndex}
                  >
                    <img src={dish.image} alt={dish.name} className="dish-thumb-img" />
                    <span className="dish-thumb-label">{dish.category}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Popular Menu / Specials Section */}
      <PopularMenu
        onAddToCart={handleAddToCart}
        favMeals={favMeals}
        onToggleMealFav={onToggleMealFav}
      />

      {/* Menu / Restaurants Section */}
      <Menu
        onAddToCart={handleAddToCart}
        onOpenRestaurant={onOpenRestaurant}
        favRestaurantIds={favRestaurantIds}
        onToggleRestaurantFav={onToggleRestaurantFav}
      />
    </div>
  )
}
