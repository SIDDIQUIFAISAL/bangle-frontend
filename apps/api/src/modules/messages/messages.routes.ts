import { Router } from 'express'
import { z } from 'zod'
import { listQuerySchema } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import type { Prisma } from '../../generated/prisma/client.ts'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { paginate, skipTake } from '../../lib/pagination.ts'
import { logActivity } from '../../lib/activity.ts'

export const adminMessagesRouter = Router()
adminMessagesRouter.use(requireAdmin)

const messageListQuery = listQuerySchema.extend({ filter: z.enum(['all', 'unread']).default('all') })

adminMessagesRouter.get('/', requirePermission('messages:read'), async (req, res) => {
  const q = messageListQuery.parse(req.query)
  const where: Prisma.ContactMessageWhereInput = {
    ...(q.filter === 'unread' ? { isRead: false } : {}),
    ...(q.q
      ? { OR: [{ fullName: { contains: q.q } }, { email: { contains: q.q.toLowerCase() } }, { subject: { contains: q.q } }, { message: { contains: q.q } }] }
      : {}),
  }
  const [total, items, unread] = await Promise.all([
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...skipTake(q.page, q.pageSize) }),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ])
  res.json({ ...paginate(items, total, q.page, q.pageSize), unread })
})

adminMessagesRouter.patch('/:id', requirePermission('messages:read'), async (req, res) => {
  const { isRead } = z.object({ isRead: z.boolean() }).parse(req.body)
  res.json(await prisma.contactMessage.update({ where: { id: req.params.id as string }, data: { isRead } }))
})

adminMessagesRouter.delete('/:id', requirePermission('messages:delete'), async (req, res) => {
  const message = await prisma.contactMessage.delete({ where: { id: req.params.id as string } })
  await logActivity({ adminId: req.admin!.id, action: 'message.delete', entityType: 'ContactMessage', entityId: message.id, details: { from: message.email, subject: message.subject } })
  res.status(204).end()
})
