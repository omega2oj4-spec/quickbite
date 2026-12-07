// Demo-friendly order timeline. Stages advance automatically with real time,
// so a freshly placed order visibly progresses without a backend.
// The whole journey takes about 30 seconds in this demo.

export const ORDER_STAGES = [
  { id: 'confirmed', label: 'Confirmed', detail: 'We received your order', icon: '✓' },
  { id: 'preparing', label: 'Preparing', detail: 'The kitchen is cooking', icon: '🍳' },
  { id: 'on-the-way', label: 'On the way', detail: 'Your rider is heading to you', icon: '🛵' },
  { id: 'delivered', label: 'Delivered', detail: 'Enjoy your meal!', icon: '🏠' },
]

const STAGE_START_MS = [0, 6_000, 15_000, 30_000]
export const DELIVERY_DURATION_MS = STAGE_START_MS[STAGE_START_MS.length - 1]

export function getOrderStage(order, now = Date.now()) {
  const elapsed = Math.max(0, now - (order?.placedAt || now))
  let index = 0

  STAGE_START_MS.forEach((start, i) => {
    if (elapsed >= start) index = i
  })

  const remainingMs = Math.max(0, DELIVERY_DURATION_MS - elapsed)

  return {
    index,
    stage: ORDER_STAGES[index],
    elapsed,
    isDelivered: index === ORDER_STAGES.length - 1,
    minutesRemaining: Math.ceil(remainingMs / 60_000),
    secondsRemaining: Math.ceil(remainingMs / 1000),
  }
}

export function formatEta(seconds) {
  const safeSeconds = Math.max(0, Math.ceil(seconds || 0))
  if (safeSeconds >= 60) {
    return `${Math.ceil(safeSeconds / 60)} min`
  }
  return `${safeSeconds} sec`
}

export function isOrderActive(order, now = Date.now()) {
  return !getOrderStage(order, now).isDelivered
}

export function formatOrderDate(timestamp) {
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
