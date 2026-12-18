import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useDebouncedValue } from './use-debounced-value'

/**
 * Search box, page and filters kept in the address bar, so the back button
 * and shared links keep them. Empty values and "all" are left out.
 */
export function useListParams() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const q = useDebouncedValue(search.trim())

  useEffect(() => {
    setParams(
      (prev) => {
        if (q === (prev.get('q') ?? '')) return prev
        const next = new URLSearchParams(prev)
        if (q) next.set('q', q)
        else next.delete('q')
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }, [q, setParams])

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value === '' || value === 'all') next.delete(key)
    else next.set(key, value)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace: key !== 'page' })
  }

  return { params, search, setSearch, q, setParam, page: params.get('page') ?? '1' }
}
