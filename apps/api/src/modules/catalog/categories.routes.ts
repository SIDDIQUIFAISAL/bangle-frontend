import { Router } from 'express'
import { categoryInputSchema, DEPARTMENTS, slugify, type Department } from '@maison-ora/shared'
import { prisma } from '../../lib/prisma.ts'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { badRequest, conflict, notFound } from '../../lib/errors.ts'
import { logActivity } from '../../lib/activity.ts'
import { publicImageUrl, storedImageUrl, isAllowedImageUrl } from '../../lib/media.ts'

export const adminCategoriesRouter = Router()
adminCategoriesRouter.use(requireAdmin)

const serialize = (c: { id: string; name: string; slug: string; department: string; description: string | null; image: string | null; sortOrder: number; isActive: boolean; _count?: { products: number } }) => ({
  id: c.id,
  name: c.name,
  slug: c.slug,
  department: c.department as Department,
  description: c.description,
  image: c.image ? publicImageUrl(c.image) : null,
  sortOrder: c.sortOrder,
  isActive: c.isActive,
  productCount: c._count?.products ?? 0,
})

const parse = async (body: unknown, id?: string) => {
  const values = categoryInputSchema.parse(body)
  const slug = values.slug ?? slugify(values.name)
  const clash = await prisma.category.findUnique({ where: { department_slug: { department: values.department, slug } } })
  if (clash && clash.id !== id) throw conflict('This department already has a category with that name.', { name: 'Already exists in this department.' })
  const image = values.image ? storedImageUrl(values.image) : null
  if (image && !isAllowedImageUrl(image)) throw badRequest('Upload the photo, or use an https link.', { image: 'Use an uploaded photo or an https link.' })
  return { ...values, slug, image }
}

adminCategoriesRouter.get('/', requirePermission('products:read'), async (req, res) => {
  const department = DEPARTMENTS.find((d) => d === req.query.department)
  const categories = await prisma.category.findMany({
    where: { department },
    orderBy: [{ department: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } },
  })
  res.json({ items: categories.map(serialize) })
})

adminCategoriesRouter.post('/', requirePermission('products:write'), async (req, res) => {
  const data = await parse(req.body)
  const category = await prisma.category.create({ data, include: { _count: { select: { products: true } } } })
  await logActivity({ adminId: req.admin!.id, action: 'category.create', entityType: 'Category', entityId: category.id, details: { name: category.name } })
  res.status(201).json(serialize(category))
})

adminCategoriesRouter.put('/:id', requirePermission('products:write'), async (req, res) => {
  const id = req.params.id as string
  const existing = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } })
  if (!existing) throw notFound('This category does not exist.')
  const data = await parse(req.body, id)
  if (data.department !== existing.department && existing._count.products > 0) {
    throw conflict('Move or re-categorise its products before changing the department.', { department: 'This category has products.' })
  }
  const category = await prisma.category.update({ where: { id }, data, include: { _count: { select: { products: true } } } })
  await logActivity({ adminId: req.admin!.id, action: 'category.update', entityType: 'Category', entityId: id, details: { name: category.name } })
  res.json(serialize(category))
})

adminCategoriesRouter.delete('/:id', requirePermission('products:write'), async (req, res) => {
  const id = req.params.id as string
  const existing = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } })
  if (!existing) throw notFound('This category does not exist.')
  if (existing._count.products > 0) {
    throw conflict(`This category still has ${existing._count.products} product${existing._count.products === 1 ? '' : 's'}. Move them to another category first, or hide the category instead.`)
  }
  await prisma.category.delete({ where: { id } })
  await logActivity({ adminId: req.admin!.id, action: 'category.delete', entityType: 'Category', entityId: id, details: { name: existing.name } })
  res.status(204).end()
})
