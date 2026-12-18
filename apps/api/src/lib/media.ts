import path from 'node:path'
import { env } from '../config/env.ts'

export const UPLOADS_URL_PREFIX = '/uploads/'
export const uploadsDir = path.resolve(env.UPLOADS_DIR)

/** Stored photo paths are relative (/uploads/abc.webp); clients get a full address. */
export const publicImageUrl = (url: string) => (url.startsWith(UPLOADS_URL_PREFIX) ? `${env.PUBLIC_URL}${url}` : url)

/** Accepts either form back from clients and stores the relative path for our own uploads. */
export const storedImageUrl = (url: string) => {
  const prefix = `${env.PUBLIC_URL}${UPLOADS_URL_PREFIX}`
  return url.startsWith(prefix) ? url.slice(env.PUBLIC_URL.length) : url
}

/** Only our own uploads or https images may be saved as product photos. */
export const isAllowedImageUrl = (url: string) =>
  /^\/uploads\/[a-z0-9-]+\.webp$/.test(url) || /^https:\/\/[^\s"'<>]+$/.test(url)
