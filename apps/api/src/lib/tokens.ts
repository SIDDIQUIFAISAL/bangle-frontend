import { SignJWT, jwtVerify } from 'jose'
import type { CookieOptions } from 'express'
import { ADMIN_ROLES, type AdminRole } from '@maison-ora/shared'
import { env, isProduction } from '../config/env.ts'

export const ADMIN_COOKIE = 'mo_admin'
const SESSION_HOURS = 8
const secret = new TextEncoder().encode(env.JWT_SECRET)
const ISSUER = 'maison-ora-api'
const AUDIENCE = 'maison-ora-admin'

export interface AdminTokenClaims {
  sub: string
  role: AdminRole
  tv: number
}

export const signAdminToken = (claims: AdminTokenClaims) =>
  new SignJWT({ role: claims.role, tv: claims.tv })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(claims.sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secret)

/** Returns the claims, or null for a missing, expired, forged or malformed token. */
export const verifyAdminToken = async (token: string): Promise<AdminTokenClaims | null> => {
  try {
    const { payload } = await jwtVerify(token, secret, { issuer: ISSUER, audience: AUDIENCE, algorithms: ['HS256'] })
    if (typeof payload.sub !== 'string' || typeof payload.tv !== 'number') return null
    if (!ADMIN_ROLES.includes(payload.role as AdminRole)) return null
    return { sub: payload.sub, role: payload.role as AdminRole, tv: payload.tv }
  } catch {
    return null
  }
}

/** httpOnly: page scripts can't read it. secure: HTTPS only in production. */
export const adminCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/api/admin',
  maxAge: SESSION_HOURS * 60 * 60 * 1000,
}
