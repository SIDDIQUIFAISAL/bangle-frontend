// Shared formatting helpers for prices shown across the store.

/** ₹12,099 style price in Indian grouping. */
export const formatPrice = (value) => `₹${Number(value).toLocaleString('en-IN')}`

/** Whole-number discount, or null when there is no saving. */
export const discountPercent = (price, originalPrice) =>
  originalPrice && originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : null
