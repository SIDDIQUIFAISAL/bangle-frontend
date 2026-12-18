import { Router } from 'express'
import { createAdminSchema, resetAdminPasswordSchema, updateAdminSchema } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { badRequest, conflict, notFound } from '../../lib/errors.ts'
import { hashPassword } from '../../lib/password.ts'
import { logActivity } from '../../lib/activity.ts'

/** Staff accounts. Owners only. Accounts are switched off, never deleted, so the activity log keeps its names. */
export const adminAdminsRouter = Router()
adminAdminsRouter.use(requireAdmin, requirePermission('admins:manage'))

const toStaff = (a: {
  id: string
  email: string
  name: string
  role: string
  isActive: boolean
  lockedUntil: Date | null
  lastLoginAt: Date | null
  createdAt: Date
}) => ({
  id: a.id,
  email: a.email,
  name: a.name,
  role: a.role,
  isActive: a.isActive,
  isLocked: !!a.lockedUntil && a.lockedUntil > new Date(),
  lastLoginAt: a.lastLoginAt,
  createdAt: a.createdAt,
})

adminAdminsRouter.get('/', async (_req, res) => {
  const admins = await prisma.admin.findMany({ orderBy: [{ isActive: 'desc' }, { createdAt: 'asc' }] })
  res.json(admins.map(toStaff))
})

adminAdminsRouter.post('/', async (req, res) => {
  const input = createAdminSchema.parse(req.body)
  if (await prisma.admin.findUnique({ where: { email: input.email } })) {
    throw conflict('Someone already uses this email.', { email: 'Already used by another account.' })
  }
  const admin = await prisma.admin.create({
    data: { name: input.name, email: input.email, role: input.role, passwordHash: await hashPassword(input.password) },
  })
  await logActivity({ adminId: req.admin!.id, action: 'admin.create', entityType: 'Admin', entityId: admin.id, details: { email: admin.email, role: admin.role } })
  res.status(201).json(toStaff(admin))
})

adminAdminsRouter.patch('/:id', async (req, res) => {
  const input = updateAdminSchema.parse(req.body)
  const id = req.params.id as string
  const admin = await prisma.admin.findUnique({ where: { id } })
  if (!admin) throw notFound('This account does not exist.')

  const isSelf = id === req.admin!.id
  if (isSelf && input.role && input.role !== admin.role) throw badRequest("You can't change your own role.")
  if (isSelf && input.isActive === false) throw badRequest("You can't switch off your own account.")

  // There must always be at least one active owner, or nobody could manage staff.
  const losesOwner = admin.role === 'OWNER' && admin.isActive && ((input.role && input.role !== 'OWNER') || input.isActive === false)
  if (losesOwner && (await prisma.admin.count({ where: { role: 'OWNER', isActive: true } })) <= 1) {
    throw conflict('This is the only active owner. Make someone else an owner first.')
  }

  const signsOut = input.isActive === false || (input.role !== undefined && input.role !== admin.role)
  const updated = await prisma.admin.update({
    where: { id },
    data: { ...input, ...(signsOut ? { tokenVersion: { increment: 1 } } : {}) },
  })
  await logActivity({ adminId: req.admin!.id, action: 'admin.update', entityType: 'Admin', entityId: id, details: input })
  res.json(toStaff(updated))
})

/** Set a new password for someone who forgot theirs. Also unlocks the account and signs them out everywhere. */
adminAdminsRouter.post('/:id/password', async (req, res) => {
  const { password } = resetAdminPasswordSchema.parse(req.body)
  const id = req.params.id as string
  if (id === req.admin!.id) throw badRequest('Change your own password from your account menu.')
  const updated = await prisma.admin.update({
    where: { id },
    data: { passwordHash: await hashPassword(password), tokenVersion: { increment: 1 }, failedLogins: 0, lockedUntil: null },
  })
  await logActivity({ adminId: req.admin!.id, action: 'admin.password-reset', entityType: 'Admin', entityId: id })
  res.json(toStaff(updated))
})
