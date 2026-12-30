import { test, expect } from './fixtures'
import { expectPreviewReady, openStylePanel, prepareReadyUrlQr } from './helpers/generator'
import { testData } from './test-data'

/**
 * Panel de personalización: presets, colores manuales, forma de módulos,
 * esquinas, margen y reset.
 *
 * Conducta de contraste verificada en el código (qr-generator.tsx +
 * qr-generator-helpers.ts):
 * - ratio < 3:1 (o fg más claro que bg) => buildPreview devuelve estado
 *   "error" y no hay QR.
 * - 3:1 ≤ ratio < 4.5:1 => el QR genera, pero `contrastValid` usa
 *   `passesAA` (WCAG AA): la descarga queda DESHABILITADA y aparece el aviso
 *   "Contraste bajo".
 * - ratio ≥ 4.5:1 => descarga habilitada.
 */

const PRESET_NAMES = [
  'Clásico',
  'Invertido seguro',
  'Azul marca',
  'Verde marca',
  'Cálido',
  'Monocromo',
]

test.describe('Personalización de diseño', () => {
  test('presets: los 6 disponibles y Clásico activo por defecto', async ({ page }) => {
    await prepareReadyUrlQr(page, testData.url)
    await openStylePanel(page)

    const group = page.getByRole('group', { name: 'Presets de color' })
    for (const name of PRESET_NAMES) {
      await expect(group.getByRole('button', { name })).toBeVisible()
    }
    await expect(group.getByRole('button', { name: 'Clásico' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('preset aplicado: cambia colores, mueve la selección y regenera el QR', async ({ page }) => {
    await prepareReadyUrlQr(page, testData.url)
    await openStylePanel(page)

    const group = page.getByRole('group', { name: 'Presets de color' })
    await group.getByRole('button', { name: 'Azul marca' }).click()

    await expect(page.getByLabel('Color de primer plano *')).toHaveValue('#1e3a8a')
    await expect(page.getByLabel('Color de fondo *')).toHaveValue('#ffffff')
    await expect(group.getByRole('button', { name: 'Azul marca' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(group.getByRole('button', { name: 'Clásico' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await expectPreviewReady(page, 'Enlace')
  })

  test('patrón y esquinas: los radiogroups actualizan aria-checked y regeneran', async ({
    page,
  }) => {
    await prepareReadyUrlQr(page, testData.url)
    await openStylePanel(page)

    const patterns = page.getByRole('radiogroup', { name: 'Patrón de módulos' })
    await patterns.getByRole('radio', { name: 'Redondeado' }).click()
    await expect(patterns.getByRole('radio', { name: 'Redondeado' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await expect(patterns.getByRole('radio', { name: 'Cuadrado' })).toHaveAttribute(
      'aria-checked',
      'false',
    )

    const corners = page.getByRole('radiogroup', { name: 'Estilo de esquinas' })
    await corners.getByRole('radio', { name: 'Circular' }).click()
    await expect(corners.getByRole('radio', { name: 'Circular' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    await expectPreviewReady(page, 'Enlace')
  })

  test('margen: el slider de teclado ajusta módulos y aria-valuetext', async ({ page }) => {
    await prepareReadyUrlQr(page, testData.url)
    await openStylePanel(page)

    const slider = page.locator('#margin-slider')
    await expect(slider).toHaveAttribute('aria-valuetext', '4 módulos')
    // El control enfocable es el <input type="range"> oculto dentro del root
    // del slider Base UI (role="group"); enfocar el root no responde a flechas.
    await slider.locator('input[type="range"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(slider).toHaveAttribute('aria-valuetext', '5 módulos')
    await page.keyboard.press('ArrowRight')
    await expect(slider).toHaveAttribute('aria-valuetext', '6 módulos')
  })

  test('colores manuales: hex inválido se rechaza y válido se aplica', async ({ page }) => {
    await prepareReadyUrlQr(page, testData.url)
    await openStylePanel(page)

    const fg = page.getByLabel('Color de primer plano *')
    await fg.fill('zzz') // isValidHexColor lo rechaza: el valor controlado no cambia
    await expect(fg).toHaveValue('#0a0a0a')

    await fg.fill('#1e3a8a')
    await expect(fg).toHaveValue('#1e3a8a')
    await expectPreviewReady(page, 'Enlace')
  })

  test('contraste bajo (3:1–4.5:1): aviso WCAG AA y descarga deshabilitada', async ({ page }) => {
    await prepareReadyUrlQr(page, testData.url)
    await openStylePanel(page)

    // #888888 sobre #ffffff ≈ 3.5:1 => genera, pero no pasa WCAG AA (4.5:1)
    await page.getByLabel('Color de primer plano *').fill('#888888')

    await expect(page.getByRole('alert').filter({ hasText: 'Contraste bajo' })).toBeVisible()
    await expectPreviewReady(page, 'Enlace') // el QR sí genera
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()
  })

  test('restablecer: recupera Clásico, patrón cuadrado y margen 4', async ({ page }) => {
    await prepareReadyUrlQr(page, testData.url)
    await openStylePanel(page)

    await page
      .getByRole('group', { name: 'Presets de color' })
      .getByRole('button', { name: 'Cálido' })
      .click()
    await page
      .getByRole('radiogroup', { name: 'Patrón de módulos' })
      .getByRole('radio', { name: 'Puntos' })
      .click()
    const slider = page.locator('#margin-slider')
    await slider.focus()
    await page.keyboard.press('ArrowRight')

    await page.locator('#style-panel').getByRole('button', { name: 'Restablecer' }).click()

    await expect(page.getByLabel('Color de primer plano *')).toHaveValue('#0a0a0a')
    await expect(
      page
        .getByRole('group', { name: 'Presets de color' })
        .getByRole('button', { name: 'Clásico' }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(
      page
        .getByRole('radiogroup', { name: 'Patrón de módulos' })
        .getByRole('radio', { name: 'Cuadrado' }),
    ).toHaveAttribute('aria-checked', 'true')
    await expect(slider).toHaveAttribute('aria-valuetext', '4 módulos')
  })
})
