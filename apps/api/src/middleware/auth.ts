import type { RequestHandler } from 'express'
import { can, type AdminRole, type Permission } from '@maison-ora/shared'
import { prisma } from '../lib/prisma.ts'
import { ADMIN_COOKIE, adminCookieOptions, verifyAdminToken } from '../lib/tokens.ts'
import { forbidden, unauthorized } from '../lib/errors.ts'

export interface AuthedAdmin {
  id: string
  email: string
  name: string
  role: AdminRole
}

declare module 'express-serve-static-core' {
  interface Request {
    admin?: AuthedAdmin
  }
}

/**
 * Checks the login cookie and reloads the admin from the database on every
 * request, so a deactivated account or changed role takes effect immediately.
 */
export const requireAdmin: RequestHandler = async (req, res, next) => {
  const token: unknown = req.cookies?.[ADMIN_COOKIE]
  const claims = typeof token === 'string' ? await verifyAdminToken(token) : null
  if (!claims) throw unauthorized()

  const admin = await prisma.admin.findUnique({ where: { id: claims.sub } })
  if (!admin || !admin.isActive || admin.tokenVersion !== claims.tv) {
    res.clearCookie(ADMIN_COOKIE, { ...adminCookieOptions, maxAge: undefined })
    throw unauthorized('Your session has ended. Please sign in again.')
  }

  req.admin = { id: admin.id, email: admin.email, name: admin.name, role: admin.role as AdminRole }
  next()
}

/** Use after requireAdmin: allows the request only if the admin's role has the permission. */
export const requirePermission =
  (permission: Permission): RequestHandler =>
  (req, _res, next) => {
    if (!req.admin) throw unauthorized()
    if (!can(req.admin.role, permission)) throw forbidden()
    next()
  }
