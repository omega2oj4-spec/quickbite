# QuickBite 🍔

A responsive React + Vite food-ordering demo for Lagos, Nigeria. Browse 100 curated restaurants, explore generated menus, save favourites, build a cart and place an order.

## Getting started

```bash
npm install
npm run dev      # local development server
npm run build    # production build in dist/
npm run lint     # ESLint check
npm run preview  # preview the production build
```

## How it works

- **First visit** — create an account with your name, email, phone number and a password (delivery location is optional and defaults to `Lagos, Nigeria`). After signing up you are taken to a **sign-in** screen and sign in with the same **name and password**. A short welcome guide explains the three ordering steps and can be dismissed.
- **Home** — featured dishes, popular menu and a searchable/filterable list of restaurants. The hero has a single **Order Now** button showing the exact dish price.
- **Restaurant view** — tapping a restaurant opens its own generated menu with categories and dish search.
- **Favourites** — tap the yellow heart on restaurants, popular dishes, the hero dish or any restaurant menu item. Restaurant and meal favourites are shared across the app, persist in `localStorage`, and new users start with empty favourites.
- **Navigation** — Back buttons on the restaurant, cart and profile pages return to the exact page you came from. The app keeps its own history in sync with the browser, so the browser Back/Forward buttons work too, and returning to a page restores its scroll position plus filters such as restaurant search, menu category, favourites tab and selected hero dish. The navbar uses Home/Restaurants/Track Order links.
- **Cart & checkout** — quantities, totals, delivery fee, a payment step to choose **Bank Transfer** or **Cash on Delivery**, and a confirmation modal showing the delivery location from the profile. Bank details are demo-only; no real payment is collected.
- **Order tracking** — placing an order saves it to `localStorage` and opens the Orders page. Active orders show a live four-stage timeline (Confirmed → Preparing → On the way → Delivered) that completes in about 30 seconds, with a seconds-based ETA and a reorder button; past orders stay in history. You can jump to tracking any time from the **Track Order** link in the header, the **Track My Order** button on the cart page, or the Orders tab in the mobile bottom navigation.
- **Exact prices** — every ordering button shows the real dish price (e.g. `Order Now · ₦6,500`), and the cart/checkout uses the same exact amounts with no price adjustment.
- **Responsive layout** — fluid typography and containers, grids that collapse on smaller laptops/tablets, touch-friendly 44px hearts, and bottom padding that keeps content clear of the mobile navigation bar.
- **Polish & accessibility** — visible keyboard focus rings, a skip-to-content link, Escape to close checkout modals and the profile menu, reduced-motion support, labelled icon buttons, and a **Copy ID** action on saved orders.

## Tech stack

React 19, Vite 8, plain CSS, ESLint. Yellow/amber is the single accent colour across the UI. No backend — user details, cart, favourites and orders are stored in the browser's `localStorage`.

## Project structure

```
src/
  App.jsx                 page routing + shared user/cart/favourites/orders state
  components/             Home, Navbar, BottomNav, PopularMenu, Menu,
                          RestaurantDetail, Details, Cart, Favorites, Orders (+ CSS)
  data/                   restaurants, food database, deterministic menu generator
  utils/orderTracking.js  demo order stages, progress and ETA helpers
  assets/                 local images
```
