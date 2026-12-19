import { beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.ts'
import { prisma } from '../src/lib/prisma.ts'
import { cookieFor, ORIGIN, resetDb } from './helpers.ts'

const app = createApp()
const STORE = 'http://localhost:5173'

let ivoryId: string
let goldId: string
let productId: string

beforeEach(async () => {
  await resetDb()
  const product = await prisma.product.create({
    data: {
      name: 'Ivory Silk Saree',
      slug: 'ivory-silk-saree',
      department: 'WOMEN',
      status: 'ACTIVE',
      price: 429900,
      compareAtPrice: 569900,
      images: { create: { url: 'https://img.example.com/s.jpg', position: 0 } },
      variants: {
        create: [
          { sku: 'S-IVORY', color: 'Ivory', size: 'Free Size', stock: 5 },
          { sku: 'S-GOLD', color: 'Gold', size: 'Free Size', stock: 1, price: 459900 },
        ],
      },
    },
    include: { variants: true },
  })
  productId = product.id
  ivoryId = product.variants.find((v) => v.sku === 'S-IVORY')!.id
  goldId = product.variants.find((v) => v.sku === 'S-GOLD')!.id
})

const orderBody = (items: { variantId: string; quantity: number }[], extra: Record<string, unknown> = {}) => ({
  contact: { email: 'Priya@Example.com', phone: '+91 98765 43210' },
  address: { fullName: 'Priya Sharma', line1: '12 MG Road', line2: '', city: 'Pune', state: 'Maharashtra', pin: '411001' },
  paymentMethod: 'COD',
  items,
  ...extra,
})

const place = (body: object) => request(app).post('/api/orders').set('Origin', STORE).send(body)
const stockOf = async (id: string) => (await prisma.productVariant.findUniqueOrThrow({ where: { id } })).stock

describe('placing an order', () => {
  it('works out the totals on the server and reduces stock', async () => {
    const res = await place(orderBody([{ variantId: ivoryId, quantity: 2 }, { variantId: goldId, quantity: 1 }], { giftWrap: true }))
    expect(res.status).toBe(201)
    expect(res.body.number).toMatch(/^MO-\d{4}-000001$/)
    // Ivory 2 × ₹4,299 + Gold (its own price) ₹4,599 + gift wrap ₹99
    expect(res.body.totals).toMatchObject({
      subtotal: 569900 * 3,
      discount: 569900 * 3 - (429900 * 2 + 459900),
      giftWrapFee: 9900,
      total: 429900 * 2 + 459900 + 9900,
    })
    expect(await stockOf(ivoryId)).toBe(3)
    expect(await stockOf(goldId)).toBe(0)

    const order = await prisma.order.findFirstOrThrow({ include: { items: true, statusEvents: true, customer: true } })
    expect(order.email).toBe('priya@example.com')
    expect(order.phone).toBe('9876543210')
    expect(order.items.map((i) => i.sku).sort()).toEqual(['S-GOLD', 'S-IVORY'])
    expect(order.statusEvents.map((e) => e.toStatus)).toEqual(['PLACED'])
    expect(order.customer?.email).toBe('priya@example.com')
  })

  it('ignores any price the browser sends', async () => {
    const res = await place(orderBody([{ variantId: ivoryId, quantity: 1, unitPrice: 100 } as never], { total: 100 }))
    expect(res.status).toBe(201)
    expect(res.body.totals.total).toBe(429900)
  })

  it('keeps a snapshot, so later price changes do not alter the order', async () => {
    await place(orderBody([{ variantId: ivoryId, quantity: 1 }]))
    await prisma.product.update({ where: { id: productId }, data: { price: 999900, name: 'Renamed' } })
    const item = await prisma.orderItem.findFirstOrThrow()
    expect(item).toMatchObject({ unitPrice: 429900, name: 'Ivory Silk Saree', lineTotal: 429900 })
  })

  it('numbers orders one after another and reuses the customer', async () => {
    await place(orderBody([{ variantId: ivoryId, quantity: 1 }]))
    const second = await place(orderBody([{ variantId: ivoryId, quantity: 1 }]))
    expect(second.body.number).toMatch(/-000002$/)
    expect(await prisma.customer.count()).toBe(1)
  })

  it('refuses more than is in stock and changes nothing', async () => {
    const res = await place(orderBody([{ variantId: ivoryId, quantity: 2 }, { variantId: goldId, quantity: 2 }]))
    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('OUT_OF_STOCK')
    expect(res.body.error.message).toMatch(/only 1/i)
    expect(res.body.error.fields).toHaveProperty(['items.1'])
    // The ivory reduction was rolled back with the rest of the order.
    expect(await stockOf(ivoryId)).toBe(5)
    expect(await prisma.order.count()).toBe(0)
  })

  it('sells the last item to exactly one of several buyers at the same moment', async () => {
    const results = await Promise.all([
      place(orderBody([{ variantId: goldId, quantity: 1 }])),
      place(orderBody([{ variantId: goldId, quantity: 1 }])),
      place(orderBody([{ variantId: goldId, quantity: 1 }])),
    ])
    expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409])
    expect(await stockOf(goldId)).toBe(0)
    expect(await prisma.order.count()).toBe(1)
  })

  it('refuses hidden products, switched-off variants and unknown items', async () => {
    await prisma.productVariant.update({ where: { id: goldId }, data: { isActive: false } })
    expect((await place(orderBody([{ variantId: goldId, quantity: 1 }]))).status).toBe(409)
    expect((await place(orderBody([{ variantId: 'nope', quantity: 1 }]))).status).toBe(409)
    await prisma.product.update({ where: { id: productId }, data: { status: 'DRAFT' } })
    expect((await place(orderBody([{ variantId: ivoryId, quantity: 1 }]))).status).toBe(409)
    expect(await stockOf(ivoryId)).toBe(5)
  })

  it('validates the details', async () => {
    const res = await place({
      ...orderBody([]),
      address: { fullName: 'P', line1: 'x', city: '', state: 'Atlantis', pin: '0123' },
      contact: { email: 'bad', phone: '12345' },
    })
    expect(res.status).toBe(400)
    expect(Object.keys(res.body.error.fields)).toEqual(
      expect.arrayContaining(['contact.email', 'contact.phone', 'address.pin', 'address.state', 'items']),
    )
    expect((await place(orderBody([{ variantId: ivoryId, quantity: 1 }], { paymentMethod: 'UPI' }))).status).toBe(400)
  })

  it('refuses orders sent from other websites', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Origin', 'https://evil.example')
      .send(orderBody([{ variantId: ivoryId, quantity: 1 }]))
    expect(res.status).toBe(403)
  })
})

describe('managing orders', () => {
  let orderId: string
  let staff: string

  beforeEach(async () => {
    const res = await place(orderBody([{ variantId: ivoryId, quantity: 2 }]))
    orderId = (await prisma.order.findFirstOrThrow({ where: { number: res.body.number } })).id
    staff = (await cookieFor('STAFF')).cookie
  })

  const move = (status: string, cookie = staff) =>
    request(app).post(`/api/admin/orders/${orderId}/status`).set('Origin', ORIGIN).set('Cookie', cookie).send({ status, note: '' })

  it('lists orders with counts per status, and searches', async () => {
    const res = await request(app).get('/api/admin/orders?q=priya').set('Cookie', staff)
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(1)
    expect(res.body.items[0]).toMatchObject({ fullName: 'Priya Sharma', itemCount: 2, total: 859800, status: 'PLACED' })
    expect(res.body.statusCounts.PLACED).toBe(1)
    expect((await request(app).get('/api/admin/orders?q=nobody').set('Cookie', staff)).body.total).toBe(0)
    expect((await request(app).get('/api/admin/orders')).status).toBe(401)
  })

  it('follows the order steps and records who did each one', async () => {
    for (const status of ['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED']) expect((await move(status)).status).toBe(200)
    const detail = await request(app).get(`/api/admin/orders/${orderId}`).set('Cookie', staff)
    expect(detail.body.status).toBe('DELIVERED')
    expect(detail.body.paymentStatus).toBe('PAID') // cash collected on delivery
    expect(detail.body.statusEvents.map((e: { toStatus: string }) => e.toStatus)).toEqual(['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'])
    expect(detail.body.statusEvents.at(-1).by).toBe('STAFF user')
  })

  it('blocks skipped and backwards steps', async () => {
    expect((await move('SHIPPED')).status).toBe(409)
    expect((await move('DELIVERED')).status).toBe(409)
    await move('CONFIRMED')
    await move('PACKED')
    await move('SHIPPED')
    const cancelAfterShipping = await move('CANCELLED')
    expect(cancelAfterShipping.status).toBe(409)
    expect(cancelAfterShipping.body.error.message).toMatch(/shipped/i)
  })

  it('puts stock back when an order is cancelled, exactly once', async () => {
    expect(await stockOf(ivoryId)).toBe(3)
    const [a, b] = await Promise.all([move('CANCELLED'), move('CANCELLED')])
    expect([a.status, b.status].sort()).toEqual([200, 409])
    expect(await stockOf(ivoryId)).toBe(5)
  })

  it('puts stock back on a return and flags the refund', async () => {
    for (const status of ['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'RETURNED']) await move(status)
    const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } })
    expect(order.status).toBe('RETURNED')
    expect(order.paymentStatus).toBe('REFUND_DUE')
    expect(await stockOf(ivoryId)).toBe(5)
  })

  it('leaves cancelled orders out of the dashboard sales figure', async () => {
    await place(orderBody([{ variantId: goldId, quantity: 1 }]))
    await move('CANCELLED')
    const res = await request(app).get('/api/admin/stats/overview').set('Cookie', staff)
    expect(res.body.orders).toMatchObject({ today: 1, revenueToday: 459900, pending: 1 })
  })

  it('logs status changes and rejects unknown statuses', async () => {
    await move('CONFIRMED')
    expect(await prisma.activityLog.count({ where: { action: 'order.status' } })).toBe(1)
    expect((await move('LOST')).status).toBe(400)
  })
})

describe('editing a product while orders come in', () => {
  /** What the admin form sends back: the product as loaded, with stockSeen for each option. */
  const formBody = async (stockOverrides: Record<string, number> = {}) => {
    const p = await prisma.product.findUniqueOrThrow({ where: { id: productId }, include: { variants: true, images: true } })
    return {
      name: p.name,
      slug: p.slug,
      description: 'Handwoven silk.',
      department: p.department,
      categoryId: null,
      status: p.status,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      badge: null,
      occasion: null,
      images: p.images.map((img) => ({ url: img.url, alt: img.alt })),
      variants: p.variants.map((v) => ({
        id: v.id,
        stockSeen: v.stock,
        sku: v.sku,
        color: v.color,
        colorHex: null,
        size: v.size,
        stock: stockOverrides[v.sku] ?? v.stock,
        price: v.price,
        isActive: v.isActive,
      })),
    }
  }
  let owner: string
  beforeEach(async () => {
    owner = (await cookieFor('OWNER')).cookie
  })
  const save = (body: object) =>
    request(app).put(`/api/admin/products/${productId}`).set('Origin', ORIGIN).set('Cookie', owner).send(body)

  it('keeps a sale made while the form was open when stock was not edited', async () => {
    const form = await formBody() // admin opens the form: Ivory 5
    expect((await place(orderBody([{ variantId: ivoryId, quantity: 2 }]))).status).toBe(201)
    form.name = 'Ivory Silk Saree (new name)'
    expect((await save(form)).status).toBe(200)
    expect(await stockOf(ivoryId)).toBe(3)
  })

  it('refuses an edited stock figure when items sold in the meantime', async () => {
    const form = await formBody({ 'S-IVORY': 20 })
    expect((await place(orderBody([{ variantId: ivoryId, quantity: 1 }]))).status).toBe(201)
    const res = await save(form)
    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('STOCK_CHANGED')
    expect(Object.values(res.body.error.fields as Record<string, string>)[0]).toMatch(/Now 4/)
    expect(await stockOf(ivoryId)).toBe(4)
    // Nothing else in the save went through either
    expect((await prisma.product.findUniqueOrThrow({ where: { id: productId } })).description).not.toBe('Handwoven silk.')
  })

  it('writes an edited stock figure when nothing sold', async () => {
    expect((await save(await formBody({ 'S-IVORY': 20 }))).status).toBe(200)
    expect(await stockOf(ivoryId)).toBe(20)
  })
})
