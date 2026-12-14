import { useEffect, useState } from 'react'
import { useSessionState } from '../utils/useSessionState'
import './Cart.css'

export default function Cart({
  user,
  cartItems = [],
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onNavigateHome,
  onEditProfile,
  onCheckout,
  onTrackOrder,
  onBack,
}) {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useSessionState(
    'quickbite_view_cart_payment_method',
    'cash'
  )
  const [placedOrder, setPlacedOrder] = useState(null)

  useEffect(() => {
    const isModalOpen = isPaymentOpen || isCheckoutOpen
    const previousOverflow = document.body.style.overflow

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isPaymentOpen) setIsPaymentOpen(false)
        if (isCheckoutOpen) setIsCheckoutOpen(false)
      }
    }

    if (isModalOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isPaymentOpen, isCheckoutOpen])

  const getItemPrice = (item) => {
    let p = 6500
    if (typeof item.priceNum === 'number' && !isNaN(item.priceNum)) {
      p = item.priceNum
    } else if (typeof item.price === 'number' && !isNaN(item.price)) {
      p = item.price
    } else if (typeof item.price === 'string') {
      const clean = item.price.replace(/[^0-9]/g, '')
      if (clean) p = parseInt(clean, 10)
    }
    return p
  }

  // Calculate totals
  const subtotal = cartItems.reduce((acc, item) => acc + getItemPrice(item) * item.quantity, 0)
  const deliveryFee = cartItems.length > 0 ? 2000 : 0
  const total = subtotal + deliveryFee

  const formatNaira = (amount) => {
    return `₦${amount.toLocaleString()}`
  }

  const deliveryLocation = user?.location || 'Lagos, Nigeria'

  const handleCheckout = () => {
    if (cartItems.length === 0 || !onCheckout) return
    setIsPaymentOpen(true)
  }

  const handlePlaceOrder = () => {
    if (!onCheckout) return
    const order = onCheckout({
      items: cartItems,
      subtotal,
      deliveryFee,
      total,
      location: deliveryLocation,
      paymentMethod,
    })
    setPlacedOrder(order)
    setIsPaymentOpen(false)
    setIsCheckoutOpen(true)
  }

  const paymentLabel = paymentMethod === 'transfer' ? 'Bank Transfer' : 'Cash on Delivery'
  const placeOrderLabel = paymentMethod === 'transfer' ? 'Pay & Place Order' : 'Place Order'
  const confirmedTotal = placedOrder?.total ?? total

  return (
    <div className="cart-page-wrapper">
      {/* Top Navigation Bar */}
      <header className="cart-navbar">
        <div className="cart-navbar-inner">
          {/* Center Brand Logo */}
          <button type="button" className="cart-brand-logo" onClick={onNavigateHome}>
            <svg className="brand-chef-hat-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"></path>
              <line x1="6" y1="17" x2="18" y2="17"></line>
            </svg>
            <span className="brand-logo-text">
              Quick<span className="brand-accent">Bite</span>
            </span>
          </button>

          {/* Right Action Controls */}
          <div className="cart-header-actions">
            {/* Cart Icon with badge count */}
            <button
              type="button"
              className="cart-action-btn cart-icon-badge"
              title="Cart"
              aria-label={`Cart with ${cartItems.reduce((acc, i) => acc + i.quantity, 0)} items`}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <span className="cart-bubble-num">{cartItems.reduce((acc, i) => acc + i.quantity, 0)}</span>
            </button>

            {/* User Initial Avatar Badge (Matching 'T' badge) */}
            <button
              type="button"
              className="cart-user-avatar-badge"
              onClick={onEditProfile}
              title={`Logged in as ${user?.name || 'User'}`}
            >
              <span>{user?.initial || 'T'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Cart Content */}
      <main className="cart-main-container">
        {/* Top bar with Back Button */}
        <div className="cart-top-bar-sub">
          <button type="button" className="cart-back-link-btn" onClick={onBack || onNavigateHome}>
            <span className="back-arrow-icon">&larr;</span>
            <span>Back</span>
          </button>
          {onTrackOrder && (
            <button type="button" className="cart-track-order-btn" onClick={onTrackOrder}>
              Track My Order <span aria-hidden="true">&rarr;</span>
            </button>
          )}
        </div>

        <div className="cart-layout-grid">
          {/* Left Column: Cart Items List */}
          <section className="cart-items-column">
            {cartItems.length === 0 ? (
              <div className="cart-empty-state">
                <div className="empty-cart-icon">🛒</div>
                <h3>Your Cart is Empty</h3>
                <p>Looks like you haven't added any meals yet.</p>
                <button type="button" className="cart-browse-btn" onClick={onNavigateHome}>
                  Browse Menu & Spots
                </button>
              </div>
            ) : (
              <div className="cart-items-list">
                {cartItems.map((item) => (
                  <div className="cart-item-card" key={item.id}>
                    <img src={item.image} alt={item.name} className="cart-item-thumb" />

                    <div className="cart-item-details">
                      <h4 className="cart-item-title">{item.name}</h4>
                      <span className="cart-item-unit-price">{formatNaira(getItemPrice(item))}</span>

                      <div className="cart-quantity-controls">
                        <button
                          type="button"
                          className="qty-btn minus"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          &minus;
                        </button>
                        <span className="qty-number">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn plus"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <div className="cart-item-total-price">
                        {formatNaira(getItemPrice(item) * item.quantity)}
                      </div>
                    </div>

                    {/* Delete Item Button (Amber Trash Can) */}
                    <button
                      type="button"
                      className="cart-trash-btn"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      title="Remove item"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18"></path>
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                      </svg>
                    </button>
                  </div>
                ))}

                {/* Clear Cart Button */}
                <div className="cart-footer-actions">
                  <button type="button" className="clear-cart-btn" onClick={onClearCart}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18"></path>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                    </svg>
                    <span>Clear Cart</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Right Column: Order Summary Card */}
          <aside className="cart-summary-column">
            <div className="order-summary-card">
              <h3 className="summary-title">Order Summary</h3>

              <div className="summary-deliver-to">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>
                  Delivering to <strong>{deliveryLocation}</strong>
                </span>
                <button
                  type="button"
                  onClick={onEditProfile}
                  aria-label="Edit delivery location"
                >
                  Edit
                </button>
              </div>

              <div className="summary-rows-group">
                <div className="summary-row">
                  <span className="summary-label">Subtotal</span>
                  <span className="summary-value">{formatNaira(subtotal)}</span>
                </div>

                <div className="summary-row">
                  <span className="summary-label">Delivery fee</span>
                  <span className="summary-value">{formatNaira(deliveryFee)}</span>
                </div>

                <div className="summary-divider"></div>

                <div className="summary-row total-row">
                  <span className="summary-label-total">Total</span>
                  <span className="summary-value-total">{formatNaira(total)}</span>
                </div>
              </div>

              <button
                type="button"
                className="checkout-btn"
                disabled={cartItems.length === 0}
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Payment Method Modal */}
      {isPaymentOpen && (
        <div className="checkout-modal-backdrop" onClick={() => setIsPaymentOpen(false)}>
          <div
            className="checkout-modal-card payment-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-title"
          >
            <div className="payment-modal-icon" aria-hidden="true">💳</div>
            <h3 id="payment-title">Choose Payment Method</h3>
            <p className="payment-intro">
              Order total: <strong>{formatNaira(total)}</strong>
            </p>

            <div className="payment-options">
              <button
                type="button"
                className={`payment-option${paymentMethod === 'transfer' ? ' selected' : ''}`}
                onClick={() => setPaymentMethod('transfer')}
                aria-pressed={paymentMethod === 'transfer'}
              >
                <span className="payment-option-icon" aria-hidden="true">🏦</span>
                <span className="payment-option-copy">
                  <strong>Bank Transfer</strong>
                  <small>Transfer to QuickBite before delivery</small>
                </span>
                <span className="payment-option-check" aria-hidden="true">
                  {paymentMethod === 'transfer' ? '✓' : ''}
                </span>
              </button>

              <button
                type="button"
                className={`payment-option${paymentMethod === 'cash' ? ' selected' : ''}`}
                onClick={() => setPaymentMethod('cash')}
                aria-pressed={paymentMethod === 'cash'}
              >
                <span className="payment-option-icon" aria-hidden="true">💵</span>
                <span className="payment-option-copy">
                  <strong>Cash on Delivery</strong>
                  <small>Pay the rider when your food arrives</small>
                </span>
                <span className="payment-option-check" aria-hidden="true">
                  {paymentMethod === 'cash' ? '✓' : ''}
                </span>
              </button>
            </div>

            {paymentMethod === 'transfer' ? (
              <div className="payment-detail-panel">
                <p className="payment-detail-title">Demo transfer details:</p>
                <div className="bank-details">
                  <div>
                    <span>Account name</span>
                    <strong>QuickBite Foods</strong>
                  </div>
                  <div>
                    <span>Bank</span>
                    <strong>QuickBite Bank</strong>
                  </div>
                  <div>
                    <span>Account number</span>
                    <strong>0123456789</strong>
                  </div>
                </div>
                <p className="payment-demo-note">
                  Demo checkout only — no real payment is collected.
                </p>
              </div>
            ) : (
              <div className="payment-detail-panel cash-detail-panel">
                <p>
                  Keep <strong>{formatNaira(total)}</strong> ready and pay when your order arrives at <strong>{deliveryLocation}</strong>.
                </p>
              </div>
            )}

            <button type="button" className="checkout-done-btn" onClick={handlePlaceOrder}>
              {placeOrderLabel}
            </button>
            <button
              type="button"
              className="checkout-secondary-btn"
              onClick={() => setIsPaymentOpen(false)}
            >
              Back to Cart
            </button>
          </div>
        </div>
      )}

      {/* Checkout Success Modal */}
      {isCheckoutOpen && (
        <div className="checkout-modal-backdrop" onClick={() => setIsCheckoutOpen(false)}>
          <div
            className="checkout-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-confirmed-title"
          >
            <div className="checkout-success-icon">🎉</div>
            <h3 id="order-confirmed-title">Order Confirmed!</h3>
            <p className="checkout-recipient">
              Thank you, <strong>{user?.name || 'Customer'}</strong>!
            </p>
            {placedOrder?.id && (
              <p className="checkout-order-id">Order <strong>{placedOrder.id}</strong></p>
            )}
            <p className="checkout-details">
              Your order of <strong>{formatNaira(confirmedTotal)}</strong> will be delivered to <strong>{deliveryLocation}</strong> in about <strong>30 seconds</strong> in this demo.
            </p>
            <p className="checkout-payment-method">
              Payment method: <strong>{paymentLabel}</strong>
            </p>
            {user?.phone && (
              <p className="checkout-contact">We will contact you on <strong>{user.phone}</strong>.</p>
            )}
            <button
              type="button"
              className="checkout-done-btn"
              onClick={() => {
                setIsCheckoutOpen(false)
                if (onTrackOrder) onTrackOrder()
              }}
            >
              Track My Order →
            </button>
            <button
              type="button"
              className="checkout-secondary-btn"
              onClick={() => {
                setIsCheckoutOpen(false)
                onNavigateHome()
              }}
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
