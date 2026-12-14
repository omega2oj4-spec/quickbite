import { useEffect, useState } from 'react'

/**
 * Keeps view state (search, filters, tabs, etc.) for the current browser tab.
 * React pages unmount when the app navigates, so sessionStorage lets us rebuild
 * the page exactly as the user left it when they come back.
 */
export function useSessionState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.sessionStorage.getItem(key)

      if (saved !== null) {
        return JSON.parse(saved)
      }
    } catch {
      // sessionStorage may be unavailable in private browsing
    }

    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  useEffect(() => {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value))
    } catch {
      // sessionStorage may be unavailable in private browsing
    }
  }, [key, value])

  return [value, setValue]
}
