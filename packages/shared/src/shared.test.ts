import { describe, expect, it } from 'vitest'
import { adminLoginSchema, adminPasswordSchema, can, canTransition, discountPercent, formatPaise, rupeesToPaise, slugify } from './index'

describe('money', () => {
  it('converts rupees to whole paise without float errors', () => {
    expect(rupeesToPaise(4299)).toBe(429900)
    expect(rupeesToPaise(0.1 + 0.2)).toBe(30)
  })
  it('formats paise in Indian style', () => {
    expect(formatPaise(1209900)).toBe('₹12,099')
    expect(formatPaise(429950)).toBe('₹4,299.50')
  })
  it('calculates discounts only when there is a saving', () => {
    expect(discountPercent(429900, 569900)).toBe(25)
    expect(discountPercent(429900, 429900)).toBeNull()
    expect(discountPercent(429900, null)).toBeNull()
  })
})

describe('order status rules', () => {
  it('allows the normal flow', () => {
    expect(canTransition('PLACED', 'CONFIRMED')).toBe(true)
    expect(canTransition('SHIPPED', 'DELIVERED')).toBe(true)
  })
  it('blocks invalid jumps', () => {
    expect(canTransition('CANCELLED', 'SHIPPED')).toBe(false)
    expect(canTransition('PLACED', 'DELIVERED')).toBe(false)
    expect(canTransition('SHIPPED', 'CANCELLED')).toBe(false)
  })
})

describe('roles', () => {
  it('limits admin management to owners', () => {
    expect(can('OWNER', 'admins:manage')).toBe(true)
    expect(can('MANAGER', 'admins:manage')).toBe(false)
    expect(can('STAFF', 'products:write')).toBe(false)
  })
})

describe('schemas', () => {
  it('normalises login email', () => {
    expect(adminLoginSchema.parse({ email: ' Owner@Example.COM ', password: 'x' }).email).toBe('owner@example.com')
  })
  it('rejects weak passwords', () => {
    expect(adminPasswordSchema.safeParse('short').success).toBe(false)
    expect(adminPasswordSchema.safeParse('LongEnough123').success).toBe(true)
  })
  it('makes clean slugs', () => {
    expect(slugify('Embroidered Organza Saree!')).toBe('embroidered-organza-saree')
  })
})

import { calculateTotals, placeOrderSchema, productInputSchema } from './index'

describe('calculateTotals', () => {
  it('uses list prices for the subtotal and sale prices for the total', () => {
    const t = calculateTotals([
      { unitPrice: 429900, compareAtPrice: 569900, quantity: 2 },
      { unitPrice: 99900, quantity: 1 },
    ])
    expect(t).toMatchObject({ itemCount: 3, subtotal: 1239700, discount: 280000, total: 959700 })
  })
  it('adds gift wrap only when there are items', () => {
    expect(calculateTotals([], true).total).toBe(0)
    expect(calculateTotals([{ unitPrice: 100000, quantity: 1 }], true).total).toBe(109900)
  })
  it('reports the GST included in the price, not on top of it', () => {
    expect(calculateTotals([{ unitPrice: 105000, quantity: 1 }]).taxIncluded).toBe(5000)
  })
  it('ignores a compare-at price that is not higher', () => {
    expect(calculateTotals([{ unitPrice: 5000, compareAtPrice: 4000, quantity: 1 }]).discount).toBe(0)
  })
})

describe('product rules', () => {
  const base = { name: 'Saree', department: 'WOMEN', price: 100000, variants: [{ sku: 'w-1', color: 'Red', size: 'Free', stock: 2 }] }
  it('uppercases SKUs', () => {
    expect(productInputSchema.parse(base).variants[0]?.sku).toBe('W-1')
  })
  it('requires the original price to be higher', () => {
    expect(productInputSchema.safeParse({ ...base, compareAtPrice: 100000 }).success).toBe(false)
  })
  it('rejects duplicate colour and size', () => {
    const v = { sku: 'W-2', color: 'red', size: 'free', stock: 1 }
    expect(productInputSchema.safeParse({ ...base, variants: [...base.variants, v] }).success).toBe(false)
  })
  it('needs a photo before publishing', () => {
    expect(productInputSchema.safeParse({ ...base, status: 'ACTIVE' }).success).toBe(false)
  })
})

describe('order input', () => {
  const order = {
    contact: { email: 'a@b.in', phone: '+91 98765 43210' },
    address: { fullName: 'Priya S', line1: '12 MG Road', city: 'Pune', state: 'Maharashtra', pin: '411001' },
    paymentMethod: 'COD',
    items: [{ variantId: 'v1', quantity: 1 }],
  }
  it('normalises phone numbers', () => {
    expect(placeOrderSchema.parse(order).contact.phone).toBe('9876543210')
  })
  it('only accepts payment methods that work today', () => {
    expect(placeOrderSchema.safeParse({ ...order, paymentMethod: 'UPI' }).success).toBe(false)
  })
  it('rejects the same item twice and silly quantities', () => {
    expect(placeOrderSchema.safeParse({ ...order, items: [{ variantId: 'v1', quantity: 1 }, { variantId: 'v1', quantity: 2 }] }).success).toBe(false)
    expect(placeOrderSchema.safeParse({ ...order, items: [{ variantId: 'v1', quantity: 0 }] }).success).toBe(false)
  })
})
