export const DEPARTMENTS = ['WOMEN', 'MEN', 'TOYS', 'JEWELRY', 'COLLECTIONS'] as const
export type Department = (typeof DEPARTMENTS)[number]

/** DRAFT: being prepared, ACTIVE: visible in the store, ARCHIVED: hidden but kept for old orders. */
export const PRODUCT_STATUSES = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const
export type ProductStatus = (typeof PRODUCT_STATUSES)[number]

export const PAYMENT_METHODS = ['UPI', 'CARD', 'NETBANKING', 'COD'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

/** "Embroidered Organza Saree!" → "embroidered-organza-saree" */
export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
