import { test, expect } from './fixtures'
import { expectPreviewReady, gotoGenerator, openStylePanel, selectType } from './helpers/generator'
import { realConsoleErrors } from './helpers/monitoring'
import { testData } from './test-data'

/**
 * Confiabilidad: journey completo sin errores (página, consola, red,
 * diálogos, respuestas 4xx/5xx), conservación de borradores por tipo,
 * estabilidad bajo cambios rápidos de tipo y sanidad de carga en dev.
 */

test.describe('Confiabilidad', () => {
  test('journey completo (WiFi + preset + descarga PNG) sin errores', async ({
    page,
    monitoring,
  }) => {
    const start = Date.now()
    await gotoGenerator(page)
    await selectType(page, 'WiFi')
    await page.getByLabel('Nombre de la red (SSID) *').fill(testData.wifi.ssid)
    await page.getByLabel(/Contraseña/i).fill(testData.wifi.password)
    await expectPreviewReady(page, 'WiFi')

    await openStylePanel(page)
    await page.getByRole('button', { name: 'Azul marca' }).click()
    await expectPreviewReady(page, 'WiFi')

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Descargar PNG', exact: true }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(/^generarunqr-wifi-\d{8}-\d{4}\.png$/)

    expect(
      monitoring.pageErrors,
      `Errores de página:\n${monitoring.pageErrors.join('\n')}`,
    ).toEqual([])
    expect(
      realConsoleErrors(monitoring),
      `Errores de consola:\n${realConsoleErrors(monitoring).join('\n')}`,
    ).toEqual([])
    expect(monitoring.failedRequests).toEqual([])
    expect(monitoring.dialogs).toEqual([])
    expect(
      monitoring.errorResponses,
      `Respuestas 4xx/5xx:\n${monitoring.errorResponses.join('\n')}`,
    ).toEqual([])
    expect(new URL(page.url()).pathname, 'El journey no debe navegar fuera de la home').toBe('/')

    // Sanidad de timing en dev (Turbopack compila bajo demanda). No es un
    // presupuesto de rendimiento: ver QA report para las medidas reales.
    expect(Date.now() - start).toBeLessThan(30_000)
  })

  test('los borradores por tipo se conservan al cambiar y volver', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Enlace')
    await page.getByLabel('Enlace de destino *').fill('https://ejemplo.com/borrador')
    await expectPreviewReady(page, 'Enlace')

    await selectType(page, 'WiFi')
    await selectType(page, 'Enlace')

    await expect(page.getByLabel('Enlace de destino *')).toHaveValue('https://ejemplo.com/borrador')
    await expectPreviewReady(page, 'Enlace')
  })

  test('cambio rápido de tipos: estado final consistente sin errores de página', async ({
    page,
    monitoring,
  }) => {
    await gotoGenerator(page)
    for (const label of ['WiFi', 'Email', 'vCard', 'Texto', 'Enlace'] as const) {
      await selectType(page, label)
    }
    await expect(page.getByRole('form')).toBeVisible()
    await expect(page.getByLabel('Enlace de destino *')).toBeVisible()
    expect(monitoring.pageErrors).toEqual([])
  })

  test('carga inicial dentro de un umbral dev razonable', async ({ page }) => {
    const start = Date.now()
    await gotoGenerator(page)
    const duration = Date.now() - start
    // Umbral laxo a propósito: en dev Turbopack compila bajo demanda. Sirve
    // como sanidad contra regresiones catastróficas, no como presupuesto.
    expect(duration, `Carga home+generador: ${duration}ms`).toBeLessThan(20_000)
  })
})
