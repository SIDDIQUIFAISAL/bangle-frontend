import { Router } from 'express'
import { z } from 'zod'
import { listQuerySchema } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import type { Prisma } from '../../generated/prisma/client.ts'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { paginate, skipTake } from '../../lib/pagination.ts'
import { sendCsv } from '../../lib/csv.ts'
import { logActivity } from '../../lib/activity.ts'

export const adminSubscribersRouter = Router()
adminSubscribersRouter.use(requireAdmin, requirePermission('customers:read'))

const subscriberListQuery = listQuerySchema.extend({ filter: z.enum(['subscribed', 'unsubscribed']).default('subscribed') })

adminSubscribersRouter.get('/', async (req, res) => {
  const q = subscriberListQuery.parse(req.query)
  const where: Prisma.NewsletterSubscriberWhereInput = {
    unsubscribedAt: q.filter === 'subscribed' ? null : { not: null },
    ...(q.q ? { email: { contains: q.q.toLowerCase() } } : {}),
  }
  const [total, items, subscribed] = await Promise.all([
    prisma.newsletterSubscriber.count({ where }),
    prisma.newsletterSubscriber.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...skipTake(q.page, q.pageSize) }),
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: null } }),
  ])
  res.json({ ...paginate(items, total, q.page, q.pageSize), subscribed })
})

/** Only people still subscribed: the list to send a newsletter to. */
adminSubscribersRouter.get('/export.csv', async (_req, res) => {
  const items = await prisma.newsletterSubscriber.findMany({ where: { unsubscribedAt: null }, orderBy: { createdAt: 'asc' } })
  sendCsv(res, 'newsletter-subscribers', ['Email', 'Subscribed on'], items.map((s) => [s.email, s.createdAt]))
})

/** Take someone off the list (for example when they ask by email). */
adminSubscribersRouter.post('/:id/unsubscribe', requirePermission('customers:write'), async (req, res) => {
  const subscriber = await prisma.newsletterSubscriber.update({ where: { id: req.params.id as string }, data: { unsubscribedAt: new Date() } })
  await logActivity({ adminId: req.admin!.id, action: 'subscriber.unsubscribe', entityType: 'NewsletterSubscriber', entityId: subscriber.id, details: { email: subscriber.email } })
  res.json(subscriber)
})
