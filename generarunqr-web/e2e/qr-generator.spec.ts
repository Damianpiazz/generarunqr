import { expect, test, type Page } from '@playwright/test'

/**
 * E2E de flujos del generador de QR.
 * Cubre: carga, selección de tipos, validaciones, preview, personalización, contraste, descarga y sticky.
 * No ejecutar automáticamente en este entorno (regla del repo: no correr Playwright/E2E).
 */

function attachErrorCollectors(page: Page) {
  const pageErrors: string[] = []
  const consoleErrors: string[] = []
  page.on('pageerror', (err) => pageErrors.push(String(err)))
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'pageerror') consoleErrors.push(msg.text())
  })
  return { pageErrors, consoleErrors }
}

async function gotoGenerator(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Crea tu código QR en segundos' })).toBeVisible()
  await page.locator('#generador').scrollIntoViewIfNeeded()
  await expect(page.getByRole('radiogroup', { name: 'Tipo de código QR' })).toBeVisible()
}

async function selectType(page: Page, label: string) {
  await page.getByRole('radio', { name: label, exact: true }).click()
  await expect(page.getByRole('radio', { name: label, exact: true })).toHaveAttribute(
    'aria-checked',
    'true',
  )
}

async function expectPreviewReady(page: Page, typeLabel: string) {
  await expect(page.getByText('Listo', { exact: true })).toBeVisible({ timeout: 5000 })
  await expect(page.getByRole('img', { name: `Código QR tipo ${typeLabel}` })).toBeVisible()
}

async function expectPreviewInvalid(page: Page) {
  await expect(page.getByText('Revisar', { exact: true })).toBeVisible({ timeout: 5000 })
  await expect(page.getByText('Datos inválidos')).toBeVisible()
}

async function openStylePanel(page: Page) {
  const panel = page.locator('#style-panel')
  if (await panel.isVisible()) return
  // El botón tiene nombre accesible concatenado "Generar y personalizarPersonalizar diseño" cuando está cerrado
  // y "Ocultar personalización" cuando está abierto
  const btn = page
    .locator('#generador')
    .getByRole('button', { name: /personalizar|generar y personalizar/i })
  await expect(btn).toBeVisible()
  await btn.click()
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('heading', { name: 'Personalizar diseño', level: 3 })).toBeVisible()
}

test.describe('GenerarUnQR - flujos principales', () => {
  test('carga home sin errores y muestra estructura base', async ({ page }) => {
    const { pageErrors } = attachErrorCollectors(page)
    await gotoGenerator(page)

    await expect(page.getByRole('link', { name: 'GenerarUnQR - Inicio' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Elige el tipo de QR' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Completa el contenido' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Vista previa', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeVisible()

    // Estado inicial: sin datos => descarga deshabilitada
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()
    await expect(page.getByText('Completa el formulario para habilitar la descarga')).toBeVisible()

    expect(pageErrors, `Errores de página: ${pageErrors.join('\n')}`).toEqual([])
  })

  test('flujo URL: válido genera QR y habilita descarga; inválido muestra error', async ({
    page,
  }) => {
    const { pageErrors } = attachErrorCollectors(page)
    await gotoGenerator(page)
    await selectType(page, 'Enlace')

    const url = page.getByLabel('Enlace de destino *')
    await url.fill('https://generarunqr.com/mi-negocio')
    await expectPreviewReady(page, 'Enlace')
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeEnabled()

    // Inválido (vacío). Nota: el schema actual no valida formato URL, solo vacío/longitud.
    await url.fill('')
    // Click en "Generar" para disparar validación (submitted=true). El botón alterna showStyle,
    // así que usamos un selector flexible.
    await page.getByRole('button', { name: /personalizar|generar y personalizar/i }).click()
    await expectPreviewInvalid(page)
    await expect(page.getByText(/La URL es obligatoria/i).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()

    // Recupera
    await url.fill('https://ejemplo.com/ok')
    await expectPreviewReady(page, 'Enlace')
    expect(pageErrors, `Errores de página: ${pageErrors.join('\n')}`).toEqual([])
  })

  test('flujo WiFi: WPA exige contraseña, OPEN deshabilita contraseña', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WiFi')

    const ssid = page.getByLabel('Nombre de la red (SSID) *')
    const password = page.getByLabel(/Contraseña/i)
    const security = page.locator('#' + (await ssid.getAttribute('id')) + '-security')

    await ssid.fill('MiWiFi_Casa')
    await password.fill('12345678')
    await expectPreviewReady(page, 'WiFi')

    // Cambiar a OPEN: password se deshabilita y QR sigue válido
    await security.click()
    await page.getByRole('option', { name: /Abierta/i }).click()
    await expect(password).toBeDisabled()
    await expectPreviewReady(page, 'WiFi')
  })

  test('flujo WhatsApp: teléfono válido + mensaje opcional', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WhatsApp')

    await page.getByLabel('Número con código de país *').fill('+34 600 123 456')
    await page.getByLabel('Mensaje inicial').fill('Hola, vi tu código QR')
    await expectPreviewReady(page, 'WhatsApp')

    // Teléfono inválido
    await page.getByLabel('Número con código de país *').fill('12')
    await expectPreviewInvalid(page)
  })

  test('flujo Teléfono: valida formato', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Teléfono')

    const phone = page.getByLabel('Número de teléfono *')
    await phone.fill('+541112345678')
    await expectPreviewReady(page, 'Teléfono')

    await phone.fill('abc')
    await expectPreviewInvalid(page)
  })

  test('flujo Texto: contador y contenido válido', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Texto')

    const text = page.getByLabel('Texto del QR *')
    await text.fill('Hola mundo 🙂\nsegunda línea')
    await expect(page.getByText(/\d+\/1000/)).toBeVisible()
    await expectPreviewReady(page, 'Texto')

    await text.fill('')
    await expectPreviewInvalid(page)
  })

  test('flujo Email: destinatario obligatorio y campos opcionales', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Email')

    await page.getByLabel('Destinatario *').fill('hola@ejemplo.com')
    await page.getByLabel('Asunto').fill('Consulta')
    await page.getByLabel('Cuerpo del mensaje').fill('Hola, te escribo por el QR.')
    await expectPreviewReady(page, 'Email')

    await page.getByLabel('Destinatario *').fill('correo-malo')
    await expectPreviewInvalid(page)
  })

  test('flujo vCard: nombre obligatorio y campos opcionales', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'vCard')

    await page.getByLabel('Nombre *').fill('Juan')
    await page.getByLabel('Apellido').fill('García')
    await page.getByLabel('Teléfono').fill('+34600123456')
    await page.getByLabel('Email').fill('juan@ejemplo.com')
    await page.getByLabel('Organización').fill('Mi Empresa')
    await page.getByLabel('Cargo').fill('Director')
    await page.getByLabel('Sitio web').fill('https://ejemplo.com')
    await page.getByLabel('Dirección').fill('Calle Mayor 123, Madrid')
    await expectPreviewReady(page, 'vCard')

    await page.getByLabel('Nombre *').fill('')
    await expectPreviewInvalid(page)
  })

  test('personalización: abrir panel, cambiar preset/patrón/esquina/margen y resetear', async ({
    page,
  }) => {
    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill('https://ejemplo.com')
    await expectPreviewReady(page, 'Enlace')

    await openStylePanel(page)

    // Presets
    const fg = page.getByLabel('Color de primer plano *')
    await expect(fg).toHaveValue(/#0a0a0a/i)
    await page.getByRole('button', { name: 'Invertido seguro' }).click()
    await expect(fg).not.toHaveValue(/#0a0a0a/i)

    // Patrón (primer combobox)
    const combos = page.locator('#style-panel').getByRole('combobox')
    await combos.first().click()
    await page.getByRole('option').nth(1).click()

    // Margen slider (si existe)
    const slider = page.locator('#margin-slider')
    if (await slider.count()) {
      await slider.focus()
      await page.keyboard.press('ArrowRight')
    }

    // Reset
    await page.locator('#style-panel').getByRole('button', { name: 'Restablecer' }).click()
    await expect(fg).toHaveValue(/#0a0a0a/i)
  })

  test('contraste insuficiente bloquea descarga y muestra alerta', async ({ page }) => {
    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill('https://ejemplo.com')
    await expectPreviewReady(page, 'Enlace')
    await openStylePanel(page)

    // Mismo color fg/bg => ratio 1:1, bloquea
    const fg = page.getByLabel('Color de primer plano *')
    await fg.fill('#ffffff')
    await page.getByLabel('Color de fondo *').fill('#ffffff')

    await expect(page.getByText(/Contraste crítico|Contraste insuficiente/i).first()).toBeVisible({
      timeout: 5000,
    })
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()
  })

  test('descarga: selector de formato/tamaño y acción PNG dispara descarga', async ({ page }) => {
    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill('https://ejemplo.com')
    await expectPreviewReady(page, 'Enlace')

    // Cambiar formato a SVG (sin selector de tamaño)
    await page.getByRole('button', { name: 'SVG', exact: true }).click()
    await expect(page.locator('#size-select')).toHaveCount(0)

    // Volver a PNG y cambiar tamaño
    await page.getByRole('button', { name: 'PNG', exact: true }).click()
    await expect(page.locator('#size-select')).toBeVisible()
    await page.locator('#size-select').click()
    await page.getByRole('option', { name: '2048 × 2048' }).click()

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Descargar PNG', exact: true }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(/\.png$/i)
  })

  test('preview sticky en desktop: se mantiene visible al scrollear dentro del generador y se suelta al salir', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'Sticky solo aplica en layout desktop (lg)')

    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill('https://ejemplo.com')
    await expectPreviewReady(page, 'Enlace')

    const previewHeading = page.getByRole('heading', { name: 'Vista previa', exact: true })
    const stickyWrap = page.locator('#generador .lg\\:sticky').first()
    await expect(previewHeading).toBeVisible()
    await expect(page.getByText('Fijo al hacer scroll')).toBeVisible()
    await expect(stickyWrap).toHaveCSS('position', 'sticky')

    const before = await previewHeading.boundingBox()
    expect(before).not.toBeNull()

    // Scroll dentro de la sección generador: el preview debe quedarse cerca del top sticky.
    await page.mouse.wheel(0, 300)
    await page.waitForTimeout(250)
    const during = await previewHeading.boundingBox()
    expect(during).not.toBeNull()
    expect(during!.y).toBeGreaterThan(-10)
    expect(during!.y).toBeLessThan(160)
    expect(Math.abs(during!.y - before!.y)).toBeLessThan(120)

    // Scroll hasta después del generador (FAQ/footer): el preview ya no debe quedar fijo en viewport.
    await page.locator('#preguntas').scrollIntoViewIfNeeded()
    await expect(previewHeading).not.toBeInViewport()
  })
})
