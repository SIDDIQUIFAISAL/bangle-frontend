import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Pre-selects a filter from the URL, e.g. /men?category=shirts or /toys?age=3-5.
 * Matching ignores case, spaces and dash styles, so links stay readable.
 * Re-runs when the link changes while the page is already open.
 */
const normalize = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[–—]/g, '-')
    .replace(/[^a-z0-9-]/g, '')

export const useUrlFilter = (param, options, setSelected) => {
  const [searchParams] = useSearchParams()
  const value = searchParams.get(param)
  const optionsKey = options.join('|') // options can arrive from the API after the page opens

  useEffect(() => {
    if (!value) return
    const wanted = normalize(value)
    const match = options.find((opt) => {
      const n = normalize(opt)
      return n === wanted || n.startsWith(wanted)
    })
    if (match) setSelected([match])
    // `optionsKey` stands in for `options`, which is a new array on each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, optionsKey])
}

/** Builds a department link with a pre-selected filter. */
export const filterHref = (base, param, value) =>
  `${base}?${param}=${encodeURIComponent(normalize(value))}`
