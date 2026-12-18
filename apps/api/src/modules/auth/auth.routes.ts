import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { prisma } from '../../lib/prisma.ts'
import { changeOwnPasswordSchema, type AdminRole } from '@maison-ora/shared'
import { ADMIN_COOKIE, adminCookieOptions, signAdminToken } from '../../lib/tokens.ts'
import { hashPassword, verifyPassword } from '../../lib/password.ts'
import { logActivity } from '../../lib/activity.ts'
import { requireAdmin } from '../../middleware/auth.ts'
import { badRequest, unauthorized } from '../../lib/errors.ts'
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

/** Change your own password. Signs out every other device by bumping the token version. */
adminAuthRouter.post('/password', requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = changeOwnPasswordSchema.parse(req.body)
  const admin = await prisma.admin.findUniqueOrThrow({ where: { id: req.admin!.id } })
  if (!(await verifyPassword(admin.passwordHash, currentPassword))) {
    throw badRequest('Your current password is not right.', { currentPassword: 'This is not your current password.' })
  }
  const updated = await prisma.admin.update({
    where: { id: admin.id },
    data: { passwordHash: await hashPassword(newPassword), tokenVersion: { increment: 1 } },
  })
  await logActivity({ adminId: admin.id, action: 'admin.password', entityType: 'Admin', entityId: admin.id })
  // Keep this device signed in with a fresh token.
  res.cookie(ADMIN_COOKIE, await signAdminToken({ sub: updated.id, role: updated.role as AdminRole, tv: updated.tokenVersion }), adminCookieOptions)
  res.status(204).end()
})
