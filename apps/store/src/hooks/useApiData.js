import { useCallback, useEffect, useState } from 'react'

/**
 * Loads data with `load(signal)` whenever `key` changes, and cancels a request
 * that is no longer needed. A `key` of null means "not yet": nothing is loaded.
 * Returns { data, error, loading, retry }.
 */
export const useApiData = (load, key) => {
  const [state, setState] = useState({ key: null, data: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (key == null) return undefined
    const controller = new AbortController()
    load(controller.signal).then(
      (data) => setState({ key, data, error: null }),
      (error) => {
        if (error.name !== 'AbortError') setState({ key, data: null, error })
      }
    )
    return () => controller.abort()
    // `load` is expected to change only with `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const retry = useCallback(() => {
    setState((s) => ({ ...s, key: null }))
    setAttempt((n) => n + 1)
  }, [])

  const current = state.key === key
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: !current,
    retry,
  }
}
