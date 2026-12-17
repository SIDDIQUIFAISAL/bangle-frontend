/**
 * All money is stored and calculated as whole paise (₹1 = 100 paise) so totals
 * never suffer floating-point rounding errors. Convert only at the edges.
 */
export type Paise = number

/** ₹4,299.50 → 429950. Rounds to the nearest paisa. */
export const rupeesToPaise = (rupees: number): Paise => Math.round(rupees * 100)

/** 429950 → 4299.5 */
export const paiseToRupees = (paise: Paise): number => paise / 100

/** 429950 → "₹4,299.50", 429900 → "₹4,299" (Indian digit grouping). */
export const formatPaise = (paise: Paise): string => {
  const rupees = paise / 100
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

/** Whole-number discount percentage, or null when there is no saving. */
export const discountPercent = (price: Paise, compareAtPrice?: Paise | null): number | null =>
  compareAtPrice && compareAtPrice > price ? Math.round((1 - price / compareAtPrice) * 100) : null
