
import { supabase } from './supabase'
import { useEffect, useRef, useState } from 'react'
import Home from './components/Home'
import Details from './components/Details'
import SignIn from './components/SignIn'
import Cart from './components/Cart'
import Favorites from './components/Favorites'
import RestaurantDetail from './components/RestaurantDetail'
import Orders from './components/Orders'
import BottomNav from './components/BottomNav'
import { isOrderActive } from './utils/orderTracking'
import steakImg from './assets/food-1.jpg'
import efoRiroImg from './assets/food-4.jpg'
import './App.css'

const ACCOUNT_KEY = 'quickbite_account'
const SESSION_KEY = 'quickbite_session'

const readStoredAccount = () => {
  try {
    const savedAccount = localStorage.getItem(ACCOUNT_KEY)

    if (savedAccount) {
      const account = JSON.parse(savedAccount)

      if (account?.name && account?.password) {
        return account
      }
    }

    // Migrate accounts created before the sign-in screen existed.
    const savedUser = localStorage.getItem('quickbite_user')

    if (savedUser) {
      const legacyUser = JSON.parse(savedUser)

      if (legacyUser?.name && legacyUser?.password) {
        const account = {
          name: legacyUser.name,
          password: legacyUser.password,
          gmail: legacyUser.gmail || legacyUser.email || '',
          phone: legacyUser.phone || '',
          location: legacyUser.location || 'Lagos, Nigeria',
          id: legacyUser.id,
        }

        localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account))
        return account
      }
    }
  } catch {
    // localStorage may be unavailable in private browsing
  }

  return null
}

const getSessionUser = () => {
  try {
    if (localStorage.getItem(SESSION_KEY) !== 'active') {
      return null
    }

    const savedUser = localStorage.getItem('quickbite_user')
    return savedUser ? JSON.parse(savedUser) : null
  } catch {
    return null
  }
}

const getInitialPage = () => {
  try {
    if (
      localStorage.getItem(SESSION_KEY) === 'active' &&
      localStorage.getItem('quickbite_user')
    ) {
      return 'home'
    }

    return readStoredAccount() ? 'signin' : 'details'
  } catch {
    return 'details'
  }
}

const makeHistoryEntry = ({
  page,
  restaurant = null,
  from = null,
  index = 0,
  scrollY = 0,
}) => ({
  __quickbite: true,
  page,
  restaurant,
  from,
  index,
  scrollY,
})

const getBottomTabForPage = (page) => {
  if (page === 'favorites') return 'favorites'
  if (page === 'cart') return 'cart'
  if (page === 'orders') return 'orders'
  if (page === 'details') return 'profile'
  return 'home'
}

const defaultCartItems = [
  {
    id: 'margherita-pizza',
    name: 'Margherita Pizza',
    priceNum: 7500,
    quantity: 1,
    image: steakImg,
  },
  {
    id: 'smoky-jollof',
    name: 'Smoky Jollof Rice Special',
    priceNum: 5500,
    quantity: 1,
    image: efoRiroImg,
  },
]

function App() {
  const [user, setUser] = useState(getSessionUser)
  const [account, setAccount] = useState(readStoredAccount)
  const [signinNotice, setSigninNotice] = useState('')
  const [currentPage, setCurrentPage] = useState(getInitialPage)

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('quickbite_cart')
      if (saved) {
        return JSON.parse(saved).map((item) => {
          let price = item.priceNum

          if (typeof price !== 'number') {
            price = typeof item.price === 'number'
              ? item.price
              : parseInt(String(item.price || '').replace(/[^0-9]/g, ''), 10)
          }

          if (!price || isNaN(price) || price < 5000) {
            price = 5500
          } else if (price > 15000) {
            price = 14000
          }

          return { ...item, priceNum: price }
        })
      }

      return defaultCartItems
    } catch {
      return defaultCartItems
    }
  })

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('quickbite_orders')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimeoutRef = useRef(null)
  const historyIndexRef = useRef(0)
  const pendingScrollRef = useRef(null)
  const lastSavedScrollRef = useRef(null)
  const [navVersion, setNavVersion] = useState(0)

  const [showWelcome, setShowWelcome] = useState(() => {
    try {
      return !localStorage.getItem('quickbite_welcome_seen')
    } catch {
      return true
    }
  })

  const [favRestaurantIds, setFavRestaurantIds] = useState(() => {
    try {
      const saved = localStorage.getItem('quickbite_fav_restaurants')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [favMeals, setFavMeals] = useState(() => {
    try {
      const saved = localStorage.getItem('quickbite_fav_meals')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          return parsed.filter((item) => item && typeof item === 'object' && item.id)
        }
      }
      return []
    } catch {
      return []
    }
  })

  const [activeBottomTab, setActiveBottomTab] = useState('home')

  const showToast = (message, options = {}) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current)
    }

    setToast({
      message,
      id: Date.now(),
      showCartAction: Boolean(options.showCartAction),
    })

    toastTimeoutRef.current = setTimeout(() => {
      setToast(null)
    }, 3500)
  }

  // QuickBite restores scroll offsets itself when moving through history.
  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'

    return () => {
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [])

  // Seed the browser history with the page the app opened on.
  useEffect(() => {
    const existingState = window.history.state

    if (!existingState?.__quickbite) {
      window.history.replaceState(
        makeHistoryEntry({
          page: currentPage,
          restaurant: selectedRestaurant,
          index: 0,
          scrollY: window.scrollY,
        }),
        ''
      )
      return
    }

    historyIndexRef.current = existingState.index ?? 0

    const stateRestaurantId = existingState.restaurant?.id || null
    const pageRestaurantId = selectedRestaurant?.id || null

    // A reload can leave an old page in history.state. Keep the browser entry
    // aligned with what React is actually rendering.
    if (
      existingState.page !== currentPage ||
      stateRestaurantId !== pageRestaurantId
    ) {
      window.history.replaceState(
        makeHistoryEntry({
          page: currentPage,
          restaurant: selectedRestaurant,
          index: existingState.index ?? 0,
          scrollY: window.scrollY,
        }),
        ''
      )
    }
  }, [currentPage, selectedRestaurant])

  // Browser Back/Forward should move through the same pages as the app.
  useEffect(() => {
    const handlePopState = (event) => {
      const entry = event.state

      if (!entry?.__quickbite) return

      historyIndexRef.current = entry.index ?? 0
      pendingScrollRef.current = entry.scrollY ?? 0
      setCurrentPage(entry.page)
      setSelectedRestaurant(entry.restaurant || null)
      setActiveBottomTab(getBottomTabForPage(entry.page))
      setNavVersion((version) => version + 1)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Keep the current history entry's scroll offset up to date. This is saved
  // synchronously so a back navigation that follows a scroll never reads a
  // stale offset.
  useEffect(() => {
    const saveScrollPosition = () => {
      const state = window.history.state

      if (!state?.__quickbite) return
      if (lastSavedScrollRef.current === window.scrollY) return

      lastSavedScrollRef.current = window.scrollY
      window.history.replaceState(
        { ...state, scrollY: window.scrollY },
        ''
      )
    }

    window.addEventListener('scroll', saveScrollPosition, { passive: true })

    return () => window.removeEventListener('scroll', saveScrollPosition)
  }, [])

  // Restore scroll after the destination page has rendered.
  useEffect(() => {
    const targetScroll = pendingScrollRef.current

    if (targetScroll === null) return

    pendingScrollRef.current = null
    lastSavedScrollRef.current = targetScroll
    let secondFrame = 0

    const firstFrame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: targetScroll, left: 0, behavior: 'auto' })
      secondFrame = window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetScroll, left: 0, behavior: 'auto' })
      })
    })

    return () => {
      window.cancelAnimationFrame(firstFrame)
      if (secondFrame) window.cancelAnimationFrame(secondFrame)
    }
  }, [navVersion])

  const navigate = (nextPage, options = {}) => {
    const nextRestaurant =
      nextPage === 'restaurant'
        ? options.restaurant !== undefined
          ? options.restaurant
          : selectedRestaurant
        : null

    if (
      nextPage === currentPage &&
      (nextRestaurant?.id || null) === (selectedRestaurant?.id || null)
    ) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const currentState = window.history.state?.__quickbite
      ? window.history.state
      : makeHistoryEntry({
          page: currentPage,
          restaurant: selectedRestaurant,
          index: historyIndexRef.current,
          scrollY: window.scrollY,
        })

    const nextIndex = (currentState.index ?? historyIndexRef.current) + 1

    window.history.replaceState(
      { ...currentState, scrollY: window.scrollY },
      ''
    )
    window.history.pushState(
      makeHistoryEntry({
        page: nextPage,
        restaurant: nextRestaurant,
        from: { page: currentPage, restaurant: selectedRestaurant },
        index: nextIndex,
        scrollY: 0,
      }),
      ''
    )

    historyIndexRef.current = nextIndex
    pendingScrollRef.current = 0
    lastSavedScrollRef.current = null
    setCurrentPage(nextPage)
    setSelectedRestaurant(nextRestaurant)
    setActiveBottomTab(getBottomTabForPage(nextPage))
    setNavVersion((version) => version + 1)
  }

  // Used for auth/profile transitions that replace the current screen rather
  // than adding another Back destination.
  const replacePage = (nextPage, options = {}) => {
    const nextRestaurant =
      nextPage === 'restaurant'
        ? options.restaurant !== undefined
          ? options.restaurant
          : null
        : null

    const currentState = window.history.state?.__quickbite
      ? window.history.state
      : makeHistoryEntry({
          page: currentPage,
          restaurant: selectedRestaurant,
          index: historyIndexRef.current,
          scrollY: window.scrollY,
        })

    const entry = makeHistoryEntry({
      page: nextPage,
      restaurant: nextRestaurant,
      index: currentState.index ?? historyIndexRef.current,
      scrollY: 0,
    })

    window.history.replaceState(entry, '')
    historyIndexRef.current = entry.index
    pendingScrollRef.current = 0
    lastSavedScrollRef.current = null
    setCurrentPage(nextPage)
    setSelectedRestaurant(nextRestaurant)
    setActiveBottomTab(getBottomTabForPage(nextPage))
    setNavVersion((version) => version + 1)
  }

  const goBack = () => {
    const currentState = window.history.state

    if (currentState?.__quickbite) {
      window.history.replaceState(
        { ...currentState, scrollY: window.scrollY },
        ''
      )
    }

    const currentIndex = currentState?.__quickbite
      ? currentState.index ?? 0
      : historyIndexRef.current

    if (currentIndex > 0) {
      window.history.back()
    }
  }

  const openRestaurant = (restaurant) => {
    setActiveBottomTab('home')
    navigate('restaurant', { restaurant })
  }

  const closeRestaurant = () => goBack()

  const goHome = () => {
    if (currentPage === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate('home')
    }
  }

  const goToRestaurants = () => {
    const previous = window.history.state?.__quickbite
      ? window.history.state.from
      : null

    // When Track Order or Favorites was opened from a restaurant, the
    // Restaurants link should return to that restaurant page.
    if (previous?.page === 'restaurant' && previous.restaurant) {
      goBack()
      return
    }

    goHome()
  }

  const saveCart = (items) => {
    setCartItems(items)

    try {
      localStorage.setItem('quickbite_cart', JSON.stringify(items))
    } catch (err) {
      console.error(err)
    }
  }

  const persistAccount = (accountData) => {
    try {
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accountData))
    } catch {
      // localStorage may be unavailable in private browsing
    }

    setAccount(accountData)
  }

  // Account signup and profile saving
  const handleSaveUser = async (userData) => {
    const initial = userData.name.trim().charAt(0).toUpperCase()
    const profileData = {
      name: userData.name,
      gmail: userData.gmail,
      phone: userData.phone,
      location: userData.location,
    }

    // Existing user: update their profile
    if (user) {
      const updatedUser = {
        ...user,
        ...userData,
        initial,
      }
      delete updatedUser.password

      const updatedAccount = {
        ...(account || {}),
        ...profileData,
        password: account?.password || user.password || '',
        id: user.id,
      }

      try {
        localStorage.setItem('quickbite_user', JSON.stringify(updatedUser))
        localStorage.setItem(SESSION_KEY, 'active')
      } catch {
        // localStorage may be unavailable in private browsing
      }

      setUser(updatedUser)

      if (updatedAccount.password) {
        persistAccount(updatedAccount)
      }

      replacePage('home')
      showToast('Profile updated!')

      try {
        const { error } = await supabase
          .from('profiles')
          .update({
            name: userData.name,
            username: userData.name,
            email: userData.gmail,
            phone: userData.phone,
            location: userData.location,
          })
          .eq('id', user.id)

        if (error) {
          console.warn('Profile sync skipped:', error.message)
        }
      } catch (error) {
        console.warn('Profile sync skipped:', error)
      }

      return
    }

    // New user: save the account locally first so sign-in works even when
    // Supabase requires email confirmation or the network is unavailable.
    const newAccount = {
      ...profileData,
      password: userData.password,
      id: `local-${Date.now().toString(36)}`,
    }

    persistAccount(newAccount)

    try {
      localStorage.removeItem('quickbite_user')
      localStorage.removeItem(SESSION_KEY)
    } catch {
      // localStorage may be unavailable in private browsing
    }

    setUser(null)
    setSigninNotice(
      'Account created successfully. Sign in with your name and password.'
    )
    replacePage('signin')

    try {
      const { data, error } = await supabase.auth.signUp({
        email: userData.gmail,
        password: userData.password,
        options: {
          data: {
            name: userData.name,
            phone: userData.phone,
            location: userData.location,
          },
        },
      })

      if (error) {
        console.warn('Supabase signup skipped:', error.message)
        return
      }

      if (!data.user) {
        return
      }

      if (data.session) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: data.user.id,
            name: userData.name,
            username: userData.name,
            email: userData.gmail,
            phone: userData.phone,
            location: userData.location,
          })

        if (profileError) {
          console.warn('Profile sync skipped:', profileError.message)
        }
      }

      persistAccount({ ...newAccount, id: data.user.id })
    } catch (error) {
      console.warn('Supabase signup skipped:', error)
    }
  }

  const handleSignIn = ({ name, password }) => {
    const storedAccount = readStoredAccount()

    if (!storedAccount) {
      throw new Error('No account found. Please sign up first.')
    }

    const nameMatches =
      storedAccount.name.trim().toLowerCase() === name.trim().toLowerCase()

    if (!nameMatches || storedAccount.password !== password) {
      throw new Error('Name or password is incorrect.')
    }

    const signedInUser = {
      name: storedAccount.name,
      gmail: storedAccount.gmail,
      phone: storedAccount.phone,
      location: storedAccount.location || 'Lagos, Nigeria',
      initial: storedAccount.name.trim().charAt(0).toUpperCase(),
      id: storedAccount.id,
    }

    try {
      localStorage.setItem('quickbite_user', JSON.stringify(signedInUser))
      localStorage.setItem(SESSION_KEY, 'active')
    } catch {
      // localStorage may be unavailable in private browsing
    }

    setUser(signedInUser)
    setAccount(storedAccount)
    setSigninNotice('')
    replacePage('home')
    showToast(`Welcome back, ${storedAccount.name.split(' ')[0]}!`)

    // Best effort: restore the Supabase session too when available.
    if (storedAccount.gmail) {
      supabase.auth
        .signInWithPassword({
          email: storedAccount.gmail,
          password,
        })
        .catch(() => {})
    }
  }

  const handleAddToCart = (dish) => {
    let priceNum = 6500

    if (typeof dish.priceNum === 'number' && !isNaN(dish.priceNum)) {
      priceNum = dish.priceNum
    } else if (typeof dish.price === 'number' && !isNaN(dish.price)) {
      priceNum = dish.price
    } else if (typeof dish.price === 'string') {
      const clean = dish.price.replace(/[^0-9]/g, '')
      if (clean) priceNum = parseInt(clean, 10)
    }

    const itemId = dish.id || dish.name.toLowerCase().replace(/[^a-z0-9]/g, '-')
    const existingIndex = cartItems.findIndex((i) => i.id === itemId)

    let updated

    if (existingIndex > -1) {
      updated = cartItems.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: item.quantity + 1, priceNum }
          : item
      )
    } else {
      updated = [
        ...cartItems,
        {
          id: itemId,
          name: dish.name,
          priceNum,
          quantity: 1,
          image: dish.image || steakImg,
        },
      ]
    }

    saveCart(updated)
    showToast(`Added "${dish.name}" (₦${priceNum.toLocaleString()}) to your cart!`, {
      showCartAction: true,
    })
  }

  const handleUpdateQuantity = (id, delta) => {
    const updated = cartItems
      .map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta
          return newQty > 0 ? { ...item, quantity: newQty } : null
        }
        return item
      })
      .filter(Boolean)

    saveCart(updated)
  }

  const handleRemoveItem = (id) => {
    saveCart(cartItems.filter((item) => item.id !== id))
  }

  const handleClearCart = () => saveCart([])

  const placeOrder = (details) => {
    const order = {
      id: `QB-${Date.now().toString(36).toUpperCase()}`,
      placedAt: Date.now(),
      items: details.items.map((item) => ({ ...item })),
      subtotal: details.subtotal,
      deliveryFee: details.deliveryFee,
      total: details.total,
      location: details.location || user?.location || 'Lagos, Nigeria',
      paymentMethod: details.paymentMethod || 'cash',
    }

    setOrders((prev) => {
      const updated = [order, ...prev]

      try {
        localStorage.setItem('quickbite_orders', JSON.stringify(updated))
      } catch {
        // Storage can be unavailable in private browsing
      }

      return updated
    })

    saveCart([])
    showToast(`Order ${order.id} placed — track it in Orders.`)
    return order
  }

  const handleReorder = (order) => {
    setCartItems((prev) => {
      const updated = [...prev]

      order.items.forEach((item) => {
        const index = updated.findIndex((i) => i.id === item.id)

        if (index > -1) {
          updated[index] = {
            ...updated[index],
            quantity: updated[index].quantity + item.quantity,
          }
        } else {
          updated.push({ ...item })
        }
      })

      try {
        localStorage.setItem('quickbite_cart', JSON.stringify(updated))
      } catch {
        // Storage can be unavailable in private browsing
      }

      return updated
    })

    showToast(`Items from ${order.id} are back in your cart!`)
    navigate('cart')
  }

  const toggleRestaurantFav = (id) => {
    setFavRestaurantIds((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((f) => f !== id)
        : [...prev, id]

      try {
        localStorage.setItem('quickbite_fav_restaurants', JSON.stringify(updated))
      } catch {
        // Storage can be unavailable in private browsing
      }

      return updated
    })
  }

  const toggleMealFav = (meal) => {
    const isFavorite = favMeals.some((item) => item.id === meal.id)

    const updated = isFavorite
      ? favMeals.filter((item) => item.id !== meal.id)
      : [
          ...favMeals,
          {
            id: meal.id,
            name: meal.name,
            category: meal.category || 'Meal',
            price: meal.price,
            priceNum: meal.priceNum,
            image: meal.image,
          },
        ]

    setFavMeals(updated)

    try {
      localStorage.setItem('quickbite_fav_meals', JSON.stringify(updated))
    } catch {
      // Storage can be unavailable in private browsing
    }

    showToast(
      isFavorite
        ? `Removed "${meal.name}" from favourites`
        : `Saved "${meal.name}" to favourites`
    )
  }

  const dismissWelcome = () => {
    try {
      localStorage.setItem('quickbite_welcome_seen', '1')
    } catch {
      // Storage can be unavailable in private browsing
    }

    setShowWelcome(false)
  }

  const handleEditProfile = () => navigate('details')

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.warn('Supabase sign-out skipped:', error)
    }

    try {
      localStorage.removeItem('quickbite_user')
      localStorage.removeItem(SESSION_KEY)
    } catch {
      // localStorage may be unavailable in private browsing
    }

    setUser(null)
    setSigninNotice('')
    replacePage(readStoredAccount() ? 'signin' : 'details')
  }

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)
  const activeOrderCount = orders.filter((order) => isOrderActive(order)).length
  const favCount = favRestaurantIds.length + favMeals.length

  const handleBottomNavSelect = (tabId) => {
    setActiveBottomTab(tabId)

    if (tabId === 'home') {
      if (currentPage !== 'home') {
        navigate('home')
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } else if (tabId === 'favorites') {
      navigate('favorites')
    } else if (tabId === 'cart') {
      navigate('cart')
    } else if (tabId === 'orders') {
      navigate('orders')
    } else if (tabId === 'profile') {
      navigate('details')
    }
  }

  return (
    <>
      <a className="skip-link" href="#page-content">
        Skip to content
      </a>

      <div id="page-content" className="app-page-content" tabIndex={-1}>
      {currentPage === 'signin' ? (
        <SignIn
          defaultName={account?.name || ''}
          notice={signinNotice}
          onSignIn={handleSignIn}
          onCreateAccount={() => {
            setSigninNotice('')
            replacePage('details')
          }}
        />
      ) : currentPage === 'details' || !user ? (
        <Details
          existingUser={user}
          onSave={handleSaveUser}
          onCancel={user ? goBack : null}
          onSignIn={() => {
            setSigninNotice('')
            replacePage('signin')
          }}
        />
      ) : currentPage === 'restaurant' && selectedRestaurant ? (
        <RestaurantDetail
          key={selectedRestaurant.id}
          restaurant={selectedRestaurant}
          user={user}
          cartItems={cartItems}
          onAddToCart={handleAddToCart}
          onOpenCart={() => navigate('cart')}
          onEditProfile={handleEditProfile}
          onLogout={handleLogout}
          onBack={closeRestaurant}
          onNavigateHome={goHome}
          onOpenFavorites={() => navigate('favorites')}
          onOpenOrders={() => navigate('orders')}
          favMeals={favMeals}
          favCount={favCount}
          onToggleMealFav={toggleMealFav}
        />
      ) : currentPage === 'cart' ? (
        <Cart
          user={user}
          cartItems={cartItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onCheckout={placeOrder}
          onTrackOrder={() => navigate('orders')}
          onNavigateHome={goHome}
          onBack={goBack}
          onEditProfile={handleEditProfile}
        />
      ) : currentPage === 'orders' ? (
        <Orders
          user={user}
          orders={orders}
          cartCount={cartCount}
          favCount={favCount}
          onReorder={handleReorder}
          onOpenCart={() => navigate('cart')}
          onEditProfile={handleEditProfile}
          onLogout={handleLogout}
          onOpenFavorites={() => navigate('favorites')}
          onOpenOrders={() => navigate('orders')}
          onNavigateHome={goHome}
          onNavigateRestaurants={goToRestaurants}
          onBrowse={goHome}
        />
      ) : currentPage === 'favorites' ? (
        <Favorites
          user={user}
          cartItems={cartItems}
          onOpenCart={() => navigate('cart')}
          onEditProfile={handleEditProfile}
          onLogout={handleLogout}
          favRestaurantIds={favRestaurantIds}
          onToggleRestaurantFav={toggleRestaurantFav}
          favMeals={favMeals}
          onToggleMealFav={toggleMealFav}
          onOpenRestaurant={openRestaurant}
          onOpenOrders={() => navigate('orders')}
          onNavigateHome={goHome}
          onNavigateRestaurants={goToRestaurants}
          onBrowse={goHome}
        />
      ) : (
        <Home
          user={user}
          cartItems={cartItems}
          onAddToCart={handleAddToCart}
          onOpenCart={() => navigate('cart')}
          onEditProfile={handleEditProfile}
          onLogout={handleLogout}
          onOpenFavorites={() => navigate('favorites')}
          onOpenOrders={() => navigate('orders')}
          onOpenRestaurant={openRestaurant}
          onNavigateHome={goHome}
          favRestaurantIds={favRestaurantIds}
          onToggleRestaurantFav={toggleRestaurantFav}
          favMeals={favMeals}
          onToggleMealFav={toggleMealFav}
          showWelcome={showWelcome}
          onDismissWelcome={dismissWelcome}
        />
      )}
      </div>

      {user && (
        <BottomNav
          activeTab={
            currentPage === 'cart'
              ? 'cart'
              : currentPage === 'orders'
              ? 'orders'
              : currentPage === 'details'
              ? 'profile'
              : currentPage === 'favorites'
              ? 'favorites'
              : activeBottomTab
          }
          onTabSelect={handleBottomNavSelect}
          cartCount={cartCount}
          orderCount={activeOrderCount}
          favCount={favCount}
          user={user}
        />
      )}

      {toast && (
        <div className="quickbite-toast-banner" role="status" aria-live="polite">
          <div className="toast-left">
            <div className="toast-icon">✓</div>
            <span className="toast-text">{toast.message}</span>
          </div>

          <div className="toast-right">
            {toast.showCartAction && (
              <button
                type="button"
                className="toast-action-btn"
                onClick={() => {
                  setToast(null)
                  navigate('cart')
                }}
              >
                View Cart →
              </button>
            )}

            <button
              type="button"
              className="toast-close-btn"
              onClick={() => setToast(null)}
              aria-label="Close notification"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default App
