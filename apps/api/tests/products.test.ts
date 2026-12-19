import { beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import sharp from 'sharp'
import { createApp } from '../src/app.ts'
import { prisma } from '../src/lib/prisma.ts'
import { cookieFor, ORIGIN, productBody, resetDb } from './helpers.ts'

const app = createApp()
let owner: string

beforeEach(async () => {
  await resetDb()
  owner = (await cookieFor('OWNER')).cookie
})

const create = (body: object, cookie = owner) =>
  request(app).post('/api/admin/products').set('Origin', ORIGIN).set('Cookie', cookie).send(body)

describe('creating products', () => {
  it('creates a product with variants, a slug and an activity log entry', async () => {
    const res = await create(productBody())
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ slug: 'ivory-silk-saree', price: 429900, totalStock: 10, status: 'ACTIVE', hasOrders: false })
    expect(res.body.variants).toHaveLength(2)
    expect(await prisma.activityLog.count({ where: { action: 'product.create' } })).toBe(1)
  })

  it('returns field errors for bad input', async () => {
    const res = await create(productBody({ price: -5, variants: [] }))
    expect(res.status).toBe(400)
    expect(res.body.error.fields).toHaveProperty('price')
    expect(res.body.error.fields).toHaveProperty('variants')
  })

  it('refuses rupee decimals: prices are whole paise', async () => {
    expect((await create(productBody({ price: 4299.5 }))).status).toBe(400)
  })

  it('refuses a duplicate web address and a duplicate SKU with clear fields', async () => {
    await create(productBody())
    const sameSlug = await create(productBody({ variants: [{ sku: 'NEW-1', color: 'Red', size: 'M', stock: 1 }] }))
    expect(sameSlug.status).toBe(409)
    expect(sameSlug.body.error.fields).toHaveProperty('slug')

    const sameSku = await create(productBody({ name: 'Other saree' }))
    expect(sameSku.status).toBe(409)
    expect(sameSku.body.error.fields).toHaveProperty(['variants.0.sku'])
  })

  it('refuses a category from another department', async () => {
    const category = await prisma.category.create({ data: { name: 'Rings', slug: 'rings', department: 'JEWELRY' } })
    const res = await create(productBody({ categoryId: category.id }))
    expect(res.status).toBe(400)
    expect(res.body.error.fields).toHaveProperty('categoryId')
  })

  it('refuses unsafe photo addresses', async () => {
    const res = await create(productBody({ images: [{ url: 'javascript:alert(1)' }] }))
    expect(res.status).toBe(400)
  })
})

describe('permissions', () => {
  it('lets staff view products but not change them', async () => {
    const { cookie } = await cookieFor('STAFF')
    expect((await request(app).get('/api/admin/products').set('Cookie', cookie)).status).toBe(200)
    expect((await create(productBody(), cookie)).status).toBe(403)
  })
  it('needs a login', async () => {
    expect((await request(app).get('/api/admin/products')).status).toBe(401)
  })
})

describe('listing', () => {
  it('searches, filters and pages', async () => {
    await create(productBody())
    await create(productBody({ name: 'Navy Suit', department: 'MEN', status: 'DRAFT', images: [], variants: [{ sku: 'MEN-T-1', color: 'Navy', size: 'L', stock: 0 }] }))
    const all = await request(app).get('/api/admin/products?pageSize=1').set('Cookie', owner)
    expect(all.body).toMatchObject({ total: 2, pageCount: 2 })
    expect(all.body.items).toHaveLength(1)

    const byName = await request(app).get('/api/admin/products?q=navy').set('Cookie', owner)
    expect(byName.body.items.map((p: { name: string }) => p.name)).toEqual(['Navy Suit'])
    const bySku = await request(app).get('/api/admin/products?q=wom-t-2').set('Cookie', owner)
    expect(bySku.body.total).toBe(1)
    const out = await request(app).get('/api/admin/products?stock=out').set('Cookie', owner)
    expect(out.body.items[0].name).toBe('Navy Suit')
    const low = await request(app).get('/api/admin/products?stock=low').set('Cookie', owner)
    expect(low.body.items[0].name).toBe('Ivory Silk Saree')
    expect((await request(app).get('/api/admin/products?pageSize=1000').set('Cookie', owner)).status).toBe(400)
  })
})

describe('updating products', () => {
  it('updates variants in place, adds new ones and deletes removed ones', async () => {
    const created = (await create(productBody())).body
    const ivory = created.variants.find((v: { sku: string }) => v.sku === 'WOM-T-1')
    const res = await request(app)
      .put(`/api/admin/products/${created.id}`)
      .set('Origin', ORIGIN)
      .set('Cookie', owner)
      .send(productBody({ price: 399900, variants: [{ ...ivory, stock: 20 }, { sku: 'WOM-T-3', color: 'Red', size: 'Free Size', stock: 4 }] }))
    expect(res.status).toBe(200)
    expect(res.body.price).toBe(399900)
    expect(res.body.variants.map((v: { sku: string; stock: number }) => `${v.sku}:${v.stock}`).sort()).toEqual(['WOM-T-1:20', 'WOM-T-3:4'])
    const log = await prisma.activityLog.findFirstOrThrow({ where: { action: 'product.update' } })
    expect(JSON.parse(log.details!)).toMatchObject({ changed: ['price'], removedVariants: ['WOM-T-2'] })
  })

  it('keeps variants that are on orders, switched off', async () => {
    const created = (await create(productBody())).body
    const gold = created.variants.find((v: { sku: string }) => v.sku === 'WOM-T-2')
    await prisma.order.create({
      data: {
        number: 'MO-TEST-1', paymentMethod: 'COD', email: 'a@b.in', phone: '9876543210', fullName: 'A B', addressLine1: '1 Road', city: 'Pune', state: 'Maharashtra', pin: '411001', subtotal: 1, total: 1,
        items: { create: { productId: created.id, variantId: gold.id, name: 'x', sku: 'WOM-T-2', color: 'Gold', size: 'Free Size', unitPrice: 1, quantity: 1, lineTotal: 1 } },
      },
    })
    const ivory = created.variants.find((v: { sku: string }) => v.sku === 'WOM-T-1')
    const res = await request(app).put(`/api/admin/products/${created.id}`).set('Origin', ORIGIN).set('Cookie', owner).send(productBody({ variants: [ivory] }))
    expect(res.status).toBe(200)
    expect(res.body.variants.find((v: { sku: string }) => v.sku === 'WOM-T-2').isActive).toBe(false)
  })

  it('refuses a variant id from another product', async () => {
    const a = (await create(productBody())).body
    const b = (await create(productBody({ name: 'Second', variants: [{ sku: 'B-1', color: 'Red', size: 'M', stock: 1 }] }))).body
    const res = await request(app).put(`/api/admin/products/${a.id}`).set('Origin', ORIGIN).set('Cookie', owner).send(productBody({ variants: [b.variants[0]] }))
    expect(res.status).toBe(400)
  })

  it('will not publish a product without photos', async () => {
    const draft = (await create(productBody({ status: 'DRAFT', images: [] }))).body
    const res = await request(app).patch(`/api/admin/products/${draft.id}/status`).set('Origin', ORIGIN).set('Cookie', owner).send({ status: 'ACTIVE' })
    expect(res.status).toBe(400)
  })
})

describe('deleting products', () => {
  it('deletes a product nobody has ordered', async () => {
    const created = (await create(productBody())).body
    expect((await request(app).delete(`/api/admin/products/${created.id}`).set('Origin', ORIGIN).set('Cookie', owner)).status).toBe(204)
    expect(await prisma.productVariant.count()).toBe(0)
  })
  it('refuses to delete a product that is on an order', async () => {
    const created = (await create(productBody())).body
    await prisma.order.create({
      data: {
        number: 'MO-TEST-2', paymentMethod: 'COD', email: 'a@b.in', phone: '9876543210', fullName: 'A B', addressLine1: '1 Road', city: 'Pune', state: 'Maharashtra', pin: '411001', subtotal: 1, total: 1,
        items: { create: { productId: created.id, name: 'x', sku: 'WOM-T-1', color: 'Ivory', size: 'Free Size', unitPrice: 1, quantity: 1, lineTotal: 1 } },
      },
    })
    const res = await request(app).delete(`/api/admin/products/${created.id}`).set('Origin', ORIGIN).set('Cookie', owner)
    expect(res.status).toBe(409)
    expect(res.body.error.message).toMatch(/archive/i)
  })
})

describe('categories', () => {
  it('creates, refuses duplicates in a department, and blocks deleting a category with products', async () => {
    const post = (body: object) => request(app).post('/api/admin/categories').set('Origin', ORIGIN).set('Cookie', owner).send(body)
    const sarees = await post({ name: 'Sarees', department: 'WOMEN' })
    expect(sarees.status).toBe(201)
    expect((await post({ name: 'Sarees', department: 'WOMEN' })).status).toBe(409)
    expect((await post({ name: 'Sarees', department: 'COLLECTIONS' })).status).toBe(201)
    await create(productBody({ categoryId: sarees.body.id }))
    const del = await request(app).delete(`/api/admin/categories/${sarees.body.id}`).set('Origin', ORIGIN).set('Cookie', owner)
    expect(del.status).toBe(409)
  })
})

describe('photo upload', () => {
  const upload = (buffer: Buffer, filename: string, type: string) =>
    request(app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', owner).attach('image', buffer, { filename, contentType: type })

  it('converts a real photo to WebP and serves it', async () => {
    const png = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#7A2E1F' } }).png().toBuffer()
    const res = await upload(png, 'photo.png', 'image/png')
    expect(res.status).toBe(201)
    expect(res.body.url).toMatch(/\/uploads\/[a-f0-9-]+\.webp$/)
    expect(res.body.width).toBe(1600)
    const served = await request(app).get(new URL(res.body.url).pathname)
    expect(served.status).toBe(200)
    expect(served.headers['content-type']).toBe('image/webp')
  })

  it('rejects files that only pretend to be images', async () => {
    const res = await upload(Buffer.from('<script>alert(1)</script>'), 'evil.png', 'image/png')
    expect(res.status).toBe(400)
  })

  it('rejects other file types and staff uploads', async () => {
    expect((await upload(Buffer.from('%PDF-1.4'), 'doc.pdf', 'application/pdf')).status).toBe(400)
    const { cookie } = await cookieFor('STAFF')
    const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#fff' } }).png().toBuffer()
    const res = await request(app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', cookie).attach('image', png, { filename: 'a.png', contentType: 'image/png' })
    expect(res.status).toBe(403)
  })
})

describe('public catalogue', () => {
  it('shows only live products and switched-on variants, with stock capped', async () => {
    await create(productBody({ variants: [{ sku: 'WOM-T-1', color: 'Ivory', size: 'Free Size', stock: 80 }, { sku: 'WOM-T-2', color: 'Gold', size: 'Free Size', stock: 3, isActive: false }] }))
    await create(productBody({ name: 'Hidden draft', status: 'DRAFT', variants: [{ sku: 'D-1', color: 'Red', size: 'M', stock: 1 }] }))
    const res = await request(app).get('/api/catalog/products?department=WOMEN')
    expect(res.status).toBe(200)
    expect(res.body.items).toHaveLength(1)
    const [product] = res.body.items
    expect(product.variants).toHaveLength(1)
    expect(product.variants[0].stock).toBe(10)
    expect(product).not.toHaveProperty('status')
    expect((await request(app).get('/api/catalog/products/hidden-draft')).status).toBe(404)
    expect((await request(app).get(`/api/catalog/products/${product.slug}`)).status).toBe(200)
  })

  it('reads the department in any capitalisation and refuses unknown ones', async () => {
    await create(productBody({ variants: [{ sku: 'WOM-T-1', color: 'Ivory', size: 'Free Size', stock: 2 }] }))
    expect((await request(app).get('/api/catalog/products?department=women')).body.items).toHaveLength(1)
    expect((await request(app).get('/api/catalog/products?department=MEN')).body.items).toHaveLength(0)
    expect((await request(app).get('/api/catalog/products')).body.items).toHaveLength(1)
    expect((await request(app).get('/api/catalog/products?department=shoes')).status).toBe(400)
    expect((await request(app).get('/api/catalog/categories?department=shoes')).status).toBe(400)
  })

  it('leaves out live products with every option switched off, in lists, pages and counts', async () => {
    const sarees = await request(app).post('/api/admin/categories').set('Origin', ORIGIN).set('Cookie', owner).send({ name: 'Sarees', department: 'WOMEN' })
    const off = await create(productBody({ categoryId: sarees.body.id, variants: [{ sku: 'OFF-1', color: 'Red', size: 'M', stock: 4, isActive: false }] }))
    expect((await request(app).get('/api/catalog/products?department=WOMEN')).body.items).toHaveLength(0)
    expect((await request(app).get(`/api/catalog/products/${off.body.slug}`)).status).toBe(404)
    const cats = await request(app).get('/api/catalog/categories?department=WOMEN')
    expect(cats.body.items.find((c: { slug: string }) => c.slug === 'sarees').productCount).toBe(0)
  })
})
