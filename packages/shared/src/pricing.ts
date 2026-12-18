import type { Paise } from './money'

/** Fixed store charges, in paise. */
export const GIFT_WRAP_FEE: Paise = 9900
export const DELIVERY_FEE: Paise = 0 // standard delivery is free
/** GST rate already included in every price. */
export const GST_RATE = 0.05

export interface PricedLine {
  unitPrice: Paise
  compareAtPrice?: Paise | null
  quantity: number
}

export interface OrderTotals {
  itemCount: number
  /** Before discounts: compare-at price where there is one. */
  subtotal: Paise
  discount: Paise
  giftWrapFee: Paise
  deliveryFee: Paise
  /** GST contained in the total (prices include GST), for the invoice. */
  taxIncluded: Paise
  total: Paise
}

/**
 * The one totals calculation used by the API (authoritative), the store
 * (display) and the admin panel, so they can never disagree.
 */
export const calculateTotals = (lines: readonly PricedLine[], giftWrap = false): OrderTotals => {
  let subtotal = 0
  let itemsTotal = 0
  let itemCount = 0
  for (const line of lines) {
    const listPrice = line.compareAtPrice && line.compareAtPrice > line.unitPrice ? line.compareAtPrice : line.unitPrice
    subtotal += listPrice * line.quantity
    itemsTotal += line.unitPrice * line.quantity
    itemCount += line.quantity
  }
  const giftWrapFee = giftWrap && lines.length > 0 ? GIFT_WRAP_FEE : 0
  const deliveryFee = lines.length > 0 ? DELIVERY_FEE : 0
  const total = itemsTotal + giftWrapFee + deliveryFee
  return {
    itemCount,
    subtotal,
    discount: subtotal - itemsTotal,
    giftWrapFee,
    deliveryFee,
    taxIncluded: Math.round((total * GST_RATE) / (1 + GST_RATE)),
    total,
  }
}
