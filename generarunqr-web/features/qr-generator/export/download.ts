/**
 * GenerarUnQR - Utilidad de descarga
 * Blob + ObjectURL + <a download> + revocación
 */

import type { ExportResult } from '../domain'
import { domainError, type DomainError } from '@/lib/errors'

/**
 * Inicia la descarga de un blob con el nombre de archivo dado
 */
export function downloadBlob(result: ExportResult): void {
  const { blob, filename } = result

  // Crear URL del objeto
  const url = URL.createObjectURL(blob)

  // Crear enlace temporal
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'

  // Añadir al DOM, hacer click, remover
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  // Revocar URL después de un breve delay para permitir la descarga
  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}

/**
 * Descarga con manejo de errores y reintento
 */
export async function downloadWithRetry(
  downloadFn: () => Promise<ExportResult>,
  maxRetries = 2,
): Promise<{ success: boolean; error?: string }> {
  let lastError: Error | DomainError | undefined

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await downloadFn()
      downloadBlob(result)
      return { success: true }
    } catch (error) {
      lastError = error instanceof Error ? error : domainError('EXPORT_FAILED', String(error))

      // Si no es el último intento, esperar antes de reintentar
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)))
      }
    }
  }

  return {
    success: false,
    error: lastError?.message || 'Error desconocido al descargar',
  }
}
