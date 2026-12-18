import { z } from 'zod'

export const CONTACT_SUBJECTS = ['Order support', 'Custom orders', 'Style & size help', 'Returns & exchanges', 'General question'] as const

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your name.').max(100),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')),
  phone: z.string().trim().max(20).default(''),
  subject: z.string().trim().min(2, 'Choose a subject.').max(80),
  message: z.string().trim().min(10, 'Write at least 10 characters.').max(3000, 'Keep it under 3,000 characters.'),
  /** Hidden field real people never fill in; bots usually do. */
  website: z.string().max(0).optional(),
})
export type ContactMessageInput = z.input<typeof contactMessageSchema>

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')),
  website: z.string().max(0).optional(),
})
