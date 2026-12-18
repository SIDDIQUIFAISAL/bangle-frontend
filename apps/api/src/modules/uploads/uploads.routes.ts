import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Router } from 'express'
import multer from 'multer'
import sharp, { type OutputInfo } from 'sharp'
import { requireAdmin, requirePermission } from '../../middleware/auth.ts'
import { badRequest } from '../../lib/errors.ts'
import { publicImageUrl, UPLOADS_URL_PREFIX, uploadsDir } from '../../lib/media.ts'

const MAX_BYTES = 8 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, ALLOWED_TYPES.has(file.mimetype)),
})

export const adminUploadsRouter = Router()

/**
 * Takes one photo, checks it really is an image (sharp decodes it), strips
 * hidden metadata, resizes to at most 1600px and saves it as WebP with a random name.
 */
adminUploadsRouter.post('/', requireAdmin, requirePermission('products:write'), upload.single('image'), async (req, res) => {
  if (!req.file) throw badRequest('Choose a JPG, PNG, WebP or AVIF photo.')
  let output: Buffer
  let info: OutputInfo
  try {
    ;({ data: output, info } = await sharp(req.file.buffer, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true }))
  } catch {
    throw badRequest('That file is not a photo we can read.')
  }
  await mkdir(uploadsDir, { recursive: true })
  const name = `${randomUUID()}.webp`
  await writeFile(path.join(uploadsDir, name), output, { flag: 'wx' })
  res.status(201).json({ url: publicImageUrl(`${UPLOADS_URL_PREFIX}${name}`), width: info.width, height: info.height })
})
