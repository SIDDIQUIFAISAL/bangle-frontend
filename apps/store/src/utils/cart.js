// Pure cart helpers, kept apart from React so they are easy to test.
import { calculateTotals, GIFT_WRAP_FEE as GIFT_WRAP_FEE_PAISE } from '@maison-ora/shared/pricing'

/** Most of one item a single order may contain (the API enforces the same limit). */
export const MAX_PER_LINE = 10

export const GIFT_WRAP_FEE = GIFT_WRAP_FEE_PAISE / 100

/** How many of a variant can be in the bag: what is in stock, up to the per-order limit. */
export const maxQuantityFor = (stock) => Math.max(0, Math.min(MAX_PER_LINE, stock))

const toPaise = (rupees) => Math.round(rupees * 100)
const toRupees = (paise) => paise / 100

/**
 * The same calculation the API uses to charge the order, so the bag, the
 * checkout and the receipt always agree. Prices include GST; `tax` is the
 * share of the total that is GST, shown for information.
 */
export const getCartTotals = (items, giftWrap = false) => {
  const totals = calculateTotals(
    items.map((item) => ({
      unitPrice: toPaise(item.price),
      compareAtPrice: item.originalPrice ? toPaise(item.originalPrice) : null,
      quantity: item.quantity,
    })),
    giftWrap
  )
  return {
    itemCount: totals.itemCount,
    subtotal: toRupees(totals.subtotal),
    discount: toRupees(totals.discount),
    giftWrapFee: toRupees(totals.giftWrapFee),
    tax: toRupees(totals.taxIncluded),
    total: toRupees(totals.total),
  }
}
