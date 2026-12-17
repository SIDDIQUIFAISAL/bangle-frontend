import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { prisma } from '../../lib/prisma.ts'
import { ADMIN_COOKIE, adminCookieOptions } from '../../lib/tokens.ts'
import { requireAdmin } from '../../middleware/auth.ts'
import { unauthorized } from '../../lib/errors.ts'
import { loginAdmin, toPublicAdmin } from './auth.service.ts'

export const adminAuthRouter = Router()

// Per-IP limit on top of the per-account lockout.
const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Too many sign-in attempts. Please wait a few minutes.' } })
  },
})

adminAuthRouter.post('/login', loginLimiter, async (req, res) => {
  const { token, admin } = await loginAdmin(req.body)
  res.cookie(ADMIN_COOKIE, token, adminCookieOptions)
  res.json({ admin })
})

adminAuthRouter.post('/logout', (_req, res) => {
  res.clearCookie(ADMIN_COOKIE, { ...adminCookieOptions, maxAge: undefined })
  res.status(204).end()
})

adminAuthRouter.get('/me', requireAdmin, async (req, res) => {
  const admin = await prisma.admin.findUnique({ where: { id: req.admin!.id } })
  if (!admin) throw unauthorized()
  res.json({ admin: toPublicAdmin(admin) })
})
