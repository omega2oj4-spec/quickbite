import { useEffect, useRef, useState } from 'react'
import Navbar from './Navbar'
import {
  DELIVERY_DURATION_MS,
  ORDER_STAGES,
  formatEta,
  formatOrderDate,
  getOrderStage,
  isOrderActive,
} from '../utils/orderTracking'
import './Orders.css'

export default function Orders({
  user,
  orders = [],
  cartCount = 0,
  favCount = 0,
  onReorder,
  onOpenCart,
  onEditProfile,
  onLogout,
  onOpenFavorites,
  onBrowse,
  onNavigateHome,
  onNavigateRestaurants,
}) {
  const [now, setNow] = useState(() => Date.now())
  const [copiedOrderId, setCopiedOrderId] = useState(null)
  const copyTimeoutRef = useRef(null)

  useEffect(
    () => () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current)
      }
    },
    []
  )

  // Keeps the tracking timeline moving without a page refresh.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const sortedOrders = [...orders].sort((a, b) => b.placedAt - a.placedAt)
  const activeOrders = sortedOrders.filter((order) => isOrderActive(order, now))
  const pastOrders = sortedOrders.filter((order) => !isOrderActive(order, now))

  const formatNaira = (amount) => `₦${Number(amount || 0).toLocaleString()}`

  const handleCopyOrderId = async (id) => {
    if (!navigator.clipboard?.writeText) return

    try {
      await navigator.clipboard.writeText(id)
      setCopiedOrderId(id)

      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current)
      }

      copyTimeoutRef.current = setTimeout(() => setCopiedOrderId(null), 1800)
    } catch (error) {
      console.warn('Could not copy order ID:', error)
    }
  }

  const renderOrderCard = (order) => {
    const tracking = getOrderStage(order, now)
    const itemCount = order.items.reduce((acc, item) => acc + item.quantity, 0)
    const progressPercent = Math.min(100, (tracking.elapsed / DELIVERY_DURATION_MS) * 100)

    return (
      <article className={`order-card ${tracking.isDelivered ? 'is-delivered' : ''}`} key={order.id}>
        <div className="order-card-header">
          <div className="order-heading">
            <span className="order-id">Order {order.id}</span>
            <span className="order-date">Placed {formatOrderDate(order.placedAt)}</span>
            <button
              type="button"
              className="order-copy-btn"
              onClick={() => handleCopyOrderId(order.id)}
              aria-label={`Copy order ID ${order.id}`}
            >
              {copiedOrderId === order.id ? 'Copied!' : 'Copy ID'}
            </button>
          </div>
          <span className={`order-status-chip ${tracking.isDelivered ? 'done' : ''}`}>
            {tracking.isDelivered ? '✓ Delivered' : tracking.stage.label}
          </span>
        </div>

        <div className="order-brief">
          <div className="order-thumbs">
            {order.items.slice(0, 3).map((item) => (
              <img key={item.id} src={item.image} alt={item.name} loading="lazy" />
            ))}
            {order.items.length > 3 && (
              <span className="order-thumb-more">+{order.items.length - 3}</span>
            )}
          </div>
          <div className="order-brief-text">
            <strong>{itemCount} {itemCount === 1 ? 'item' : 'items'}</strong>
            <span>{order.items.map((item) => item.name).join(', ')}</span>
          </div>
          <span className="order-brief-total">{formatNaira(order.total)}</span>
        </div>

        {tracking.isDelivered ? (
          <p className="order-delivered-note">✅ Delivered — we hope you enjoyed your meal!</p>
        ) : (
          <div className="order-tracker">
            <div className="order-tracker-headline">
              <strong>
                <span aria-hidden="true">{tracking.stage.icon}</span> {tracking.stage.label}
              </strong>
              <span className="order-eta">
                Arriving in about <strong>{formatEta(tracking.secondsRemaining)}</strong>
              </span>
            </div>
            <p className="order-tracker-detail">{tracking.stage.detail}</p>

            <div
              className="order-progress-track"
              role="progressbar"
              aria-label="Order progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <div className="order-progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>

            <ol className="order-steps">
              {ORDER_STAGES.map((stage, index) => (
                <li
                  key={stage.id}
                  className={
                    index < tracking.index
                      ? 'done'
                      : index === tracking.index
                      ? 'current'
                      : 'upcoming'
                  }
                >
                  <span className="order-step-dot">{index < tracking.index ? '✓' : stage.icon}</span>
                  <span className="order-step-label">{stage.label}</span>
                </li>
              ))}
            </ol>
            <p className="order-demo-note">Status advances automatically in about 30 seconds in this demo.</p>
          </div>
        )}

        <div className="order-meta-row">
          <span>📍 Delivering to <strong>{order.location || 'Lagos, Nigeria'}</strong></span>
          <span>
            {order.paymentMethod === 'transfer' ? 'Paid by bank transfer' : 'Pay on delivery'} {formatNaira(order.total)} (incl. {formatNaira(order.deliveryFee)} delivery)
          </span>
        </div>

        <div className="order-card-actions">
          <button type="button" className="order-reorder-btn" onClick={() => onReorder && onReorder(order)}>
            Order Again
          </button>
          {cartCount > 0 && (
            <button type="button" className="order-view-cart-btn" onClick={onOpenCart}>
              View Cart ({cartCount})
            </button>
          )}
        </div>
      </article>
    )
  }

  return (
    <div className="orders-page">
      <Navbar
        cartCount={cartCount}
        favCount={favCount}
        defaultActiveNav="Track Order"
        onCartClick={onOpenCart}
        onTrackOrder={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        user={user}
        onEditProfile={onEditProfile}
        onLogout={onLogout}
        onFavoritesClick={onOpenFavorites}
        onNavigateHome={onNavigateHome}
        onRestaurantsClick={onNavigateRestaurants}
      />

      <main className="orders-main">
        <div className="orders-header">
          <div>
            <h1>Your Orders</h1>
            <p>Track your meals from the kitchen to your doorstep.</p>
          </div>
          {onBrowse && (
            <button type="button" className="orders-browse-btn" onClick={onBrowse}>
              Browse Restaurants
            </button>
          )}
        </div>

        {sortedOrders.length === 0 ? (
          <div className="orders-empty">
            <div className="orders-empty-icon">📦</div>
            <h2>No orders yet</h2>
            <p>Once you place an order, you can follow its progress right here.</p>
            {onBrowse && (
              <button type="button" className="orders-empty-btn" onClick={onBrowse}>
                Find something delicious
              </button>
            )}
          </div>
        ) : (
          <>
            {activeOrders.length > 0 && (
              <section className="orders-section">
                <h2 className="orders-section-title">
                  Tracking now <span>{activeOrders.length}</span>
                </h2>
                <div className="orders-list">{activeOrders.map(renderOrderCard)}</div>
              </section>
            )}

            {pastOrders.length > 0 && (
              <section className="orders-section">
                <h2 className="orders-section-title">Past orders</h2>
                <div className="orders-list">{pastOrders.map(renderOrderCard)}</div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}
