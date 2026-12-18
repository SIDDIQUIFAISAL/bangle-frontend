import { z } from 'zod'
import { ORDER_STATUSES } from '../orderStatus'
import { INDIAN_STATES } from '../india'

/** Payment methods the store can take today. Online methods are added when a payment gateway is connected. */
export const ENABLED_PAYMENT_METHODS = ['COD'] as const

export const normalizePhone = (value: string) => value.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')

export const checkoutContactSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')),
  phone: z
    .string()
    .trim()
    .transform(normalizePhone)
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number.')),
})

export const checkoutAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the full name.').max(100),
  line1: z.string().trim().min(5, 'Enter the house number and street.').max(200),
  line2: z.string().trim().max(200).default(''),
  city: z.string().trim().min(2, 'Enter the city.').max(80),
  state: z.enum(INDIAN_STATES, { error: 'Choose a state.' }),
  pin: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code.'),
})

export const placeOrderSchema = z.object({
  contact: checkoutContactSchema,
  address: checkoutAddressSchema,
  paymentMethod: z.enum(ENABLED_PAYMENT_METHODS, { error: 'Choose a payment method.' }),
  giftWrap: z.boolean().default(false),
  notes: z.string().trim().max(500).default(''),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1, 'Quantity must be at least 1.').max(10, 'Up to 10 of each item per order.'),
      }),
    )
    .min(1, 'Your bag is empty.')
    .max(50, 'Too many different items in one order.')
    .refine((items) => new Set(items.map((i) => i.variantId)).size === items.length, 'Each item should appear once.'),
})
export type PlaceOrderInput = z.input<typeof placeOrderSchema>

export const orderStatusChangeSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(500).default(''),
})

export const orderListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).optional(),
  status: z.enum(ORDER_STATUSES).optional(),
})
