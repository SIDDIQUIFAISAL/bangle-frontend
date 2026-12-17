/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API address in production, e.g. https://api.maisonora.com (empty in development: /api is proxied) */
  readonly VITE_API_URL?: string
  /** Store address for the "Open the store" link */
  readonly VITE_STORE_URL?: string
}
