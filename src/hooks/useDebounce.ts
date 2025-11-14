import { useEffect, useState, useRef, useCallback } from 'react'

/**
 * Debounce de valor – devuelve el valor tras X ms de inactividad.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}

/**
 * Debounce de callback – útil si quieres debouncing de handlers.
 */
export function useDebouncedCallback<F extends (...args: any[]) => any>(
  fn: F,
  delay = 300
) {
  const timeout = useRef<number | undefined>(undefined)

  return useCallback(
    (...args: Parameters<F>) => {
      if (timeout.current) window.clearTimeout(timeout.current)
      timeout.current = window.setTimeout(() => {
        fn(...args)
      }, delay)
    },
    [fn, delay]
  )
}

export default useDebounce
