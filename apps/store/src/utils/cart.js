// Pure cart helpers, kept apart from React so they are easy to test and to
// swap for server-calculated values once a checkout API exists.

export const GIFT_WRAP_FEE = 99
export const GST_RATE = 0.05

/** One cart line per product + size + colour combination. */
export const cartLineId = (productId, size, color) => `${productId}|${size}|${color}`

export const getCartTotals = (items, giftWrap = false) => {
  const subtotal = items.reduce((sum, item) => sum + (item.originalPrice || item.price) * item.quantity, 0)
  const discount = items.reduce(
    (sum, item) => sum + (item.originalPrice ? (item.originalPrice - item.price) * item.quantity : 0),
    0
  )
  const itemsTotal = subtotal - discount
  const giftWrapFee = giftWrap && items.length > 0 ? GIFT_WRAP_FEE : 0
  return {
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    discount,
    giftWrapFee,
    // Prices already include GST; this is the share shown for information.
    tax: Math.round(itemsTotal * GST_RATE),
    total: itemsTotal + giftWrapFee,
  }
}
