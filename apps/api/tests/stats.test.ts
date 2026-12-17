import { beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.ts'
import { prisma } from '../src/lib/prisma.ts'
import { ADMIN_COOKIE, signAdminToken } from '../src/lib/tokens.ts'
import { createAdmin, resetAdmins } from './helpers.ts'

const app = createApp()

beforeEach(async () => {
  await resetAdmins()
  await prisma.product.deleteMany()
  const base = { department: 'WOMEN', price: 100000 }
  await prisma.product.create({
    data: {
      ...base, name: 'Active saree', slug: 'active-saree', status: 'ACTIVE',
      variants: { create: [
        { sku: 'A-1', color: 'Red', size: 'Free', stock: 0 },
        { sku: 'A-2', color: 'Gold', size: 'Free', stock: 3 },
        { sku: 'A-3', color: 'Ivory', size: 'Free', stock: 40 },
      ] },
    },
  })
  await prisma.product.create({
    data: { ...base, name: 'Draft kurti', slug: 'draft-kurti', status: 'DRAFT', variants: { create: [{ sku: 'D-1', color: 'Blue', size: 'M', stock: 1 }] } },
  })
})

const cookieFor = async (role: 'OWNER' | 'STAFF') => {
  const admin = await createAdmin(`${role.toLowerCase()}@test.dev`, role)
  return `${ADMIN_COOKIE}=${await signAdminToken({ sub: admin.id, role, tv: 0 })}`
}

describe('dashboard overview', () => {
  it('needs a login', async () => {
    expect((await request(app).get('/api/admin/stats/overview')).status).toBe(401)
  })

  it('counts products and stock from the database', async () => {
    const res = await request(app).get('/api/admin/stats/overview').set('Cookie', await cookieFor('STAFF'))
    expect(res.status).toBe(200)
    expect(res.body.products).toMatchObject({
      total: 2,
      byStatus: { ACTIVE: 1, DRAFT: 1, ARCHIVED: 0 },
      stockUnits: 44,
      lowStockVariants: 1, // only the active product's variant with 3 left
      outOfStockVariants: 1,
    })
    expect(res.body.orders).toEqual({ today: 0, revenueToday: 0, pending: 0 })
    // Low-stock list ignores draft products and lists the emptiest first
    expect(res.body.lowStockItems.map((i: { sku: string }) => i.sku)).toEqual(['A-1', 'A-2'])
  })
})
