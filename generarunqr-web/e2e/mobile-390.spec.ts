import { test, expect, type Page } from './fixtures'
import { expectDownloadedFile, type ExportFormatExt } from './helpers/download'
import { expectPreviewReady, gotoGenerator, openStylePanel, selectType } from './helpers/generator'
import { testData } from './test-data'

/**
 * Flujo móvil en 390 px (PRD 7.1): generación, personalización y descarga de
 * los tres formatos con controles accesibles y sin scroll horizontal.
 * Playwright no expone el teclado virtual del dispositivo: se verifica la
 * semántica del input (type/inputMode/autocomplete) que lo determina.
 */

test.use({ viewport: { width: 390, height: 844 } })

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflowPx = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflowPx, `Overflow horizontal en 390 px: ${overflowPx}px`).toBeLessThanOrEqual(1)
}

test.describe('Flujo móvil 390 px', () => {
  test(
    'completar → generar → personalizar → descargar PNG, SVG y PDF sin scroll horizontal',
    { tag: ['@smoke', '@download', '@responsive'] },
    async ({ page }) => {
      await gotoGenerator(page)
      await page.getByLabel('Enlace de destino *').fill(testData.url)
      await expectPreviewReady(page, 'Enlace')

      await openStylePanel(page)
      await page.getByRole('button', { name: 'Azul marca' }).click()
      await expectPreviewReady(page, 'Enlace')

      for (const format of ['png', 'svg', 'pdf'] as ExportFormatExt[]) {
        await page.getByRole('button', { name: format.toUpperCase(), exact: true }).click()
        const button = page.getByRole('button', {
          name: new RegExp(`^Descargar ${format.toUpperCase()}`),
        })
        await expect(button).toBeVisible()
        await expect(button).toBeEnabled()
        const [download] = await Promise.all([page.waitForEvent('download'), button.click()])
        await expectDownloadedFile(download, 'url', format)
        await expectNoHorizontalOverflow(page)
      }
    },
  )

  test(
    'barra de descarga accesible sin scroll horizontal',
    { tag: '@responsive' },
    async ({ page }) => {
      await gotoGenerator(page)
      await page.getByLabel('Enlace de destino *').fill(testData.url)
      await expectPreviewReady(page, 'Enlace')

      const downloadHeading = page.getByRole('heading', { name: 'Descargar', exact: true })
      await downloadHeading.scrollIntoViewIfNeeded()
      await expect(downloadHeading).toBeInViewport()
      await expect(page.getByRole('button', { name: /^Descargar PNG · \d+ px$/ })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Generar y personalizar' })).toBeVisible()
      await expectNoHorizontalOverflow(page)
    },
  )

  test('teclados correctos según el tipo de dato', { tag: '@responsive' }, async ({ page }) => {
    const cases = [
      {
        label: 'Enlace',
        field: 'Enlace de destino *',
        type: 'url',
        inputMode: 'url',
        autocomplete: 'url',
      },
      {
        label: 'WhatsApp',
        field: 'Número con código de país *',
        type: 'tel',
        inputMode: 'tel',
        autocomplete: 'tel',
      },
      {
        label: 'Teléfono',
        field: 'Número de teléfono *',
        type: 'tel',
        inputMode: 'tel',
        autocomplete: 'tel',
      },
      {
        label: 'Email',
        field: 'Destinatario *',
        type: 'email',
        inputMode: 'email',
        autocomplete: 'email',
      },
    ] as const

    await gotoGenerator(page)
    for (const field of cases) {
      await selectType(page, field.label)
      const input = page.getByLabel(field.field)
      await expect(input).toHaveAttribute('type', field.type)
      await expect(input).toHaveAttribute('inputmode', field.inputMode)
      await expect(input).toHaveAttribute('autocomplete', field.autocomplete)
    }
    await expectNoHorizontalOverflow(page)
  })
})
