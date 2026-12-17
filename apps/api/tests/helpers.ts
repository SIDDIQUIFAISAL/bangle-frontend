import { prisma } from '../src/lib/prisma.ts'
import { hashPassword } from '../src/lib/password.ts'
import type { AdminRole } from '@maison-ora/shared'

export const ORIGIN = 'http://localhost:5174'
export const PASSWORD = 'CorrectHorse42'

export const resetAdmins = async () => {
  await prisma.activityLog.deleteMany()
  await prisma.admin.deleteMany()
}

export const createAdmin = async (email: string, role: AdminRole = 'OWNER', extra: { isActive?: boolean } = {}) =>
  prisma.admin.create({
    data: { email, name: `${role} user`, role, passwordHash: await hashPassword(PASSWORD), ...extra },
  })
