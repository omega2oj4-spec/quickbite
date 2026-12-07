import HeartButton from './HeartButton'
import pizzaImg from '../assets/pizza.jpg'
import burgerImg from '../assets/home-bg.jpg'
import friesImg from '../assets/food-3.jpg'
import shakeImg from '../assets/shake.jpg'
import './PopularMenu.css'

export default function PopularMenu({ onAddToCart, favMeals = [], onToggleMealFav }) {
  const popularDishes = [
    {
      id: 'margherita-pizza',
      name: 'Margherita Pizza',
      description: 'Fresh tomatoes, mozzarella, with a hint of basil.',
      price: '₦7,500',
      priceNum: 7500,
      image: pizzaImg,
      badge: 'Popular',
    },
    {
      id: 'classic-burger',
      name: 'Classic Burger',
      description: 'Juicy patty, fresh veggies, our special sauce.',
      price: '₦6,000',
      priceNum: 6000,
      image: burgerImg,
      badge: null,
    },
    {
      id: 'french-fries',
      name: 'French Fries',
      description: 'Crispy, golden and absolutely delicious.',
      price: '₦5,000',
      priceNum: 5000,
      image: friesImg,
      badge: null,
    },
    {
      id: 'chocolate-shake',
      name: 'Chocolate Shake',
      description: 'Rich, creamy and full of chocolatey goodness.',
      price: '₦5,500',
      priceNum: 5500,
      image: shakeImg,
      badge: null,
    },
  ]

  const handleAdd = (dish) => {
    if (onAddToCart) {
      onAddToCart({
        id: dish.id,
        name: dish.name,
        price: dish.price,
        priceNum: dish.priceNum,
        image: dish.image,
      })
    }
  }

  const handleViewFullMenu = () => {
    const menuEl = document.getElementById('menu')
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="popular-menu-section" id="popular">
      <div className="popular-menu-container">
        {/* Header Row */}
        <div className="popular-menu-header">
          <div className="popular-header-left">
            <div className="popular-tag-group">
              <span className="popular-tag-text">OUR SPECIALS</span>
              <span className="popular-tag-bar"></span>
            </div>
            <h2 className="popular-title">Popular Menu</h2>
            <p className="popular-subtitle">
              Explore our most loved dishes, crafted for your taste and happiness.
            </p>
          </div>

          <button
            type="button"
            className="view-full-menu-btn"
            onClick={handleViewFullMenu}
          >
            <span>View Full Menu</span>
            <span className="view-menu-arrow">→</span>
          </button>
        </div>

        {/* 4 Cards Grid */}
        <div className="popular-cards-grid">
          {popularDishes.map((dish) => {
            const isFavorite = favMeals.some((meal) => meal.id === dish.id)
            return (
            <div className="popular-dish-card" key={dish.id}>
              <div className="popular-card-image-wrap">
                <img src={dish.image} alt={dish.name} className="popular-dish-img" />
                {dish.badge && (
                  <span className="popular-yellow-badge">{dish.badge}</span>
                )}
                <HeartButton
                  className="popular-fav-btn"
                  isFavorite={isFavorite}
                  onClick={() => onToggleMealFav && onToggleMealFav(dish)}
                  label={`Save ${dish.name} to favourites`}
                  compact
                />
              </div>

              <div className="popular-card-content">
                <h3 className="popular-dish-name">{dish.name}</h3>
                <p className="popular-dish-desc">{dish.description}</p>

                <div className="popular-card-bottom">
                  <span className="popular-dish-price">{dish.price}</span>
                  <button
                    type="button"
                    className="popular-add-cart-btn"
                    onClick={() => handleAdd(dish)}
                  >
                    <svg
                      className="cart-svg-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9" cy="21" r="1"></circle>
                      <circle cx="20" cy="21" r="1"></circle>
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
