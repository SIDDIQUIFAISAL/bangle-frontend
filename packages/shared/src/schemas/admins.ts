import { z } from 'zod'
import { ADMIN_ROLES } from '../roles'
import { adminPasswordSchema } from './auth'

export const createAdminSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name.').max(80),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.')),
  role: z.enum(ADMIN_ROLES, { error: 'Choose a role.' }),
  password: adminPasswordSchema,
})
export type CreateAdminInput = z.input<typeof createAdminSchema>

export const updateAdminSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name.').max(80).optional(),
  role: z.enum(ADMIN_ROLES).optional(),
  isActive: z.boolean().optional(),
})

export const resetAdminPasswordSchema = z.object({ password: adminPasswordSchema })

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).optional(),
})

/** Signed-in admin changing their own password. */
export const changeOwnPasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.').max(200),
    newPassword: adminPasswordSchema,
  })
  .refine((v) => v.currentPassword !== v.newPassword, { path: ['newPassword'], message: 'Choose a password you are not using now.' })
