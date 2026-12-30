import { test, expect, type Page } from './fixtures'
import { expectPreviewReady, gotoGenerator, openStylePanel, selectType } from './helpers/generator'
import { logoAssets, logoErrorMessages, testData } from './test-data'

/**
 * Subida de logotipos (domain/logotype.ts + style-panel/logo-section.tsx).
 * Reglas: PNG/JPEG/WebP, ≤1 MB, ≤1024×1024 px, validación de firma de bytes;
 * el archivo se recodifica a PNG en canvas (neutraliza metadatos — propiedad
 * de seguridad verificada en la suite de seguridad).
 *
 * Limitación documentada: el drag & drop real con archivos NO se automatiza —
 * Playwright no soporta HTML5 DnD con File reales de forma fiable; el handler
 * de drop comparte `uploadFile` con el path del input (mismo código validado).
 */

async function prepareUrlWithPanel(page: Page): Promise<void> {
  await gotoGenerator(page)
  await selectType(page, 'Enlace')
  await page.getByLabel('Enlace de destino *').fill(testData.url)
  await expectPreviewReady(page, 'Enlace')
  await openStylePanel(page)
}

function logoInput(page: Page) {
  return page.getByLabel('Seleccionar archivo de logotipo')
}

/**
 * Alert del panel de personalización. Se acota al region para no colisionar
 * con el route announcer de Next (`__next-route-announcer__`, también
 * role="alert"), que viola el strict mode de los locators.
 */
function stylePanelAlert(page: Page) {
  return page.getByRole('region', { name: 'Personalizar diseño' }).getByRole('alert')
}

test.describe('Subida de logotipo', () => {
  test('PNG válido: se carga, se previsualiza y el QR regenera con ECC alta', async ({ page }) => {
    await prepareUrlWithPanel(page)

    await logoInput(page).setInputFiles(logoAssets.validPng)

    await expect(page.getByText('Logotipo cargado')).toBeVisible()
    await expect(page.getByText(/64×64 px · PNG/)).toBeVisible()
    // El QR debe regenerarse con el logo (ECC H)
    await expectPreviewReady(page, 'Enlace')
  })

  test('JPEG y WebP también se aceptan reemplazando el logo actual', async ({ page }) => {
    await prepareUrlWithPanel(page)
    const input = logoInput(page)

    await input.setInputFiles(logoAssets.validJpg)
    await expect(page.getByText(/64×64 px · JPEG/)).toBeVisible()

    // Con un logo cargado, el input solo vuelve a aparecer tras eliminar
    await page.getByRole('button', { name: 'Eliminar' }).click()
    await input.setInputFiles(logoAssets.validWebp)
    await expect(page.getByText(/64×64 px · WEBP/)).toBeVisible()
  })

  test('Eliminar: vuelve al dropzone y el QR regenera sin logo', async ({ page }) => {
    await prepareUrlWithPanel(page)
    await logoInput(page).setInputFiles(logoAssets.validPng)
    await expect(page.getByText('Logotipo cargado')).toBeVisible()

    await page.getByRole('button', { name: 'Eliminar' }).click()

    await expect(page.getByText('Arrastra tu logotipo aquí')).toBeVisible()
    await expectPreviewReady(page, 'Enlace')
  })

  test('GIF rechazado: tipo no admitido (INVALID_TYPE)', async ({ page }) => {
    await prepareUrlWithPanel(page)

    await logoInput(page).setInputFiles(logoAssets.gif)

    const alert = stylePanelAlert(page)
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('Formato no compatible')
    await expect(alert).toContainText(logoErrorMessages.invalidType)
  })

  test('Firma inválida: texto con extensión .png (INVALID_SIGNATURE)', async ({ page }) => {
    await prepareUrlWithPanel(page)

    await logoInput(page).setInputFiles(logoAssets.fakeSignaturePng)

    const alert = stylePanelAlert(page)
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('Firma inválida')
    await expect(alert).toContainText(logoErrorMessages.invalidSignature)
  })

  test('Archivo mayor a 1 MB rechazado (FILE_TOO_LARGE)', async ({ page }) => {
    await prepareUrlWithPanel(page)

    await logoInput(page).setInputFiles(logoAssets.oversizedPng)

    const alert = stylePanelAlert(page)
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('Archivo demasiado grande')
    await expect(alert).toContainText(logoErrorMessages.fileTooLarge)
  })

  test('Dimensiones mayores a 1024×1024 rechazadas (DIMENSIONS_TOO_LARGE)', async ({ page }) => {
    await prepareUrlWithPanel(page)

    await logoInput(page).setInputFiles(logoAssets.largeDimensionsPng)

    const alert = stylePanelAlert(page)
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('Dimensiones excesivas')
    await expect(alert).toContainText(logoErrorMessages.dimensionsTooLarge)
  })
})
