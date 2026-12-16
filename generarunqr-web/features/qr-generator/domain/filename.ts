/**
 * GenerarUnQR - Generación de nombres de archivo
 * Formato: generarunqr-<tipo>-<aaaammdd-hhmm>.<ext>
 * En minúsculas, sin datos personales (FR-030)
 */

import type { QrType, ExportFormat } from './types'
import { format as formatDate } from 'date-fns'

const typeSlugs: Record<QrType, string> = {
  url: 'url',
  wifi: 'wifi',
  whatsapp: 'whatsapp',
  phone: 'phone',
  text: 'text',
  email: 'email',
  vcard: 'vcard',
}

const extensionByFormat: Record<ExportFormat, string> = {
  png: 'png',
  svg: 'svg',
  pdf: 'pdf',
}

/**
 * Genera el nombre de archivo normalizado
 */
export function generateFilename(
  type: QrType,
  exportFormat: ExportFormat,
  date: Date = new Date(),
): string {
  const typeSlug = typeSlugs[type]
  const timestamp = formatDate(date, 'yyyyMMdd-HHmm')
  const ext = extensionByFormat[exportFormat]
  return `generarunqr-${typeSlug}-${timestamp}.${ext}`
}
