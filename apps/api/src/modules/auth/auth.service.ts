import { adminLoginSchema, type AdminRole } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import { burnPasswordCheck, verifyPassword } from '../../lib/password.ts'
import { signAdminToken } from '../../lib/tokens.ts'
import { AppError, unauthorized } from '../../lib/errors.ts'
import { logActivity } from '../../lib/activity.ts'

export const MAX_FAILED_LOGINS = 5
export const LOCK_MINUTES = 15

const INVALID = 'Email or password is incorrect.'

export const toPublicAdmin = (admin: { id: string; email: string; name: string; role: string; lastLoginAt: Date | null }) => ({
  id: admin.id,
  email: admin.email,
  name: admin.name,
  role: admin.role as AdminRole,
  lastLoginAt: admin.lastLoginAt,
})

export const loginAdmin = async (body: unknown) => {
  const { email, password } = adminLoginSchema.parse(body)
  const admin = await prisma.admin.findUnique({ where: { email } })

  // Unknown or disabled account: same answer and same timing as a wrong password.
  if (!admin || !admin.isActive) {
    await burnPasswordCheck(password)
    throw unauthorized(INVALID)
  }

  if (admin.lockedUntil && admin.lockedUntil > new Date()) {
    const minutes = Math.ceil((admin.lockedUntil.getTime() - Date.now()) / 60_000)
    throw new AppError(423, 'LOCKED', `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`)
  }

  if (!(await verifyPassword(admin.passwordHash, password))) {
    const failedLogins = admin.failedLogins + 1
    const locks = failedLogins >= MAX_FAILED_LOGINS
    await prisma.admin.update({
      where: { id: admin.id },
      data: locks
        ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
        : { failedLogins },
    })
    if (locks) {
      await logActivity({ adminId: admin.id, action: 'admin.locked', entityType: 'Admin', entityId: admin.id })
      throw new AppError(423, 'LOCKED', `Too many failed attempts. Try again in ${LOCK_MINUTES} minutes.`)
    }
    throw unauthorized(INVALID)
  }

  const updated = await prisma.admin.update({
    where: { id: admin.id },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
  })
  await logActivity({ adminId: admin.id, action: 'admin.login', entityType: 'Admin', entityId: admin.id })

  const token = await signAdminToken({ sub: updated.id, role: updated.role as AdminRole, tv: updated.tokenVersion })
  return { token, admin: toPublicAdmin(updated) }
}
