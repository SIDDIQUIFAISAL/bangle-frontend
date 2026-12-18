import { beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.ts'
import { prisma } from '../src/lib/prisma.ts'
import { toCsv } from '../src/lib/csv.ts'
import { ADMIN_COOKIE } from '../src/lib/tokens.ts'
import { cookieFor, createAdmin, ORIGIN, PASSWORD, resetDb } from './helpers.ts'

const app = createApp()
const STORE = 'http://localhost:5173'

beforeEach(resetDb)

const contact = {
  fullName: 'Asha Rao',
  email: 'Asha@Example.com',
  phone: '',
  subject: 'Custom orders',
  message: 'Can you make this saree in green?',
}

describe('store forms', () => {
  it('saves a contact message', async () => {
    const res = await request(app).post('/api/forms/contact').set('Origin', STORE).send(contact)
    expect(res.status).toBe(201)
    expect(await prisma.contactMessage.findFirst()).toMatchObject({ email: 'asha@example.com', isRead: false })
  })

  it('checks the contact fields', async () => {
    const res = await request(app).post('/api/forms/contact').set('Origin', STORE).send({ ...contact, email: 'nope', message: 'short' })
    expect(res.status).toBe(400)
    expect(Object.keys(res.body.error.fields)).toEqual(expect.arrayContaining(['email', 'message']))
  })

  it('quietly drops messages from bots that fill the hidden field', async () => {
    const res = await request(app).post('/api/forms/contact').set('Origin', STORE).send({ ...contact, website: 'spam.example' })
    expect(res.status).toBe(201)
    expect(await prisma.contactMessage.count()).toBe(0)
  })

  it('signs up for the newsletter once, with the same answer every time', async () => {
    const first = await request(app).post('/api/forms/newsletter').set('Origin', STORE).send({ email: 'reader@example.com' })
    const again = await request(app).post('/api/forms/newsletter').set('Origin', STORE).send({ email: 'Reader@Example.com ' })
    expect([first.status, again.status]).toEqual([201, 201])
    expect(again.body).toEqual(first.body)
    expect(await prisma.newsletterSubscriber.count()).toBe(1)
  })

  it('re-subscribes someone who left', async () => {
    await prisma.newsletterSubscriber.create({ data: { email: 'back@example.com', unsubscribedAt: new Date() } })
    await request(app).post('/api/forms/newsletter').set('Origin', STORE).send({ email: 'back@example.com' })
    expect((await prisma.newsletterSubscriber.findFirstOrThrow()).unsubscribedAt).toBeNull()
  })

  it('refuses forms sent from other websites', async () => {
    expect((await request(app).post('/api/forms/contact').set('Origin', 'https://evil.example').send(contact)).status).toBe(403)
  })
})

describe('contact messages', () => {
  it('lists, filters unread and marks read', async () => {
    const { cookie } = await cookieFor('STAFF')
    const a = await prisma.contactMessage.create({ data: { ...contact, email: 'a@example.com' } })
    await prisma.contactMessage.create({ data: { ...contact, email: 'b@example.com', isRead: true } })

    const unread = await request(app).get('/api/admin/messages?filter=unread').set('Cookie', cookie)
    expect(unread.body.total).toBe(1)
    expect(unread.body.unread).toBe(1)

    const marked = await request(app).patch(`/api/admin/messages/${a.id}`).set('Origin', ORIGIN).set('Cookie', cookie).send({ isRead: true })
    expect(marked.body.isRead).toBe(true)
    expect((await request(app).get('/api/admin/messages').set('Cookie', cookie)).body.unread).toBe(0)
  })

  it('lets managers delete but not staff', async () => {
    const message = await prisma.contactMessage.create({ data: contact })
    const staff = await cookieFor('STAFF')
    const manager = await cookieFor('MANAGER')
    expect((await request(app).delete(`/api/admin/messages/${message.id}`).set('Origin', ORIGIN).set('Cookie', staff.cookie)).status).toBe(403)
    expect((await request(app).delete(`/api/admin/messages/${message.id}`).set('Origin', ORIGIN).set('Cookie', manager.cookie)).status).toBe(204)
    expect(await prisma.contactMessage.count()).toBe(0)
  })
})

describe('customers', () => {
  const makeCustomer = async () => {
    const customer = await prisma.customer.create({ data: { email: 'meera@example.com', name: 'Meera Iyer', phone: '9876543210' } })
    const base = {
      customerId: customer.id, paymentMethod: 'COD', email: customer.email, phone: '9876543210', fullName: 'Meera Iyer',
      addressLine1: '1 Main Rd', city: 'Chennai', state: 'Tamil Nadu', pin: '600001', subtotal: 0, total: 0,
    }
    await prisma.order.create({ data: { ...base, number: 'MO-2026-000001', status: 'DELIVERED', total: 300000 } })
    await prisma.order.create({ data: { ...base, number: 'MO-2026-000002', status: 'CANCELLED', total: 999900 } })
    return customer
  }

  it('lists customers with orders and spend, leaving out cancelled orders', async () => {
    await makeCustomer()
    const { cookie } = await cookieFor('MANAGER')
    const res = await request(app).get('/api/admin/customers?q=meera').set('Cookie', cookie)
    expect(res.status).toBe(200)
    expect(res.body.items[0]).toMatchObject({ name: 'Meera Iyer', orderCount: 2, totalSpent: 300000 })
    expect(res.body.items[0]).not.toHaveProperty('passwordHash')
  })

  it('shows one customer with their orders', async () => {
    const customer = await makeCustomer()
    const { cookie } = await cookieFor('OWNER')
    const res = await request(app).get(`/api/admin/customers/${customer.id}`).set('Cookie', cookie)
    expect(res.body.orders.map((o: { number: string }) => o.number)).toEqual(expect.arrayContaining(['MO-2026-000001', 'MO-2026-000002']))
    expect(res.body.totalSpent).toBe(300000)
    expect(res.body).not.toHaveProperty('passwordHash')
  })

  it('exports a CSV that spreadsheets open safely', async () => {
    await makeCustomer()
    await prisma.customer.create({ data: { email: 'x@example.com', name: '=HYPERLINK("http://evil")' } })
    const { cookie } = await cookieFor('MANAGER')
    const res = await request(app).get('/api/admin/customers/export.csv').set('Cookie', cookie)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toMatch(/text\/csv/)
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="customers-/)
    expect(res.text).toContain('Meera Iyer,meera@example.com,9876543210,2,3000.00')
    expect(res.text).toContain(`"'=HYPERLINK(""http://evil"")"`)
  })

  it('is hidden from staff', async () => {
    const { cookie } = await cookieFor('STAFF')
    expect((await request(app).get('/api/admin/customers').set('Cookie', cookie)).status).toBe(403)
    expect((await request(app).get('/api/admin/customers/export.csv').set('Cookie', cookie)).status).toBe(403)
  })
})

describe('newsletter subscribers', () => {
  it('lists, unsubscribes and exports only people still subscribed', async () => {
    const { cookie } = await cookieFor('MANAGER')
    const keep = await prisma.newsletterSubscriber.create({ data: { email: 'keep@example.com' } })
    const leave = await prisma.newsletterSubscriber.create({ data: { email: 'leave@example.com' } })

    expect((await request(app).get('/api/admin/subscribers').set('Cookie', cookie)).body.subscribed).toBe(2)
    const res = await request(app).post(`/api/admin/subscribers/${leave.id}/unsubscribe`).set('Origin', ORIGIN).set('Cookie', cookie)
    expect(res.status).toBe(200)

    const list = await request(app).get('/api/admin/subscribers').set('Cookie', cookie)
    expect(list.body.items.map((s: { id: string }) => s.id)).toEqual([keep.id])
    const csv = await request(app).get('/api/admin/subscribers/export.csv').set('Cookie', cookie)
    expect(csv.text).toContain('keep@example.com')
    expect(csv.text).not.toContain('leave@example.com')
  })
})

describe('staff accounts', () => {
  const owner = async () => cookieFor('OWNER', 'boss@test.dev')
  const send = (method: 'post' | 'patch', path: string, cookie: string, body: object) =>
    request(app)[method](`/api/admin/admins${path}`).set('Origin', ORIGIN).set('Cookie', cookie).send(body)

  it('only owners can manage staff', async () => {
    const { cookie } = await cookieFor('MANAGER')
    expect((await request(app).get('/api/admin/admins').set('Cookie', cookie)).status).toBe(403)
  })

  it('creates an account that can sign in, without exposing password hashes', async () => {
    const { cookie } = await owner()
    const res = await send('post', '', cookie, { name: 'New Staff', email: 'New@Test.dev', role: 'STAFF', password: 'GoodPassword9' })
    expect(res.status).toBe(201)
    expect(res.body).not.toHaveProperty('passwordHash')
    const login = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: 'new@test.dev', password: 'GoodPassword9' })
    expect(login.status).toBe(200)
    const list = await request(app).get('/api/admin/admins').set('Cookie', cookie)
    expect(JSON.stringify(list.body)).not.toContain('passwordHash')
  })

  it('refuses weak passwords and duplicate emails', async () => {
    const { cookie } = await owner()
    expect((await send('post', '', cookie, { name: 'A', email: 'a@test.dev', role: 'STAFF', password: 'short' })).status).toBe(400)
    const dup = await send('post', '', cookie, { name: 'Boss Two', email: 'boss@test.dev', role: 'STAFF', password: 'GoodPassword9' })
    expect(dup.status).toBe(409)
    expect(dup.body.error.fields.email).toBeDefined()
  })

  it('switching an account off signs it out at once', async () => {
    const { cookie } = await owner()
    const staff = await cookieFor('STAFF')
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', staff.cookie)).status).toBe(200)
    expect((await send('patch', `/${staff.admin.id}`, cookie, { isActive: false })).status).toBe(200)
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', staff.cookie)).status).toBe(401)
  })

  it('protects owners from locking themselves out', async () => {
    const { cookie, admin } = await owner()
    expect((await send('patch', `/${admin.id}`, cookie, { isActive: false })).status).toBe(400)
    expect((await send('patch', `/${admin.id}`, cookie, { role: 'STAFF' })).status).toBe(400)
    expect((await send('post', `/${admin.id}/password`, cookie, { password: 'GoodPassword9' })).status).toBe(400)
  })

  it('always keeps at least one active owner', async () => {
    const boss = await owner()
    const second = await createAdmin('second@test.dev', 'OWNER')
    // With two owners, one can step the other down.
    expect((await send('patch', `/${second.id}`, boss.cookie, { role: 'MANAGER' })).status).toBe(200)
    // Now boss is the only owner, and nobody left can remove them.
    expect((await send('patch', `/${boss.admin.id}`, boss.cookie, { role: 'MANAGER' })).status).toBe(400)
    expect(await prisma.admin.count({ where: { role: 'OWNER', isActive: true } })).toBe(1)
  })

  it('resets a password, unlocks the account and signs it out', async () => {
    const { cookie } = await owner()
    const staff = await cookieFor('STAFF')
    await prisma.admin.update({ where: { id: staff.admin.id }, data: { lockedUntil: new Date(Date.now() + 600_000) } })
    const res = await send('post', `/${staff.admin.id}/password`, cookie, { password: 'BrandNewPass1' })
    expect(res.status).toBe(200)
    expect(res.body.isLocked).toBe(false)
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', staff.cookie)).status).toBe(401)
    const login = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: staff.admin.email, password: 'BrandNewPass1' })
    expect(login.status).toBe(200)
  })
})

describe('changing your own password', () => {
  const change = (cookie: string, body: object) =>
    request(app).post('/api/admin/auth/password').set('Origin', ORIGIN).set('Cookie', cookie).send(body)

  it('needs the current password', async () => {
    const { cookie } = await cookieFor('STAFF')
    const res = await change(cookie, { currentPassword: 'wrong', newPassword: 'AnotherPass7' })
    expect(res.status).toBe(400)
    expect(res.body.error.fields.currentPassword).toBeDefined()
  })

  it('changes it, keeps this device signed in and signs out the others', async () => {
    const { cookie, admin } = await cookieFor('STAFF')
    const res = await change(cookie, { currentPassword: PASSWORD, newPassword: 'AnotherPass7' })
    expect(res.status).toBe(204)
    const fresh = (res.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith(`${ADMIN_COOKIE}=`))!.split(';')[0]!
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', fresh)).status).toBe(200)
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', cookie)).status).toBe(401)
    const login = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: admin.email, password: 'AnotherPass7' })
    expect(login.status).toBe(200)
  })
})

describe('sales chart', () => {
  it('gives one row per day, leaving out cancelled orders', async () => {
    const { cookie } = await cookieFor('STAFF')
    const base = {
      paymentMethod: 'COD', email: 'c@example.com', phone: '9876543210', fullName: 'C', addressLine1: 'x', city: 'Pune',
      state: 'Maharashtra', pin: '411001', subtotal: 0,
    }
    await prisma.order.create({ data: { ...base, number: 'MO-1', status: 'PLACED', total: 100000 } })
    await prisma.order.create({ data: { ...base, number: 'MO-2', status: 'CANCELLED', total: 500000 } })
    const res = await request(app).get('/api/admin/stats/sales?days=7').set('Cookie', cookie)
    expect(res.body.days).toHaveLength(7)
    expect(res.body.days.at(-1)).toMatchObject({ orders: 1, revenue: 100000 })
    expect((await request(app).get('/api/admin/stats/sales?days=500').set('Cookie', cookie)).status).toBe(400)
  })
})

describe('CSV helper', () => {
  it('quotes commas, quotes and line breaks', () => {
    expect(toCsv(['a'], [['x,y'], ['say "hi"'], ['two\nlines'], ['+91 98']])).toBe('\uFEFFa\r\n"x,y"\r\n"say ""hi"""\r\n"two\nlines"\r\n\'+91 98\r\n')
  })
})
