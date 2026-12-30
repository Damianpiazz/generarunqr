import fs from 'node:fs/promises'
import { expect, type Download } from '@playwright/test'

export type ExportFormatExt = 'png' | 'svg' | 'pdf'

const SIGNATURES: Record<ExportFormatExt, (buffer: Buffer) => boolean> = {
  png: (buffer) =>
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  svg: (buffer) => buffer.toString('utf-8').includes('<svg'),
  pdf: (buffer) => buffer.subarray(0, 4).equals(Buffer.from('%PDF', 'latin1')),
}

/** Verifica el archivo observable: nombre, presencia en disco y formato legible. */
export async function expectDownloadedFile(
  download: Download,
  typeSlug: string,
  format: ExportFormatExt,
): Promise<void> {
  expect(download.suggestedFilename()).toMatch(
    new RegExp(`^generarunqr-${typeSlug}-\\d{8}-\\d{4}\\.${format}$`),
  )
  const filePath = await download.path()
  expect(filePath, 'La descarga debe producir un archivo legible').not.toBeNull()
  const buffer = await fs.readFile(filePath!)
  expect(buffer.byteLength, 'El archivo descargado no debe estar vacío').toBeGreaterThan(0)
  expect(SIGNATURES[format](buffer), `Contenido de archivo ${format} inválido`).toBe(true)
}
