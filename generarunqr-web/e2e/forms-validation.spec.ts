import { test, expect } from './fixtures'
import {
  expectPreviewError,
  expectPreviewInvalid,
  expectPreviewReady,
  gotoGenerator,
  selectType,
} from './helpers/generator'

/**
 * Matriz negativa de validación por tipo de QR.
 *
 * Doble capa de validación (verificada en el código):
 * 1. Schema Zod (domain/schemas) → estado "invalid" de la vista previa
 *    (automático tras el debounce de 100ms) + errores inline por campo.
 * 2. Capa de dominio/payload (domain/payload) → estado "error" de la vista
 *    previa con mensaje de dominio (p.ej. longitud de contraseña WiFi).
 *
 * Regla FR-003: los errores inline solo aparecen tras blur (touched) o tras
 * un intento de generación (submitted). Probada explícitamente al final.
 */

async function wifiSecuritySelect(page: import('@playwright/test').Page) {
  const ssidId = await page.getByLabel('Nombre de la red (SSID) *').getAttribute('id')
  return page.locator(`#${ssidId}-security`)
}

test.describe('Validación de formularios — matriz negativa', () => {
  test('URL: pegar más de 2048 caracteres excede el máximo', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Enlace')
    const url = page.getByLabel('Enlace de destino *')
    await url.fill('a'.repeat(2049))
    await url.press('Tab') // blur => touched => error inline
    await expect(page.getByText('La URL no puede exceder 2048 caracteres').first()).toBeVisible()
    await expectPreviewInvalid(page)
  })

  test('WiFi: el input de SSID limita a 32 caracteres', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WiFi')
    await expect(page.getByLabel('Nombre de la red (SSID) *')).toHaveAttribute('maxlength', '32')
  })

  test('WiFi: contraseña WPA de 7 caracteres => error de dominio (8-63)', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WiFi')
    await page.getByLabel('Nombre de la red (SSID) *').fill('MiRed')
    await page.getByLabel(/Contraseña/i).fill('corta12') // 7 caracteres
    // La regla 8-63 vive en la capa de payload (buildWifiPayload), no en el
    // schema: se manifiesta como estado "error" de la vista previa.
    await expectPreviewError(page, 'La contraseña WPA debe tener entre 8 y 63 caracteres')
  })

  test('WiFi: WEP exige contraseña no vacía', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WiFi')
    await page.getByLabel('Nombre de la red (SSID) *').fill('MiRed')
    await (await wifiSecuritySelect(page)).click()
    await page.getByRole('option', { name: /WEP/i }).click()
    await expectPreviewError(
      page,
      'La contraseña WEP no puede estar vacía y debe tener máximo 63 caracteres',
    )
  })

  test('WiFi: marcar red oculta mantiene el QR válido', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WiFi')
    await page.getByLabel('Nombre de la red (SSID) *').fill('MiRed')
    await page.getByLabel(/Contraseña/i).fill('clave-segura-123')
    await expectPreviewReady(page, 'WiFi')

    const hidden = page.getByRole('checkbox', { name: /hidden network/i })
    await hidden.check()
    await expect(hidden).toBeChecked()
    await expectPreviewReady(page, 'WiFi')
  })

  test('WhatsApp: más de 15 dígitos excede el máximo', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WhatsApp')
    const phone = page.getByLabel('Número con código de país *')
    await phone.fill('1234567890123456') // 16 dígitos
    await phone.press('Tab')
    await expect(page.getByText('El número no puede exceder 15 dígitos').first()).toBeVisible()
    await expectPreviewInvalid(page)
  })

  test('Teléfono: menos de 7 dígitos no alcanza el mínimo', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Teléfono')
    const phone = page.getByLabel('Número de teléfono *')
    await phone.fill('123456') // 6 dígitos
    await phone.press('Tab')
    await expect(page.getByText('El número debe tener al menos 7 dígitos').first()).toBeVisible()
    await expectPreviewInvalid(page)
  })

  test('Texto: solo espacios se rechaza', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Texto')
    const text = page.getByLabel('Texto del QR *')
    await text.fill('   ')
    await text.press('Tab')
    await expect(page.getByText('El texto no puede ser solo espacios').first()).toBeVisible()
    await expectPreviewInvalid(page)
  })

  test('Texto: exactamente 1000 caracteres es el límite superior válido', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Texto')
    const text = page.getByLabel('Texto del QR *')
    await text.fill('a'.repeat(1000))
    await expect(page.getByText('1000/1000')).toBeVisible()
    await expectPreviewReady(page, 'Texto')
  })

  test('Email: el asunto limita a 100 caracteres en el input', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Email')
    await expect(page.getByLabel('Asunto')).toHaveAttribute('maxlength', '100')
  })

  test('vCard: el sitio web debe ser una URL válida', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'vCard')
    await page.getByLabel('Nombre *').fill('Juan')
    const website = page.getByLabel('Sitio web')
    // pressSequentially (tecleo real) en vez de fill(): bajo carga paralela,
    // el evento input de fill() puede correr con un re-render concurrente
    // (selectType acaba de cambiar el formulario) y no llegar al handler —
    // flake observado una vez en Firefox en el run 3-browser. El tecleo
    // carácter a carácter es resistente a esa race.
    await website.pressSequentially('no-es-url')
    await website.press('Tab')
    await expect(page.getByText('URL inválida').first()).toBeVisible()
    await expectPreviewInvalid(page)
  })

  test('FR-003: los errores inline aparecen solo tras blur o intento de generación', async ({
    page,
  }) => {
    await gotoGenerator(page)
    await selectType(page, 'Email')
    const to = page.getByLabel('Destinatario *')

    // Valor inválido sin blur ni submit: el error inline NO debe mostrarse aún
    // (aunque la vista previa ya esté en estado inválido por el debounce).
    await to.fill('correo-malo')
    await expect(to).toHaveAttribute('aria-invalid', 'false')
    await expect(page.getByText('Email inválido')).toHaveCount(0)

    // Blur => error inline + wiring aria completo
    await to.press('Tab')
    await expect(page.getByText('Email inválido').first()).toBeVisible()
    await expect(to).toHaveAttribute('aria-invalid', 'true')
    const describedBy = await to.getAttribute('aria-describedby')
    expect(describedBy?.endsWith('-error'), 'aria-describedby debe apuntar al error').toBe(true)
  })

  test('URL: formato inválido se rechaza en la capa de payload (D-04)', async ({ page }) => {
    // El schema no valida formato, pero normalizeUrl (payload layer) sí:
    // antepone https:// y aplica regex estricta + allowlist de esquemas.
    await gotoGenerator(page)
    await selectType(page, 'Enlace')
    await page.getByLabel('Enlace de destino *').fill('no-es-url')
    await expectPreviewError(page, 'URL inválida')
  })

  test('URL: esquema javascript: bloqueado por la capa de payload', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Enlace')
    await page.getByLabel('Enlace de destino *').fill('javascript:alert(1)')
    await expectPreviewError(page, /Esquema no admitido: javascript/)
  })

  test('vCard: campos opcionales vacíos no bloquean la generación (contrato de la UI)', async ({
    page,
  }) => {
    // La UI marca email/website como opcionales (sin * y con ayuda "Opcional").
    // Con solo el nombre el QR debe generar. Si el schema rechazara '' en los
    // campos con .email()/.url(), este test falla (defecto de schema).
    await gotoGenerator(page)
    await selectType(page, 'vCard')
    await page.getByLabel('Nombre *').fill('Juan')
    await expectPreviewReady(page, 'vCard')
  })
})
