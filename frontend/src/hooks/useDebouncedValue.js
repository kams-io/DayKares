import { useEffect, useState } from 'react'

/**
 * @template T
 * @param {T} value
 * @param {number} delayMs
 */
export function useDebouncedValue(value, delayMs = 320) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(t)
  }, [value, delayMs])

  return debounced
}
