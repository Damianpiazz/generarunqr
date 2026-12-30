import fs from 'node:fs/promises'
import { test, expect } from './fixtures'
import { prepareReadyUrlQr } from './helpers/generator'
import { testData } from './test-data'

/**
 * Descargas PNG/SVG/PDF con verificación de contenido a nivel de bytes:
 * - Nombre de archivo: generarunqr-<tipo>-<aaaammdd-hhmm>.<ext> (FR-030,
 *   domain/filename.ts).
 * - PNG: firma + dimensiones IHDR reales (el tamaño elegido se aplica al
 *   renderizado).
 * - SVG: contenido <svg>.
 * - PDF: firma %PDF (jspdf + svg2pdf.js).
 * - Origen blob: local (nada se sube a un servidor).
 *
 * Observación para el QA report: checkPdfLegibility (export/pdf.ts) solo
 * calcula un warning que performDownload descarta — ningún tamaño bloquea la
 * descarga. El test de 20mm fija esa conducta actual.
 */

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const PDF_SIGNATURE = Buffer.from('%PDF', 'latin1')

async function readDownloadedFile(download: import('@playwright/test').Download): Promise<Buffer> {
  const filePath = await download.path()
  expect(filePath, 'La descarga debe tener una ruta de archivo legible').not.toBeNull()
  return fs.readFile(filePath!)
}

test.describe('Descargas', () => {
  test(
    'PNG por defecto (1024): nombre de archivo, firma y dimensiones',
    { tag: '@download' },
    async ({ page }) => {
      await prepareReadyUrlQr(page, testData.url)

      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Descargar PNG', exact: true }).click(),
      ])

      expect(download.suggestedFilename()).toMatch(/^generarunqr-url-\d{8}-\d{4}\.png$/)
      expect(
        download.url().startsWith('blob:'),
        'La descarga debe provenir de un blob local (sin subida a servidor)',
      ).toBe(true)

      const buffer = await readDownloadedFile(download)
      expect(buffer.subarray(0, 8).equals(PNG_SIGNATURE), 'Firma PNG inválida').toBe(true)
      expect(buffer.readUInt32BE(16), 'Ancho IHDR').toBe(1024)
      expect(buffer.readUInt32BE(20), 'Alto IHDR').toBe(1024)
    },
  )

  test(
    'PNG 2048: el tamaño elegido se aplica al renderizado',
    { tag: '@download' },
    async ({ page }) => {
      await prepareReadyUrlQr(page, testData.url)

      await page.locator('#size-select').click()
      await page.getByRole('option', { name: '2048 × 2048' }).click()

      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Descargar PNG', exact: true }).click(),
      ])

      const buffer = await readDownloadedFile(download)
      expect(buffer.readUInt32BE(16), 'Ancho IHDR').toBe(2048)
      expect(buffer.readUInt32BE(20), 'Alto IHDR').toBe(2048)
    },
  )

  test(
    'SVG: archivo .svg con contenido svg y sin selector de tamaño',
    { tag: '@download' },
    async ({ page }) => {
      await prepareReadyUrlQr(page, testData.url)

      await page.getByRole('button', { name: 'SVG', exact: true }).click()
      await expect(page.locator('#size-select')).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Descargar SVG', exact: true })).toBeVisible()

      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Descargar SVG', exact: true }).click(),
      ])

      expect(download.suggestedFilename()).toMatch(/^generarunqr-url-\d{8}-\d{4}\.svg$/)
      const buffer = await readDownloadedFile(download)
      expect(buffer.toString('utf-8')).toContain('<svg')
    },
  )

  test('PDF por defecto (60 mm): firma %PDF', { tag: '@download' }, async ({ page }) => {
    await prepareReadyUrlQr(page, testData.url)

    await page.getByRole('button', { name: 'PDF', exact: true }).click()
    await expect(page.locator('#size-select')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Descargar PDF', exact: true })).toBeVisible()

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Descargar PDF', exact: true }).click(),
    ])

    expect(download.suggestedFilename()).toMatch(/^generarunqr-url-\d{8}-\d{4}\.pdf$/)
    const buffer = await readDownloadedFile(download)
    expect(buffer.subarray(0, 4).equals(PDF_SIGNATURE), 'Firma %PDF inválida').toBe(true)
  })

  test(
    'PDF 20 mm: la verificación de legibilidad no bloquea la descarga (conducta actual)',
    {
      tag: '@download',
    },
    async ({ page }) => {
      // checkPdfLegibility devuelve { ok: true, warning } en todos los casos y
      // performDownload ignora el warning: ningún tamaño bloquea. Si el equipo
      // decide empezar a bloquear o a mostrar el warning, este test debe
      // actualizarse (ver observación en el QA report).
      await prepareReadyUrlQr(page, testData.url)

      await page.getByRole('button', { name: 'PDF', exact: true }).click()
      await page.locator('#size-select').click()
      await page.getByRole('option', { name: '20 mm' }).click()

      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Descargar PDF', exact: true }).click(),
      ])

      const buffer = await readDownloadedFile(download)
      expect(buffer.subarray(0, 4).equals(PDF_SIGNATURE)).toBe(true)
    },
  )
})
