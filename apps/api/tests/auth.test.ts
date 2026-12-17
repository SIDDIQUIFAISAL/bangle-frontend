import { beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import express from 'express'
import { createApp } from '../src/app.ts'
import { prisma } from '../src/lib/prisma.ts'
import { requireAdmin, requirePermission } from '../src/middleware/auth.ts'
import { errorHandler } from '../src/lib/errors.ts'
import cookieParser from 'cookie-parser'
import { ADMIN_COOKIE, signAdminToken } from '../src/lib/tokens.ts'
import { MAX_FAILED_LOGINS } from '../src/modules/auth/auth.service.ts'
import { createAdmin, ORIGIN, PASSWORD, resetAdmins } from './helpers.ts'

const app = createApp()

const login = (email: string, password = PASSWORD) =>
  request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email, password })

const cookieFrom = (res: request.Response) => {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined
  return raw?.find((c) => c.startsWith(`${ADMIN_COOKIE}=`))
}

beforeEach(resetAdmins)

describe('health', () => {
  it('reports the API and database are up', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })
  it('answers unknown routes with a 404 in the standard error format', async () => {
    const res = await request(app).get('/api/nope')
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })
})

describe('admin login', () => {
  it('signs in with the right password and sets a secure httpOnly cookie', async () => {
    await createAdmin('owner@test.dev')
    const res = await login('Owner@Test.dev ')
    expect(res.status).toBe(200)
    expect(res.body.admin).toMatchObject({ email: 'owner@test.dev', role: 'OWNER' })
    expect(res.body.admin.passwordHash).toBeUndefined()
    const cookie = cookieFrom(res)
    expect(cookie).toMatch(/HttpOnly/i)
    expect(cookie).toMatch(/SameSite=Lax/i)
    expect(await prisma.activityLog.count({ where: { action: 'admin.login' } })).toBe(1)
  })

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await createAdmin('owner@test.dev')
    const wrong = await login('owner@test.dev', 'WrongPassword1')
    const unknown = await login('nobody@test.dev')
    expect(wrong.status).toBe(401)
    expect(unknown.status).toBe(401)
    expect(wrong.body.error.message).toBe(unknown.body.error.message)
    expect(cookieFrom(wrong)).toBeUndefined()
  })

  it('rejects deactivated accounts', async () => {
    await createAdmin('old@test.dev', 'STAFF', { isActive: false })
    expect((await login('old@test.dev')).status).toBe(401)
  })

  it('returns field errors for bad input', async () => {
    const res = await request(app).post('/api/admin/auth/login').set('Origin', ORIGIN).send({ email: 'not-an-email' })
    expect(res.status).toBe(400)
    expect(Object.keys(res.body.error.fields)).toEqual(expect.arrayContaining(['email', 'password']))
  })

  it('rejects malformed JSON cleanly', async () => {
    const res = await request(app)
      .post('/api/admin/auth/login')
      .set('Origin', ORIGIN)
      .set('Content-Type', 'application/json')
      .send('{"email":')
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('BAD_JSON')
  })

  it(`locks the account after ${MAX_FAILED_LOGINS} wrong passwords, even for the right password`, async () => {
    await createAdmin('owner@test.dev')
    for (let i = 1; i < MAX_FAILED_LOGINS; i++) {
      expect((await login('owner@test.dev', 'WrongPassword1')).status).toBe(401)
    }
    expect((await login('owner@test.dev', 'WrongPassword1')).status).toBe(423)
    const res = await login('owner@test.dev')
    expect(res.status).toBe(423)
    expect(res.body.error.message).toMatch(/try again/i)
  })

  it('resets the failure count after a successful login', async () => {
    const admin = await createAdmin('owner@test.dev')
    await login('owner@test.dev', 'WrongPassword1')
    await login('owner@test.dev')
    expect((await prisma.admin.findUniqueOrThrow({ where: { id: admin.id } })).failedLogins).toBe(0)
  })

  it('refuses requests from other websites (CSRF)', async () => {
    await createAdmin('owner@test.dev')
    const res = await request(app)
      .post('/api/admin/auth/login')
      .set('Origin', 'https://evil.example')
      .send({ email: 'owner@test.dev', password: PASSWORD })
    expect(res.status).toBe(403)
  })
})

describe('admin session', () => {
  it('returns the signed-in admin from /me', async () => {
    await createAdmin('owner@test.dev')
    const cookie = cookieFrom(await login('owner@test.dev'))!
    const res = await request(app).get('/api/admin/auth/me').set('Cookie', cookie)
    expect(res.status).toBe(200)
    expect(res.body.admin.email).toBe('owner@test.dev')
  })

  it('requires a login for /me', async () => {
    expect((await request(app).get('/api/admin/auth/me')).status).toBe(401)
  })

  it('rejects forged and tampered tokens', async () => {
    await createAdmin('owner@test.dev')
    const cookie = cookieFrom(await login('owner@test.dev'))!
    const tampered = cookie.replace(/=([^.]+)\.([^.]+)\./, (_m, h: string) => `=${h}.${Buffer.from('{"sub":"x","role":"OWNER","tv":0}').toString('base64url')}.`)
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', tampered.split(';')[0]!)).status).toBe(401)
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', `${ADMIN_COOKIE}=garbage`)).status).toBe(401)
  })

  it('ends the session at once when the account is deactivated', async () => {
    const admin = await createAdmin('owner@test.dev')
    const cookie = cookieFrom(await login('owner@test.dev'))!
    await prisma.admin.update({ where: { id: admin.id }, data: { isActive: false } })
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', cookie)).status).toBe(401)
  })

  it('ends old sessions when the token version changes (sign out everywhere)', async () => {
    const admin = await createAdmin('owner@test.dev')
    const cookie = cookieFrom(await login('owner@test.dev'))!
    await prisma.admin.update({ where: { id: admin.id }, data: { tokenVersion: { increment: 1 } } })
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', cookie)).status).toBe(401)
  })

  it('clears the cookie on logout', async () => {
    const res = await request(app).post('/api/admin/auth/logout').set('Origin', ORIGIN)
    expect(res.status).toBe(204)
    expect(cookieFrom(res)).toMatch(/Expires=Thu, 01 Jan 1970/)
  })
})

describe('roles', () => {
  // A small app with one route per permission level, to test the role checks in isolation.
  const roleApp = express()
  roleApp.use(cookieParser())
  roleApp.get('/products/write', requireAdmin, requirePermission('products:write'), (_req, res) => res.json({ ok: true }))
  roleApp.get('/admins/manage', requireAdmin, requirePermission('admins:manage'), (_req, res) => res.json({ ok: true }))
  roleApp.use(errorHandler)

  const asRole = async (role: 'OWNER' | 'MANAGER' | 'STAFF') => {
    const admin = await createAdmin(`${role.toLowerCase()}@test.dev`, role)
    return `${ADMIN_COOKIE}=${await signAdminToken({ sub: admin.id, role, tv: 0 })}`
  }

  it('lets managers edit products but not manage admins', async () => {
    const cookie = await asRole('MANAGER')
    expect((await request(roleApp).get('/products/write').set('Cookie', cookie)).status).toBe(200)
    expect((await request(roleApp).get('/admins/manage').set('Cookie', cookie)).status).toBe(403)
  })

  it('stops staff editing products', async () => {
    const cookie = await asRole('STAFF')
    expect((await request(roleApp).get('/products/write').set('Cookie', cookie)).status).toBe(403)
  })

  it('uses the role stored in the database, not the one in the token', async () => {
    const admin = await createAdmin('demoted@test.dev', 'STAFF')
    // Token claims OWNER, but the database says STAFF.
    const cookie = `${ADMIN_COOKIE}=${await signAdminToken({ sub: admin.id, role: 'OWNER', tv: 0 })}`
    expect((await request(roleApp).get('/admins/manage').set('Cookie', cookie)).status).toBe(403)
  })
})
