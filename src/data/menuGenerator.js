// ============================================================
// menuGenerator.js — Deterministic restaurant menu builder
// ============================================================
import {
  nigerianFoods,
  fastFoodItems,
  italianFoods,
  asianFoods,
  continentalFoods,
  seafoodItems,
  cafeBakeryItems,
  grillItems,
} from './foodDatabase.js'

// --- Seeded hash (djb2 variant) ---
function hashStr(str) {
  let h = 5381
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i)
  }
  return Math.abs(h >>> 0)
}

// --- Seeded LCG shuffle ---
function seededShuffle(arr, seed) {
  const a = [...arr]
  let s = seed >>> 0
  for (let i = a.length - 1; i > 0; i--) {
    s = ((s * 1664525) + 1013904223) >>> 0
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// --- Pick food pool based on restaurant categories ---
function getPoolForRestaurant(restaurant) {
  const cats = restaurant.categories || []
  const pool = []
  const seen = new Set()
  const add = (items) => {
    items.forEach((item) => {
      if (!seen.has(item.id)) {
        seen.add(item.id)
        pool.push(item)
      }
    })
  }

  if (cats.includes('Nigerian')) add(nigerianFoods)
  if (cats.includes('Asian')) add(asianFoods)
  if (cats.includes('Fast Food')) add(fastFoodItems)
  if (cats.includes('Fine Dining')) add(continentalFoods)
  if (cats.includes('Seafood')) add(seafoodItems)
  if (cats.includes('Café & Bakery')) add(cafeBakeryItems)
  if (cats.includes('Grills')) add(grillItems)
  if (cats.includes('Intercontinental')) {
    add(continentalFoods)
    add(italianFoods)
  }
  if (cats.includes('Italian')) add(italianFoods)

  // Fallback: if pool is too small, add a mix
  if (pool.length < 8) {
    add(nigerianFoods)
    add(fastFoodItems)
    add(continentalFoods)
    add(italianFoods)
  }

  return pool
}

// Deterministic rating generator (4.0 – 5.0)
function getItemRating(seed, index) {
  const s = ((seed * (index + 7) * 1664525) + 1013904223) >>> 0
  const base = 40 + (s % 11) // 40–50
  return (base / 10).toFixed(1)
}

// Deterministic prep time
const prepTimes = [
  '10–15 min', '15–20 min', '20–25 min', '20–30 min',
  '25–35 min', '30–40 min', '15–25 min', '10–20 min',
]
function getPrepTime(seed, index) {
  const s = ((seed * (index + 3) * 22695477) + 1) >>> 0
  return prepTimes[s % prepTimes.length]
}

// First N items in pool are "popular"
const POPULAR_COUNT = 4

export function getRestaurantMenu(restaurant) {
  const pool = getPoolForRestaurant(restaurant)
  const seed = hashStr(restaurant.id)
  const shuffled = seededShuffle(pool, seed)
  const size = 8 + (seed % 13) // 8–20 items
  const slice = shuffled.slice(0, size)

  return slice.map((item, i) => ({
    ...item,
    id: `${restaurant.id}--${item.id}`,
    restaurantId: restaurant.id,
    rating: parseFloat(getItemRating(seed, i)),
    prepTime: getPrepTime(seed, i),
    isPopular: i < POPULAR_COUNT,
  }))
}
