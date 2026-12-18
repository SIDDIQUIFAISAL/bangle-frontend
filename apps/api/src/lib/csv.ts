import type { Response } from 'express'

const pad = (n: number) => String(n).padStart(2, '0')
/** 2026-12-18 22:53, in the server's time zone: easy to read and to sort. */
const formatDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`

/**
 * One CSV cell. Cells that start with = + - @ are prefixed with ' so a
 * spreadsheet never runs them as formulas (CSV injection).
 */
const cell = (value: unknown) => {
  let text = value == null ? '' : value instanceof Date ? formatDate(value) : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export const toCsv = (header: string[], rows: unknown[][]) =>
  // The BOM makes Excel read ₹ and other non-English letters correctly.
  '\uFEFF' + [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n'

export const sendCsv = (res: Response, name: string, header: string[], rows: unknown[][]) => {
  const date = new Date().toISOString().slice(0, 10)
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${name}-${date}.csv"`)
  res.setHeader('Cache-Control', 'no-store')
  res.send(toCsv(header, rows))
}

/** Rupees with two decimals for spreadsheets, from paise. */
export const rupees = (paise: number) => (paise / 100).toFixed(2)
