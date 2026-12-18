import { prisma } from '../src/lib/prisma.ts'
import { hashPassword } from '../src/lib/password.ts'
import { ADMIN_COOKIE, signAdminToken } from '../src/lib/tokens.ts'
import type { AdminRole } from '@maison-ora/shared'

export const ORIGIN = 'http://localhost:5174'
export const PASSWORD = 'CorrectHorse42'

/** Empties every table, children first. */
export const resetDb = async () => {
  await prisma.orderStatusEvent.deleteMany()
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.productImage.deleteMany()
  await prisma.productVariant.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.contactMessage.deleteMany()
  await prisma.newsletterSubscriber.deleteMany()
  await prisma.activityLog.deleteMany()
  await prisma.admin.deleteMany()
}
export const resetAdmins = resetDb

export const createAdmin = async (email: string, role: AdminRole = 'OWNER', extra: { isActive?: boolean } = {}) =>
  prisma.admin.create({
    data: { email, name: `${role} user`, role, passwordHash: await hashPassword(PASSWORD), ...extra },
  })

/** A login cookie for a new admin with the given role. */
export const cookieFor = async (role: AdminRole, email = `${role.toLowerCase()}-${Math.random().toString(36).slice(2)}@test.dev`) => {
  const admin = await createAdmin(email, role)
  return { admin, cookie: `${ADMIN_COOKIE}=${await signAdminToken({ sub: admin.id, role, tv: 0 })}` }
}

export const productBody = (overrides: Record<string, unknown> = {}) => ({
  name: 'Ivory Silk Saree',
  department: 'WOMEN',
  price: 429900,
  compareAtPrice: 569900,
  status: 'ACTIVE',
  images: [{ url: 'https://images.example.com/saree.jpg', alt: '' }],
  variants: [
    { sku: 'WOM-T-1', color: 'Ivory', colorHex: '#EAE5D9', size: 'Free Size', stock: 8 },
    { sku: 'WOM-T-2', color: 'Gold', colorHex: '#D4AF37', size: 'Free Size', stock: 2 },
  ],
  ...overrides,
})
