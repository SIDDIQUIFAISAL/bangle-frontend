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
