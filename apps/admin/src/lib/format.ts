import type { Department, ProductStatus } from '@maison-ora/shared'

export { formatPaise } from '@maison-ora/shared'

export const DEPARTMENT_LABELS: Record<Department, string> = {
  WOMEN: 'Women',
  MEN: 'Men',
  TOYS: 'Toys',
  JEWELRY: 'Jewelry',
  COLLECTIONS: 'Collections',
}

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Live',
  ARCHIVED: 'Archived',
}

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export const formatDate = (value: string | Date) => dateFormat.format(new Date(value))
export const formatDateTime = (value: string | Date) => dateTimeFormat.format(new Date(value))
export const formatNumber = (value: number) => value.toLocaleString('en-IN')

/** "4299.5" → 429950 paise; null for empty or invalid input. */
export const rupeesInputToPaise = (value: string): number | null => {
  const trimmed = value.replace(/[₹,\s]/g, '')
  if (trimmed === '') return null
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return Number.NaN
  return Math.round(Number(trimmed) * 100)
}

/** 429950 → "4299.5" for an input box. */
export const paiseToRupeesInput = (paise: number | null | undefined) => (paise == null ? '' : String(paise / 100))
