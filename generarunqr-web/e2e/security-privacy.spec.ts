import { test, expect } from './fixtures'
import {
  expectPreviewError,
  expectPreviewReady,
  gotoGenerator,
  openStylePanel,
  selectType,
} from './helpers/generator'
import { testData, xssPayloads } from './test-data'

/**
 * Seguridad y privacidad orientadas a la app:
 * - Los inputs del usuario se tratan como datos opacos (el payload del QR es
 *   texto, nunca HTML — domain/types.ts): payloads XSS no se ejecutan.
 * - La capa de payload valida URL (normalizeUrl, D-04): allowlist de esquemas
 *   + regex estricta. Un payload XSS en el campo URL se RECHAZA con estado
 *   de error (comportamiento de seguridad positivo verificado abajo).
 * - Cero requests a terceros durante el journey completo: la app promete
 *   "No guardamos tus datos" y las descargas son blobs locales. Analítica
 *   (Plausible), ads y Sentry vienen deshabilitados por config por defecto;
 *   este test lo verifica en runtime.
 * - El JSON-LD se inyecta escapando < > & (page.tsx JsonLd): sin breakout.
 *
 * No se realizan pruebas destructivas ni de fuerza bruta: la app no tiene
 * backend propio en esta fase (la API NestJS es un scaffold sin endpoints).
 */

test.describe('Seguridad y privacidad', () => {
  test('XSS en campo Texto: los payloads se tratan como datos, no se ejecutan', async ({
    page,
    monitoring,
  }) => {
    await gotoGenerator(page)
    await selectType(page, 'Texto')
    const text = page.getByLabel('Texto del QR *')

    for (const payload of xssPayloads) {
      await text.fill(payload)
      await expectPreviewReady(page, 'Texto')
      const executed = await page.evaluate(
        () => (window as unknown as { __xssExecuted?: boolean }).__xssExecuted === true,
      )
      expect(executed, `El payload se ejecutó: ${payload}`).toBe(false)
    }

    expect(monitoring.dialogs, 'No deben abrirse diálogos nativos').toEqual([])
    expect(monitoring.pageErrors).toEqual([])
  })

  test('XSS en campo URL: el payload se rechaza en la capa de payload (D-04), no se ejecuta', async ({
    page,
    monitoring,
  }) => {
    await gotoGenerator(page)
    await selectType(page, 'Enlace')
    const url = page.getByLabel('Enlace de destino *')

    // El schema no valida formato, pero normalizeUrl (payload layer) antepone
    // https:// y aplica regex estricta: '<script>...' no es URL válida =>
    // estado de error "URL inválida". Comportamiento de seguridad positivo.
    await url.fill(xssPayloads[0])
    await expectPreviewError(page, 'URL inválida')

    const executed = await page.evaluate(
      () => (window as unknown as { __xssExecuted?: boolean }).__xssExecuted === true,
    )
    expect(executed).toBe(false)
    expect(monitoring.dialogs).toEqual([])
  })

  test('journey completo: cero requests a terceros y descargas blob: locales', async ({
    page,
    monitoring,
  }) => {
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
    expect(download.url().startsWith('blob:')).toBe(true)

    expect(
      monitoring.thirdPartyRequests,
      `Requests a terceros detectados:\n${monitoring.thirdPartyRequests.join('\n')}`,
    ).toEqual([])
  })

  test('JSON-LD: el script estructurado no permite breakout de <script>', async ({ page }) => {
    await page.goto('/')
    const raw = await page.evaluate(
      () => document.querySelector('script[type="application/ld+json"]')?.textContent ?? '',
    )
    expect(raw, 'El contenido ld+json no debe contener etiquetas <script').not.toContain('<script')
    const parsed = JSON.parse(raw) as Record<string, unknown>
    expect(parsed['@type']).toBe('WebApplication')
  })
})
