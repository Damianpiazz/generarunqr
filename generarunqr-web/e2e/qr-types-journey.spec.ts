import { test, expect, type Page } from './fixtures'
import { expectDownloadedFile, type ExportFormatExt } from './helpers/download'
import {
  expectPreviewInvalid,
  expectPreviewReady,
  gotoGenerator,
  openStylePanel,
  selectType,
  type QrTypeLabel,
} from './helpers/generator'
import { testData } from './test-data'

/**
 * Journey completo de los siete tipos de QR (PRD 7.1):
 * completar formulario → generar → personalizar → descargar PNG, SVG y PDF.
 * Las aserciones verifican comportamiento observable (imagen de preview,
 * archivo descargado con nombre y formato legible), no detalles internos.
 */

interface TypeJourney {
  label: QrTypeLabel
  slug: string
  fill: (page: Page) => Promise<void>
}

const JOURNEYS: TypeJourney[] = [
  {
    label: 'Enlace',
    slug: 'url',
    fill: async (page) => {
      await page.getByLabel('Enlace de destino *').fill(testData.url)
    },
  },
  {
    label: 'WiFi',
    slug: 'wifi',
    fill: async (page) => {
      await page.getByLabel('Nombre de la red (SSID) *').fill(testData.wifi.ssid)
      await page.getByLabel(/Contraseña/i).fill(testData.wifi.password)
    },
  },
  {
    label: 'WhatsApp',
    slug: 'whatsapp',
    fill: async (page) => {
      await page.getByLabel('Número con código de país *').fill(testData.whatsapp.phone)
      await page.getByLabel('Mensaje inicial').fill(testData.whatsapp.message)
    },
  },
  {
    label: 'Teléfono',
    slug: 'phone',
    fill: async (page) => {
      await page.getByLabel('Número de teléfono *').fill(testData.phone)
    },
  },
  {
    label: 'Texto',
    slug: 'text',
    fill: async (page) => {
      await page.getByLabel('Texto del QR *').fill(testData.text)
    },
  },
  {
    label: 'Email',
    slug: 'email',
    fill: async (page) => {
      await page.getByLabel('Destinatario *').fill(testData.email.to)
      await page.getByLabel('Asunto').fill(testData.email.subject)
      await page.getByLabel('Cuerpo del mensaje').fill(testData.email.body)
    },
  },
  {
    label: 'vCard',
    slug: 'vcard',
    fill: async (page) => {
      await page.getByLabel('Nombre *').fill(testData.vcard.firstName)
      await page.getByLabel('Apellido').fill(testData.vcard.lastName)
      await page.getByLabel('Teléfono').fill(testData.vcard.phone)
      await page.getByLabel('Email').fill(testData.vcard.email)
      await page.getByLabel('Organización').fill(testData.vcard.organization)
      await page.getByLabel('Cargo').fill(testData.vcard.jobTitle)
      await page.getByLabel('Sitio web').fill(testData.vcard.website)
      await page.getByLabel('Dirección').fill(testData.vcard.address)
    },
  },
]

const FORMATS: ExportFormatExt[] = ['png', 'svg', 'pdf']

async function downloadFormat(page: Page, format: ExportFormatExt, slug: string): Promise<void> {
  await page.getByRole('button', { name: format.toUpperCase(), exact: true }).click()
  const button = page.getByRole('button', {
    name: new RegExp(`^Descargar ${format.toUpperCase()}`),
  })
  await expect(button).toBeEnabled()
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()])
  await expectDownloadedFile(download, slug, format)
}

test.describe('Journey completo por tipo de QR', () => {
  for (const journey of JOURNEYS) {
    test(
      `${journey.label}: completar → generar → personalizar → descargar PNG, SVG y PDF`,
      { tag: '@download' },
      async ({ page, monitoring }) => {
        await gotoGenerator(page)
        await selectType(page, journey.label)
        await journey.fill(page)
        await expectPreviewReady(page, journey.label)

        await openStylePanel(page)
        await page.getByRole('button', { name: 'Azul marca' }).click()
        await expectPreviewReady(page, journey.label)

        for (const format of FORMATS) {
          await downloadFormat(page, format, journey.slug)
        }

        expect(
          monitoring.pageErrors,
          `Errores de página: ${monitoring.pageErrors.join('\n')}`,
        ).toEqual([])
      },
    )
  }

  test('recuperación de error de validación y conservación del borrador al cambiar de tipo', async ({
    page,
  }) => {
    await gotoGenerator(page)
    await selectType(page, 'Enlace')

    const url = page.getByLabel('Enlace de destino *')
    await url.fill('')
    await openStylePanel(page) // dispara submitted=true → error inline
    await expectPreviewInvalid(page)
    await expect(page.getByText(/La URL es obligatoria/i).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeDisabled()

    await url.fill(testData.url)
    await expectPreviewReady(page, 'Enlace')
    await expect(page.getByRole('button', { name: 'Descargar PNG', exact: true })).toBeEnabled()

    await selectType(page, 'WiFi')
    await page.getByLabel('Nombre de la red (SSID) *').fill(testData.wifi.ssid)
    await selectType(page, 'Enlace')

    await expect(url).toHaveValue(testData.url)
    await expectPreviewReady(page, 'Enlace')
  })
})
