import { z } from 'zod'

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')),
  password: z.string().min(1, 'Enter your password.').max(200),
})
export type AdminLoginInput = z.infer<typeof adminLoginSchema>

/** Rules for new or changed admin passwords. */
export const adminPasswordSchema = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .max(200)
  .regex(/[a-z]/, 'Add a lowercase letter.')
  .regex(/[A-Z]/, 'Add an uppercase letter.')
  .regex(/\d/, 'Add a number.')
