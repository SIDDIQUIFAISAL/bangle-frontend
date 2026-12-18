import { Router } from 'express'
import { contactMessageSchema, newsletterSchema } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import { publicLimiter } from '../../lib/rate-limit.ts'

/** Public forms from the store: contact and newsletter. */
export const formsRouter = Router()

/** The hidden "website" field is only ever filled in by bots. Pretend it worked and save nothing. */
const isBot = (body: unknown) =>
  typeof body === 'object' && body !== null && typeof (body as { website?: unknown }).website === 'string' && (body as { website: string }).website !== ''

formsRouter.post('/contact', publicLimiter(5, 15, 'Too many messages from this connection. Please try again later.'), async (req, res) => {
  if (isBot(req.body)) {
    res.status(201).json({ ok: true })
    return
  }
  const { website: _honeypot, ...data } = contactMessageSchema.parse(req.body)
  await prisma.contactMessage.create({ data })
  res.status(201).json({ ok: true })
})

formsRouter.post('/newsletter', publicLimiter(5, 15, 'Too many sign-ups from this connection. Please try again later.'), async (req, res) => {
  if (isBot(req.body)) {
    res.status(201).json({ ok: true })
    return
  }
  const { email } = newsletterSchema.parse(req.body)
  // Same answer whether or not the email was already on the list, so the form can't be used to check who subscribed.
  await prisma.newsletterSubscriber.upsert({
    where: { email },
    create: { email },
    update: { unsubscribedAt: null },
  })
  res.status(201).json({ ok: true })
})
