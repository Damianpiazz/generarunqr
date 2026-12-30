import { test, expect } from './fixtures'
import {
  expectPreviewError,
  expectPreviewInvalid,
  expectPreviewReady,
  gotoGenerator,
  openStylePanel,
  selectType,
} from './helpers/generator'
import { testData } from './test-data'

/**
 * E2E de los flujos principales del generador de QR.
 * Cubre: carga, selección de tipos, validaciones, preview, personalización,
 * contraste, descarga y sticky.
 *
 * Nota de mantenimiento: esta spec existía previously con assertions sobre
 * textos de UI que nunca existieron en el código ("Listo", "Revisar",
 * "Datos inválidos", "Fijo al hacer scroll", "Completa el formulario para
 * habilitar la descarga") — fue escrita contra el PRD y nunca se ejecutó.
 * Las aserciones se reescricieron contra la UI real (preview-panel.tsx,
 * download-bar.tsx) preservando la intención de cada test.
 */

test.describe('GenerarUnQR - flujos principales', () => {
  test(
    'carga home sin errores y muestra estructura base',
    { tag: '@smoke' },
    async ({ page, monitoring }) => {
      await gotoGenerator(page)

      await expect(page.getByRole('link', { name: 'GenerarUnQR - Inicio' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Elige el tipo de QR' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Completa el contenido' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Vista previa', exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeVisible()

      // Estado inicial (client-side): el draft vacío no pasa el schema, así que
      // la preview muestra "Aún faltan datos". El estado "idle" solo existe en
      // el markup SSR previo a la hidratación.
      await expect(page.getByText('Aún faltan datos')).toBeVisible()
      await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()

      expect(
        monitoring.pageErrors,
        `Errores de página: ${monitoring.pageErrors.join('\n')}`,
      ).toEqual([])
    },
  )

  test(
    'flujo URL: válido genera QR y habilita descarga; inválido muestra error',
    {
      tag: '@smoke',
    },
    async ({ page, monitoring }) => {
      await gotoGenerator(page)
      await selectType(page, 'Enlace')

      const url = page.getByLabel('Enlace de destino *')
      await url.fill(testData.url)
      await expectPreviewReady(page, 'Enlace')
      await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeEnabled()

      // Inválido (vacío). El schema no valida formato URL, solo vacío/longitud.
      await url.fill('')
      // Click en el botón de generar para disparar la validación de campo
      // (submitted=true). El botón alterna showStyle, así que el locator es flexible.
      await page.getByRole('button', { name: /personalizar|generar y personalizar/i }).click()
      await expectPreviewInvalid(page)
      await expect(page.getByText(/La URL es obligatoria/i).first()).toBeVisible()
      await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()

      // Recupera
      await url.fill(testData.urlRecovery)
      await expectPreviewReady(page, 'Enlace')
      expect(
        monitoring.pageErrors,
        `Errores de página: ${monitoring.pageErrors.join('\n')}`,
      ).toEqual([])
    },
  )

  test('flujo WiFi: WPA exige contraseña válida, OPEN deshabilita contraseña', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'WiFi')

    const ssid = page.getByLabel('Nombre de la red (SSID) *')
    const password = page.getByLabel(/Contraseña/i)
    const security = page.locator('#' + (await ssid.getAttribute('id')) + '-security')

    await ssid.fill(testData.wifi.ssid)
    await password.fill(testData.wifi.password)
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

    await page.getByLabel('Número con código de país *').fill(testData.whatsapp.phone)
    await page.getByLabel('Mensaje inicial').fill(testData.whatsapp.message)
    await expectPreviewReady(page, 'WhatsApp')

    // Teléfono inválido (menos de 7 dígitos)
    await page.getByLabel('Número con código de país *').fill('12')
    await expectPreviewInvalid(page)
  })

  test('flujo Teléfono: valida formato', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Teléfono')

    const phone = page.getByLabel('Número de teléfono *')
    await phone.fill(testData.phone)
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

    await page.getByLabel('Destinatario *').fill(testData.email.to)
    await page.getByLabel('Asunto').fill(testData.email.subject)
    await page.getByLabel('Cuerpo del mensaje').fill(testData.email.body)
    await expectPreviewReady(page, 'Email')

    await page.getByLabel('Destinatario *').fill('correo-malo')
    await expectPreviewInvalid(page)
  })

  test('flujo vCard: nombre obligatorio y campos opcionales', async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'vCard')

    await page.getByLabel('Nombre *').fill(testData.vcard.firstName)
    await page.getByLabel('Apellido').fill(testData.vcard.lastName)
    await page.getByLabel('Teléfono').fill(testData.vcard.phone)
    await page.getByLabel('Email').fill(testData.vcard.email)
    await page.getByLabel('Organización').fill(testData.vcard.organization)
    await page.getByLabel('Cargo').fill(testData.vcard.jobTitle)
    await page.getByLabel('Sitio web').fill(testData.vcard.website)
    await page.getByLabel('Dirección').fill(testData.vcard.address)
    await expectPreviewReady(page, 'vCard')

    await page.getByLabel('Nombre *').fill('')
    await expectPreviewInvalid(page)
  })

  test('personalización: abrir panel, cambiar preset/patrón/margen y resetear', async ({
    page,
  }) => {
    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill(testData.url)
    await expectPreviewReady(page, 'Enlace')

    await openStylePanel(page)

    // Presets: Clásico activo por defecto; Invertido seguro cambia el fg
    const fg = page.getByLabel('Color de primer plano *')
    await expect(fg).toHaveValue('#0a0a0a')
    await page.getByRole('button', { name: 'Invertido seguro' }).click()
    await expect(fg).not.toHaveValue('#0a0a0a')
    await expect(page.getByRole('button', { name: 'Invertido seguro' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    // Patrón de módulos (radiogroup, no combobox)
    const patternGroup = page.getByRole('radiogroup', { name: 'Patrón de módulos' })
    await patternGroup.getByRole('radio', { name: 'Puntos' }).click()
    await expect(patternGroup.getByRole('radio', { name: 'Puntos' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    // Margen slider: el control enfocable es el <input type="range"> oculto
    // dentro del root del slider Base UI (role="group").
    const slider = page.locator('#margin-slider')
    await slider.locator('input[type="range"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(slider).toHaveAttribute('aria-valuetext', '5 módulos')

    // Reset
    await page.locator('#style-panel').getByRole('button', { name: 'Restablecer' }).click()
    await expect(fg).toHaveValue('#0a0a0a')
    await expect(slider).toHaveAttribute('aria-valuetext', '4 módulos')
  })

  test('contraste crítico bloquea la generación y muestra el error de dominio', async ({
    page,
  }) => {
    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill(testData.url)
    await expectPreviewReady(page, 'Enlace')
    await openStylePanel(page)

    // Mismo color fg/bg => ratio 1:1, bloquea (buildPreview => error de dominio)
    const fg = page.getByLabel('Color de primer plano *')
    const bg = page.getByLabel('Color de fondo *')
    await fg.fill('#ffffff')
    await bg.fill('#ffffff')

    await expectPreviewError(page, /Contraste insuficiente\. Ajusta los colores para continuar\./)
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()
  })

  test('descarga: selector de formato/tamaño y acción PNG dispara descarga', async ({ page }) => {
    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill(testData.url)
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

  test('preview sticky en desktop: se mantiene fijo al scrollear dentro del generador y se suelta al salir', async ({
    page,
  }) => {
    // Se usa vCard (formulario alto) para que el rango sticky exista de verdad:
    // con un formulario corto (p. ej. URL) el generador entero cabe en un
    // viewport y no hay scroll interno donde "pegarse".
    await gotoGenerator(page)
    await selectType(page, 'vCard')
    await page.getByLabel('Nombre *').fill(testData.vcard.firstName)
    await expectPreviewReady(page, 'vCard')

    const previewHeading = page.getByRole('heading', { name: 'Vista previa', exact: true })
    const stickyWrap = page.locator('#generador div[class*="lg:sticky"]').first()
    await expect(stickyWrap).toHaveCSS('position', 'sticky')

    // Alinear el generador con el top del viewport y registrar la posición inicial
    await page.locator('#generador').scrollIntoViewIfNeeded()
    const before = await previewHeading.boundingBox()
    expect(before).not.toBeNull()

    // Scroll determinista dentro del generador (la app no usa smooth-scroll;
    // scrollBy evita la flakiness de la posición del mouse con wheel).
    const scrollBefore = await page.evaluate(() => window.scrollY)
    await page.evaluate(() => window.scrollBy(0, 250))
    await expect
      .poll(async () => await page.evaluate(() => window.scrollY), {
        timeout: 3000,
        message: 'La ventana debería scrollear tras scrollBy',
      })
      .toBeGreaterThan(scrollBefore)

    // Sticky: el heading permanece casi fijo respecto al viewport mientras la
    // página scrollea debajo, y sigue visible.
    const during = await previewHeading.boundingBox()
    expect(during).not.toBeNull()
    expect(
      Math.abs(during!.y - before!.y),
      'El heading sticky debería permanecer casi fijo al scrollear dentro del generador',
    ).toBeLessThan(40)
    await expect(previewHeading).toBeInViewport()

    // Al salir del generador (FAQ/footer), el preview se suelta con el contenido
    await page.locator('#preguntas').scrollIntoViewIfNeeded()
    await expect(previewHeading).not.toBeInViewport()
  })
})
