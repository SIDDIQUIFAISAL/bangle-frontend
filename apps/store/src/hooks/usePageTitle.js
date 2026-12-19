import { useEffect } from 'react'

const SITE_TITLE = 'Maison Ora — Clothing, Jewelry & Toys'

/** Names the browser tab after the page ("Women · Maison Ora"). A null title keeps the site's own. */
export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · Maison Ora` : SITE_TITLE
  }, [title])
}
