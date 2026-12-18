import { Router } from 'express'
import { productStatusSchema } from '@maison-ora/shared'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { createProduct, deleteProduct, getProduct, listProducts, setProductStatus, updateProduct } from './products.service.ts'

export const adminProductsRouter = Router()
adminProductsRouter.use(requireAdmin)

const canRead = requirePermission('products:read')
const canWrite = requirePermission('products:write')

adminProductsRouter.get('/', canRead, async (req, res) => {
  res.json(await listProducts(req.query))
})
adminProductsRouter.get('/:id', canRead, async (req, res) => {
  res.json(await getProduct(req.params.id as string))
})
adminProductsRouter.post('/', canWrite, async (req, res) => {
  res.status(201).json(await createProduct(req.body, req.admin!.id))
})
adminProductsRouter.put('/:id', canWrite, async (req, res) => {
  res.json(await updateProduct(req.params.id as string, req.body, req.admin!.id))
})
adminProductsRouter.patch('/:id/status', canWrite, async (req, res) => {
  const { status } = productStatusSchema.parse(req.body)
  res.json(await setProductStatus(req.params.id as string, status, req.admin!.id))
})
adminProductsRouter.delete('/:id', canWrite, async (req, res) => {
  await deleteProduct(req.params.id as string, req.admin!.id)
  res.status(204).end()
})
